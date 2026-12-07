"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireOrgUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { isIsoDate, todayInNepal } from "@/lib/dates";
import { deleteObjects, objectSize, presignUpload } from "@/lib/storage";

const MAX_VIDEO_BYTES = 150 * 1024 * 1024;

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "video/3gpp": "3gp",
  "video/x-matroska": "mkv",
};

function extFor(contentType: string) {
  const base = contentType.split(";")[0].trim().toLowerCase();
  return VIDEO_TYPES[base] ? { base, ext: VIDEO_TYPES[base] } : null;
}

type UploadTicket =
  | { error: string }
  | { videoKey: string; videoUrl: string; videoContentType: string; thumbnailKey: string; thumbnailUrl: string };

/** Checks the theatre may upload for this booking/date and returns where to PUT the files. */
async function checkSlot(bookingId: string, date: string, theatreId: string) {
  if (!isIsoDate(date)) return { error: "Invalid date." } as const;
  const [booking] = await db
    .select()
    .from(schema.bookings)
    .where(and(eq(schema.bookings.id, bookingId), eq(schema.bookings.theatreId, theatreId)))
    .limit(1);
  if (!booking) return { error: "Booking not found." } as const;
  if (date < booking.startDate || date > booking.endDate) return { error: "That date isn't part of this booking." } as const;
  if (date > todayInNepal()) return { error: "You can't upload proof for a future date." } as const;

  const [existing] = await db
    .select()
    .from(schema.proofs)
    .where(and(eq(schema.proofs.bookingId, bookingId), eq(schema.proofs.date, date)))
    .limit(1);
  if (existing?.status === "accepted") return { error: "This proof has already been accepted." } as const;
  return { booking, existing } as const;
}

const StartSchema = z.object({
  bookingId: z.uuid(),
  date: z.string(),
  contentType: z.string(),
  size: z.number().int().positive(),
});

export async function startProofUpload(input: z.input<typeof StartSchema>): Promise<UploadTicket> {
  const user = await requireOrgUser("theatre");
  const parsed = StartSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid upload." };
  const { bookingId, date, contentType, size } = parsed.data;

  const type = extFor(contentType);
  if (!type) return { error: "That file isn't a supported video (MP4, MOV, WebM)." };
  if (size > MAX_VIDEO_BYTES) return { error: "The video is too large (max 150 MB). Record a shorter clip." };

  const slot = await checkSlot(bookingId, date, user.organizationId);
  if ("error" in slot) return { error: slot.error! };

  const id = randomUUID();
  const prefix = `proofs/${bookingId}/${date}/${id}`;
  const videoKey = `${prefix}.${type.ext}`;
  const thumbnailKey = `${prefix}.jpg`;
  return {
    videoKey,
    videoUrl: await presignUpload(videoKey, type.base),
    videoContentType: type.base,
    thumbnailKey,
    thumbnailUrl: await presignUpload(thumbnailKey, "image/jpeg"),
  };
}

const CompleteSchema = z.object({
  bookingId: z.uuid(),
  date: z.string(),
  videoKey: z.string(),
  videoContentType: z.string(),
  thumbnailKey: z.string().nullable(),
});

export async function completeProofUpload(input: z.input<typeof CompleteSchema>): Promise<{ error?: string }> {
  const user = await requireOrgUser("theatre");
  const parsed = CompleteSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid upload." };
  const { bookingId, date, videoKey, videoContentType } = parsed.data;

  // Keys must be ones we handed out for this booking and date.
  const prefix = `proofs/${bookingId}/${date}/`;
  if (!videoKey.startsWith(prefix) || !extFor(videoContentType)) return { error: "Invalid upload." };
  const thumbnailKey = parsed.data.thumbnailKey?.startsWith(prefix) ? parsed.data.thumbnailKey : null;

  const slot = await checkSlot(bookingId, date, user.organizationId);
  if ("error" in slot) return { error: slot.error! };

  const size = await objectSize(videoKey);
  if (size === null) return { error: "The video didn't reach storage. Please try again." };
  const thumbOk = thumbnailKey ? (await objectSize(thumbnailKey)) !== null : false;

  const values = {
    videoKey,
    videoContentType,
    videoSize: size,
    thumbnailKey: thumbOk ? thumbnailKey : null,
    uploadedById: user.id,
    uploadedAt: new Date(),
    late: todayInNepal() > date,
    status: "submitted" as const,
    reviewComment: null,
    reviewedById: null,
    reviewedAt: null,
    videoDeletedAt: null,
  };

  const old = slot.existing;
  if (old) {
    await db.update(schema.proofs).set(values).where(eq(schema.proofs.id, old.id));
    await deleteObjects([old.videoKey, old.thumbnailKey].filter((k) => k !== videoKey && k !== thumbnailKey)).catch(
      (err) => console.error("could not delete replaced proof files", err),
    );
  } else {
    await db
      .insert(schema.proofs)
      .values({ bookingId, date, ...values })
      .onConflictDoUpdate({ target: [schema.proofs.bookingId, schema.proofs.date], set: values });
  }

  await logActivity({
    userId: user.id,
    action: old ? "proof.replace" : "proof.upload",
    entityType: "booking",
    entityId: bookingId,
    details: { date, size, late: values.late },
  });
  revalidatePath("/", "layout");
  return {};
}

/** Deletes a proof video the company hasn't accepted yet, so the day is open again. */
export async function deleteProof(proofId: string): Promise<{ error?: string }> {
  const user = await requireOrgUser("theatre");
  if (!z.uuid().safeParse(proofId).success) return { error: "Proof not found." };

  const [row] = await db
    .select({ proof: schema.proofs, theatreId: schema.bookings.theatreId, campaignName: schema.campaigns.name })
    .from(schema.proofs)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.proofs.bookingId))
    .innerJoin(schema.campaigns, eq(schema.campaigns.id, schema.bookings.campaignId))
    .where(eq(schema.proofs.id, proofId))
    .limit(1);
  if (!row || row.theatreId !== user.organizationId) return { error: "Proof not found." };
  if (row.proof.status === "accepted") return { error: "This video has been accepted, so it can't be deleted." };

  await db.delete(schema.proofs).where(eq(schema.proofs.id, proofId));
  await deleteObjects([row.proof.videoKey, row.proof.thumbnailKey]).catch((err) =>
    console.error("could not delete proof files", err),
  );
  await logActivity({
    userId: user.id,
    action: "proof.delete",
    entityType: "booking",
    entityId: row.proof.bookingId,
    details: { campaign: row.campaignName, date: row.proof.date },
  });
  revalidatePath("/", "layout");
  return {};
}
