import type { Metadata } from "next";
import { requireOrgUser } from "@/lib/auth";
import { listTheatres } from "@/lib/data";
import { NewCampaignForm } from "@/components/campaign-forms";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "New campaign" };

export default async function NewCampaignPage() {
  await requireOrgUser("company");
  const theatres = await listTheatres();
  return (
    <>
      <PageHeader title="New campaign" backHref="/app/company" description="Theatres see the campaign as soon as you create it." />
      <NewCampaignForm theatres={theatres} />
    </>
  );
}
