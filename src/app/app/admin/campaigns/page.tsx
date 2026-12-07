import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listCampaigns } from "@/lib/data";
import { renderToday } from "@/lib/today";
import { CampaignList } from "@/components/campaign-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "All campaigns" };

export default async function AdminCampaigns() {
  await requireUser("admin");
  const [campaigns, today] = await Promise.all([listCampaigns(), renderToday()]);
  return (
    <>
      <PageHeader title="All campaigns" description="Every campaign from every product company." />
      {campaigns.length ? (
        <CampaignList campaigns={campaigns} today={today} basePath="/app/admin/campaigns" showCompany />
      ) : (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">No campaigns yet.</p>
      )}
    </>
  );
}
