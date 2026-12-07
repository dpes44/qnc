import { notFound } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getCampaign, listTheatres } from "@/lib/data";
import { CampaignDetail } from "@/components/campaign-detail";

export default async function AdminCampaignPage({ params }: PageProps<"/app/admin/campaigns/[id]">) {
  const { id } = await params;
  const user = await requireUser("admin");
  if (!z.uuid().safeParse(id).success) notFound();
  const [campaign, theatres] = await Promise.all([getCampaign(id, user), listTheatres()]);
  if (!campaign) notFound();
  return <CampaignDetail campaign={campaign} theatres={theatres} showCompany backHref="/app/admin/campaigns" />;
}
