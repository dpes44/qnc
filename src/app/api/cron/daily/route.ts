import { NextResponse, type NextRequest } from "next/server";
import { and, eq, gte, inArray, isNotNull, lt, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { logActivity } from "@/lib/audit";
import { formatDate, shiftDate, todayInNepal } from "@/lib/dates";
import { sendEmail } from "@/lib/email";
import { deleteObjects } from "@/lib/storage";

/**
 * Runs once a day (see vercel.json):
 * 1. Emails theatres that haven't uploaded today's proof yet.
 * 2. Deletes proof videos RETENTION_DAYS after their booking ended, to stay
 *    inside free storage limits. The proof record (date, status) is kept.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const today = todayInNepal();
  const reminders = await sendReminders(today);
  const deleted = await cleanupOldVideos(today);
  return NextResponse.json({ today, reminders, deleted });
}

async function sendReminders(today: string) {
  const active = await db
    .select({
      bookingId: schema.bookings.id,
      theatreId: schema.bookings.theatreId,
      campaignName: schema.campaigns.name,
    })
    .from(schema.bookings)
    .innerJoin(schema.campaigns, eq(schema.campaigns.id, schema.bookings.campaignId))
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.bookings.theatreId))
    .where(
      and(
        lte(schema.bookings.startDate, today),
        gte(schema.bookings.endDate, today),
        eq(schema.organizations.active, true),
      ),
    );
  if (!active.length) return 0;

  const done = await db
    .select({ bookingId: schema.proofs.bookingId })
    .from(schema.proofs)
    .where(
      and(
        eq(schema.proofs.date, today),
        inArray(
          schema.proofs.bookingId,
          active.map((a) => a.bookingId),
        ),
      ),
    );
  const doneIds = new Set(done.map((d) => d.bookingId));
  const missing = active.filter((a) => !doneIds.has(a.bookingId));
  if (!missing.length) return 0;

  const theatreIds = [...new Set(missing.map((m) => m.theatreId))];
  const recipients = await db
    .select({ email: schema.users.email, theatreId: schema.users.organizationId })
    .from(schema.users)
    .where(and(inArray(schema.users.organizationId, theatreIds), eq(schema.users.active, true)));

  for (const theatreId of theatreIds) {
    const names = missing.filter((m) => m.theatreId === theatreId).map((m) => `• ${m.campaignName}`);
    await sendEmail(
      recipients.filter((r) => r.theatreId === theatreId).map((r) => r.email),
      `Reminder: proof videos due today (${formatDate(today)})`,
      `These campaigns still need today's proof video:\n\n${names.join("\n")}\n\nSign in and upload a 30-second video for each.`,
    );
  }
  return theatreIds.length;
}

async function cleanupOldVideos(today: string) {
  const days = Number(process.env.RETENTION_DAYS ?? 60);
  if (!days || days < 1) return 0;
  const cutoff = shiftDate(today, -days);

  const old = await db
    .select({ id: schema.proofs.id, videoKey: schema.proofs.videoKey, thumbnailKey: schema.proofs.thumbnailKey })
    .from(schema.proofs)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.proofs.bookingId))
    .where(and(lt(schema.bookings.endDate, cutoff), isNotNull(schema.proofs.videoKey)))
    .limit(500);
  if (!old.length) return 0;

  await deleteObjects(old.flatMap((p) => [p.videoKey, p.thumbnailKey]));
  await db
    .update(schema.proofs)
    .set({ videoKey: null, thumbnailKey: null, videoDeletedAt: new Date() })
    .where(
      inArray(
        schema.proofs.id,
        old.map((p) => p.id),
      ),
    );
  await logActivity({ userId: null, action: "cleanup.videos_deleted", details: { count: old.length, cutoff } });
  return old.length;
}
