import { formatDateTime } from "@/lib/dates";
import type { getCampaign, listTheatres } from "@/lib/data";
import { AddTheatresDialog } from "./campaign-forms";
import { CampaignTheatres } from "./campaign-theatres";
import { PageHeader } from "./page-header";
import { StatusLegend } from "./status";

type Campaign = NonNullable<Awaited<ReturnType<typeof getCampaign>>>;

export function CampaignDetail({
  campaign,
  theatres,
  showCompany,
  backHref,
}: {
  campaign: Campaign;
  theatres: Awaited<ReturnType<typeof listTheatres>>;
  showCompany?: boolean;
  backHref: string;
}) {
  return (
    // data-wide: this page uses the full screen width (see AppShell).
    <div data-wide className="space-y-5">
      <PageHeader
        title={campaign.name}
        backHref={backHref}
        description={
          <>
            {showCompany && <span className="font-medium text-foreground">{campaign.companyName} · </span>}
            Created {formatDateTime(campaign.createdAt)}
          </>
        }
        actions={
          <AddTheatresDialog
            campaignId={campaign.id}
            theatres={theatres}
            taken={campaign.bookings.map(({ theatreId, startDate, endDate }) => ({ theatreId, startDate, endDate }))}
          />
        }
      />

      <StatusLegend />

      {campaign.bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No theatres in this campaign yet. Use <span className="font-medium text-foreground">Add theatres</span> to add some.
        </p>
      ) : (
        <CampaignTheatres bookings={campaign.bookings} campaignName={campaign.name} today={campaign.today} />
      )}
    </div>
  );
}
