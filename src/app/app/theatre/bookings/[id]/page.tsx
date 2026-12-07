import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Camera, CircleCheck } from "lucide-react";
import { z } from "zod";
import { requireOrgUser } from "@/lib/auth";
import { getTheatreBooking } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { Card, CardContent } from "@/components/ui/card";
import { UploadCalendar, UploadTodayButton } from "@/components/booking-panels";
import { PageHeader } from "@/components/page-header";
import { ProgressBar, StatusLegend } from "@/components/status";

export default async function TheatreBookingPage({ params }: PageProps<"/app/theatre/bookings/[id]">) {
  const { id } = await params;
  const user = await requireOrgUser("theatre");
  if (!z.uuid().safeParse(id).success) notFound();
  const booking = await getTheatreBooking(id, user.organizationId);
  if (!booking) notFound();

  const subtitle = `${booking.campaignName} · ${booking.companyName}`;
  const today = booking.days.find((d) => d.date === booking.today);
  const flagged = booking.days.filter((d) => d.status === "flagged");

  return (
    <div className="space-y-6">
      <Link href="/app/theatre" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> My campaigns
      </Link>
      <PageHeader title={booking.campaignName} description={`${booking.companyName} · ${formatRange(booking.startDate, booking.endDate)}`} />

      {booking.campaignNotes && (
        <p className="rounded-lg border bg-card p-4 text-sm whitespace-pre-line">{booking.campaignNotes}</p>
      )}

      {today && (today.status === "due" || today.status === "flagged") && (
        <UploadTodayButton bookingId={booking.id} day={today} subtitle={subtitle}>
          <Camera className="size-5" /> {today.status === "flagged" ? "Re-upload today's video" : "Upload today's video"}
        </UploadTodayButton>
      )}
      {today && (today.status === "submitted" || today.status === "accepted") && (
        <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          <CircleCheck className="size-5" /> Today&apos;s video is uploaded.
        </p>
      )}
      {flagged.length > 0 && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {flagged.length} {flagged.length === 1 ? "video was" : "videos were"} flagged by the company. Tap the orange days to see
          why and upload a new video.
        </p>
      )}

      <Card>
        <CardContent className="space-y-5">
          <ProgressBar summary={booking.summary} />
          <StatusLegend />
          <UploadCalendar bookingId={booking.id} days={booking.days} today={booking.today} subtitle={subtitle} />
          <p className="text-xs text-muted-foreground">Tap today or a past day to upload its proof video.</p>
        </CardContent>
      </Card>
    </div>
  );
}
