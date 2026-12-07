import type { Metadata } from "next";
import Link from "next/link";
import { and, count, countDistinct, eq, gte, lte } from "drizzle-orm";
import { Building2, CalendarCheck, Film, Flag, Video } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { recentActivity } from "@/lib/activity";
import { formatDate } from "@/lib/dates";
import { renderToday } from "@/lib/today";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityList } from "@/components/activity-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  await requireUser("admin");
  const today = await renderToday();

  const [[companies], [theatres], [activeCampaigns], [runningToday], [uploadedToday], [flagged], activity] = await Promise.all([
    db.select({ n: count() }).from(schema.organizations).where(eq(schema.organizations.type, "company")),
    db.select({ n: count() }).from(schema.organizations).where(eq(schema.organizations.type, "theatre")),
    db
      .select({ n: countDistinct(schema.bookings.campaignId) })
      .from(schema.bookings)
      .where(and(lte(schema.bookings.startDate, today), gte(schema.bookings.endDate, today))),
    db
      .select({ n: count() })
      .from(schema.bookings)
      .where(and(lte(schema.bookings.startDate, today), gte(schema.bookings.endDate, today))),
    db.select({ n: count() }).from(schema.proofs).where(eq(schema.proofs.date, today)),
    db.select({ n: count() }).from(schema.proofs).where(eq(schema.proofs.status, "flagged")),
    recentActivity(15),
  ]);

  const stats = [
    { label: "Product companies", value: companies.n, href: "/app/admin/accounts", icon: Building2, tone: "bg-blue-100 text-blue-700" },
    { label: "Theatres", value: theatres.n, href: "/app/admin/accounts", icon: Film, tone: "bg-indigo-100 text-indigo-700" },
    { label: "Bookings running today", value: runningToday.n, href: "/app/admin/campaigns", icon: CalendarCheck, tone: "bg-sky-100 text-sky-700" },
    {
      label: "Proofs uploaded today",
      value: `${uploadedToday.n} / ${runningToday.n}`,
      href: "/app/admin/campaigns",
      icon: Video,
      tone: "bg-emerald-100 text-emerald-700",
    },
    { label: "Flagged proofs", value: flagged.n, href: "/app/admin/campaigns", icon: Flag, tone: "bg-amber-100 text-amber-700" },
  ];

  return (
    <>
      <PageHeader title="Overview" description={`${formatDate(today)} (Nepal time) · ${activeCampaigns.n} ${activeCampaigns.n === 1 ? "campaign" : "campaigns"} running`} />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border bg-card p-4 shadow-xs transition hover:border-primary/40 hover:shadow-sm"
          >
            <span className={`mb-3 flex size-9 items-center justify-center rounded-lg ${s.tone}`}>
              <s.icon className="size-4.5" />
            </span>
            <div className="text-2xl font-semibold tabular-nums">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
          </Link>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardAction>
            <Link href="/app/admin/activity" className="text-sm text-muted-foreground hover:text-foreground">
              See all
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ActivityList rows={activity} />
        </CardContent>
      </Card>
    </>
  );
}
