import type { Metadata } from "next";
import { requireOrgUser } from "@/lib/auth";
import { listTheatreBookings } from "@/lib/data";
import { renderToday } from "@/lib/today";
import { PageHeader } from "@/components/page-header";
import { TheatreCompanies } from "@/components/theatre-companies";

export const metadata: Metadata = { title: "My campaigns" };

export default async function TheatreHome() {
  const user = await requireOrgUser("theatre");
  const [bookings, today] = await Promise.all([listTheatreBookings(user.organizationId), renderToday()]);

  const running = bookings.filter((b) => b.startDate <= today && b.endDate >= today);
  const dueToday = running.filter((b) => b.todayStatus === "due").length;

  return (
    // data-wide: this page uses the full screen width (see AppShell).
    <div data-wide>
      <PageHeader
        title="My campaigns"
        description={
          running.length
            ? dueToday
              ? `${dueToday} ${dueToday === 1 ? "video is" : "videos are"} due today.`
              : "All of today's videos are uploaded. Thank you!"
            : undefined
        }
      />
      {bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
          No campaigns yet. When a company adds your theatre to a campaign, it will show up here.
        </div>
      ) : (
        <TheatreCompanies bookings={bookings} today={today} />
      )}
    </div>
  );
}
