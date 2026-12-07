"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";
import { daysBetween, formatDate, isIsoDate } from "@/lib/dates";
import { sendEmail } from "@/lib/email";

const BookingInput = z
  .object({
    theatreId: z.uuid("Pick a theatre."),
    startDate: z.string().refine(isIsoDate, "Pick a start date."),
    endDate: z.string().refine(isIsoDate, "Pick an end date."),
  })
  .refine((b) => b.endDate >= b.startDate, "The end date is before the start date.")
  .refine((b) => daysBetween(b.startDate, b.endDate) <= 366, "A booking can be at most one year long.");

type BookingInput = z.infer<typeof BookingInput>;

async function checkTheatres(list: BookingInput[]) {
  const ids = [...new Set(list.map((b) => b.theatreId))];
  const found = await db
    .select({ id: schema.organizations.id })
    .from(schema.organizations)
    .where(
      and(
        inArray(schema.organizations.id, ids),
        eq(schema.organizations.type, "theatre"),
        eq(schema.organizations.active, true),
      ),
    );
  return found.length === ids.length;
}

/** Company users may manage their own campaigns; the admin may manage any. */
async function loadManageableCampaign(user: CurrentUser, campaignId: string) {
  const [c] = await db.select().from(schema.campaigns).where(eq(schema.campaigns.id, campaignId)).limit(1);
  if (!c) return null;
  if (user.role === "admin") return c;
  if (user.role === "company" && user.organizationId === c.companyId) return c;
  return null;
}

const CreateCampaignSchema = z.object({
  name: z.string().trim().min(1, "Give the campaign a name.").max(200),
  notes: z.string().trim().max(5000).optional(),
  bookings: z.array(BookingInput).min(1, "Add at least one theatre."),
});

export async function createCampaign(input: z.input<typeof CreateCampaignSchema>): Promise<ActionState> {
  const user = await requireUser("company");
  if (!user.organizationId) return { error: "Your login is not linked to a company." };
  const parsed = CreateCampaignSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!(await checkTheatres(d.bookings))) return { error: "One of the theatres is no longer available." };

  const campaign = await db.transaction(async (tx) => {
    const [c] = await tx
      .insert(schema.campaigns)
      .values({ companyId: user.organizationId!, name: d.name, notes: d.notes || null, createdById: user.id })
      .returning();
    await tx.insert(schema.bookings).values(d.bookings.map((b) => ({ ...b, campaignId: c.id })));
    return c;
  });

  await logActivity({
    userId: user.id,
    action: "campaign.create",
    entityType: "campaign",
    entityId: campaign.id,
    details: { name: campaign.name, theatres: d.bookings.length },
  });
  await notifyTheatres(d.bookings, campaign.name, user.organizationName ?? "A company");
  revalidatePath("/", "layout");
  redirect(`/app/company/campaigns/${campaign.id}`);
}

const AddBookingsSchema = z.object({ campaignId: z.uuid(), bookings: z.array(BookingInput).min(1) });

export async function addBookings(input: z.input<typeof AddBookingsSchema>): Promise<ActionState> {
  const user = await requireUser("company", "admin");
  const parsed = AddBookingsSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const campaign = await loadManageableCampaign(user, parsed.data.campaignId);
  if (!campaign) return { error: "Campaign not found." };
  if (!(await checkTheatres(parsed.data.bookings))) return { error: "One of the theatres is no longer available." };

  await db.insert(schema.bookings).values(parsed.data.bookings.map((b) => ({ ...b, campaignId: campaign.id })));
  await logActivity({
    userId: user.id,
    action: "booking.add",
    entityType: "campaign",
    entityId: campaign.id,
    details: { name: campaign.name, theatres: parsed.data.bookings.length },
  });
  const [company] = await db
    .select({ name: schema.organizations.name })
    .from(schema.organizations)
    .where(eq(schema.organizations.id, campaign.companyId));
  await notifyTheatres(parsed.data.bookings, campaign.name, company?.name ?? "A company");
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Removes a theatre booking from a campaign. Only allowed before any proof is uploaded. */
export async function deleteBooking(bookingId: string): Promise<ActionState> {
  const user = await requireUser("company", "admin");
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, bookingId)).limit(1);
  if (!b) return { error: "Booking not found." };
  const campaign = await loadManageableCampaign(user, b.campaignId);
  if (!campaign) return { error: "Booking not found." };

  const [hasProof] = await db
    .select({ id: schema.proofs.id })
    .from(schema.proofs)
    .where(eq(schema.proofs.bookingId, b.id))
    .limit(1);
  if (hasProof) return { error: "This theatre has already uploaded proof videos, so it can't be removed." };

  await db.delete(schema.bookings).where(eq(schema.bookings.id, b.id));
  await logActivity({
    userId: user.id,
    action: "booking.remove",
    entityType: "campaign",
    entityId: campaign.id,
    details: { name: campaign.name, theatreId: b.theatreId, startDate: b.startDate, endDate: b.endDate },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

const ReviewSchema = z.object({
  proofId: z.uuid(),
  decision: z.enum(["accepted", "flagged"]),
  comment: z.string().trim().max(2000).optional(),
});

export async function reviewProof(input: z.input<typeof ReviewSchema>): Promise<ActionState> {
  const user = await requireUser("company", "admin");
  const parsed = ReviewSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { proofId, decision, comment } = parsed.data;
  if (decision === "flagged" && !comment) return { error: "Say what's wrong so the theatre can fix it." };

  const [row] = await db
    .select({
      proof: schema.proofs,
      campaignId: schema.campaigns.id,
      campaignName: schema.campaigns.name,
      companyId: schema.campaigns.companyId,
      theatreId: schema.bookings.theatreId,
    })
    .from(schema.proofs)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.proofs.bookingId))
    .innerJoin(schema.campaigns, eq(schema.campaigns.id, schema.bookings.campaignId))
    .where(eq(schema.proofs.id, proofId))
    .limit(1);
  if (!row || (user.role === "company" && user.organizationId !== row.companyId)) {
    return { error: "Proof not found." };
  }

  await db
    .update(schema.proofs)
    .set({
      status: decision,
      reviewComment: decision === "flagged" ? comment : comment || null,
      reviewedById: user.id,
      reviewedAt: new Date(),
    })
    .where(eq(schema.proofs.id, proofId));

  await logActivity({
    userId: user.id,
    action: decision === "accepted" ? "proof.accept" : "proof.flag",
    entityType: "proof",
    entityId: proofId,
    details: { campaign: row.campaignName, date: row.proof.date, comment },
  });

  if (decision === "flagged") {
    const recipients = await db
      .select({ email: schema.users.email })
      .from(schema.users)
      .where(and(eq(schema.users.organizationId, row.theatreId), eq(schema.users.active, true)));
    await sendEmail(
      recipients.map((r) => r.email),
      `Proof video flagged: ${row.campaignName}, ${formatDate(row.proof.date)}`,
      `The proof video for "${row.campaignName}" on ${formatDate(row.proof.date)} was flagged:\n\n${comment}\n\nPlease sign in and upload a new video for that date.`,
    );
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

async function notifyTheatres(list: BookingInput[], campaignName: string, companyName: string) {
  const ids = [...new Set(list.map((b) => b.theatreId))];
  const recipients = await db
    .select({ email: schema.users.email, theatreId: schema.users.organizationId })
    .from(schema.users)
    .where(and(inArray(schema.users.organizationId, ids), eq(schema.users.active, true)));
  for (const id of ids) {
    const ranges = list
      .filter((b) => b.theatreId === id)
      .map((b) => `${formatDate(b.startDate)} to ${formatDate(b.endDate)}`)
      .join(", ");
    await sendEmail(
      recipients.filter((r) => r.theatreId === id).map((r) => r.email),
      `New campaign: ${campaignName}`,
      `${companyName} added your theatre to the campaign "${campaignName}" (${ranges}).\n\nSign in to see the dates and upload a proof video each day the ad runs.`,
    );
  }
}

