import { MapPin } from "lucide-react";
import { formatDateTime, formatRange } from "@/lib/dates";
import type { getCampaign, listTheatres } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card";
import { ReviewCalendar } from "./booking-panels";
import { AddBookingsForm, RemoveBookingButton } from "./campaign-forms";
import { PageHeader } from "./page-header";
import { ProgressBar, StatusLegend } from "./status";

type Campaign = NonNullable<Awaited<ReturnType<typeof getCampaign>>>;

export function CampaignDetail({
  campaign,
  theatres,
  showCompany,
}: {
  campaign: Campaign;
  theatres: Awaited<ReturnType<typeof listTheatres>>;
  showCompany?: boolean;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={campaign.name}
        description={
          <>
            {showCompany && <span className="font-medium text-foreground">{campaign.companyName} · </span>}
            Created {formatDateTime(campaign.createdAt)}
          </>
        }
      />
      {campaign.notes && <p className="max-w-3xl text-sm whitespace-pre-line text-muted-foreground">{campaign.notes}</p>}

      <StatusLegend />

      {campaign.bookings.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No theatres in this campaign yet.
        </p>
      )}

      {campaign.bookings.map((b) => (
        <Card key={b.id}>
          <CardHeader>
            <CardTitle>{b.theatreName}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-x-2">
              {b.theatreCity && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" />
                  {b.theatreCity} ·
                </span>
              )}
              {formatRange(b.startDate, b.endDate)}
            </CardDescription>
            {b.summary.uploaded === 0 && (
              <CardAction>
                <RemoveBookingButton bookingId={b.id} theatreName={b.theatreName} />
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-5">
            <ProgressBar summary={b.summary} />
            <ReviewCalendar
              days={b.days}
              today={campaign.today}
              subtitle={`${campaign.name} · ${b.theatreName}`}
              canReview
            />
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Add theatres</CardTitle>
          <CardDescription>Add more theatres or another date range to this campaign.</CardDescription>
        </CardHeader>
        <CardContent>
          <AddBookingsForm campaignId={campaign.id} theatres={theatres} />
        </CardContent>
      </Card>
    </div>
  );
}
