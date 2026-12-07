import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireOrgUser } from "@/lib/auth";
import { listTheatreBookings } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { renderToday } from "@/lib/today";
import { PageHeader } from "@/components/page-header";
import { ProgressBar, StatusPill } from "@/components/status";

export const metadata: Metadata = { title: "My campaigns" };

type Booking = Awaited<ReturnType<typeof listTheatreBookings>>[number];

export default async function TheatreHome() {
  const user = await requireOrgUser("theatre");
  const bookings = await listTheatreBookings(user.organizationId);
  const today = await renderToday();

  const running = bookings.filter((b) => b.startDate <= today && b.endDate >= today);
  const upcoming = bookings.filter((b) => b.startDate > today).reverse();
  const finished = bookings.filter((b) => b.endDate < today);
  const dueToday = running.filter((b) => b.todayStatus === "due").length;

  return (
    <>
      <PageHeader
        title="My campaigns"
        description={
          running.length
            ? dueToday
              ? `${dueToday} ${dueToday === 1 ? "video is" : "videos are"} due today.`
              : "All of today's videos are uploaded. Thank you!"
            : user.organizationName ?? undefined
        }
      />
      {bookings.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
          No campaigns yet. When a company adds your theatre to a campaign, it will show up here.
        </div>
      )}
      <Section title="Running now" bookings={running} showToday />
      <Section title="Coming up" bookings={upcoming} />
      <Section title="Finished" bookings={finished} />
    </>
  );
}

function Section({ title, bookings, showToday }: { title: string; bookings: Booking[]; showToday?: boolean }) {
  if (!bookings.length) return null;
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">{title}</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {bookings.map((b) => (
          <li key={b.id}>
            <Link
              href={`/app/theatre/bookings/${b.id}`}
              className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-xs transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="truncate font-medium">{b.campaignName}</span>
                  {showToday && b.todayStatus && <StatusPill status={b.todayStatus} />}
                </div>
                <p className="text-sm text-muted-foreground">
                  {b.companyName} · {formatRange(b.startDate, b.endDate)}
                </p>
                <ProgressBar summary={b.summary} />
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
