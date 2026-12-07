import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { recentActivity } from "@/lib/activity";
import { Card, CardContent } from "@/components/ui/card";
import { ActivityList } from "@/components/activity-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage() {
  await requireUser("admin");
  const rows = await recentActivity(300);
  return (
    <>
      <PageHeader title="Activity" description="Everything that happened, newest first (last 300 entries)." />
      <Card>
        <CardContent>
          <ActivityList rows={rows} />
        </CardContent>
      </Card>
    </>
  );
}
