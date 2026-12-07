import { notFound } from "next/navigation";
import { z } from "zod";
import { requireOrgUser } from "@/lib/auth";
import { getCampaign, listTheatres } from "@/lib/data";
import { CampaignDetail } from "@/components/campaign-detail";

export default async function CompanyCampaignPage({ params }: PageProps<"/app/company/campaigns/[id]">) {
  const { id } = await params;
  const user = await requireOrgUser("company");
  if (!z.uuid().safeParse(id).success) notFound();
  const [campaign, theatres] = await Promise.all([getCampaign(id, user), listTheatres()]);
  if (!campaign) notFound();
  return <CampaignDetail campaign={campaign} theatres={theatres} backHref="/app/company" />;
}
