import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireOrgUser } from "@/lib/auth";
import { listCampaigns } from "@/lib/data";
import { renderToday } from "@/lib/today";
import { buttonVariants } from "@/components/ui/button";
import { CampaignList } from "@/components/campaign-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CompanyHome() {
  const user = await requireOrgUser("company");
  const [campaigns, today] = await Promise.all([listCampaigns(user.organizationId), renderToday()]);
  return (
    <>
      <PageHeader
        title="Campaigns"
        description={user.organizationName ?? undefined}
        actions={
          <Link href="/app/company/campaigns/new" className={buttonVariants()}>
            <Plus /> New campaign
          </Link>
        }
      />
      {campaigns.length ? (
        <CampaignList campaigns={campaigns} today={today} basePath="/app/company/campaigns" />
      ) : (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-medium">No campaigns yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Create a campaign, pick theatres and dates, and proof videos will appear here.</p>
          <Link href="/app/company/campaigns/new" className={buttonVariants({ className: "mt-4" })}>
            <Plus /> New campaign
          </Link>
        </div>
      )}
    </>
  );
}
