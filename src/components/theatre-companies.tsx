"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { formatRange } from "@/lib/dates";
import type { DayInfo, DayStatus } from "@/lib/proof-status";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadCalendar } from "./booking-panels";
import { ProgressBar, StatusLegend } from "./status";

type Summary = { total: number; uploaded: number; missed: number; flagged: number; due: number; upcoming: number };
export type TheatreBooking = {
  id: string;
  startDate: string;
  endDate: string;
  campaignId: string;
  campaignName: string;
  companyId: string;
  companyName: string;
  days: DayInfo[];
  summary: Summary;
  todayStatus: DayStatus | null;
};

type Company = { id: string; name: string; bookings: TheatreBooking[]; due: number; flagged: number; missed: number };

const HASH_PREFIX = "#company=";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function phase(b: TheatreBooking, today: string) {
  if (today < b.startDate) return { rank: 1, label: "Coming up", variant: "secondary" as const };
  if (today > b.endDate) return { rank: 2, label: "Finished", variant: "outline" as const };
  return { rank: 0, label: "Running", variant: "default" as const };
}

function groupByCompany(bookings: TheatreBooking[], today: string): Company[] {
  const map = new Map<string, Company>();
  for (const b of bookings) {
    let c = map.get(b.companyId);
    if (!c) {
      c = { id: b.companyId, name: b.companyName, bookings: [], due: 0, flagged: 0, missed: 0 };
      map.set(b.companyId, c);
    }
    c.bookings.push(b);
    if (b.todayStatus === "due") c.due++;
    c.flagged += b.summary.flagged;
    c.missed += b.summary.missed;
  }
  const companies = [...map.values()];
  // Running campaigns first, then coming up, then finished; newest first within each.
  for (const c of companies) {
    c.bookings.sort((a, b) => phase(a, today).rank - phase(b, today).rank || b.startDate.localeCompare(a.startDate));
  }
  // Companies with a video due today first, then A–Z.
  return companies.sort((a, b) => Number(b.due > 0) - Number(a.due > 0) || a.name.localeCompare(b.name));
}

/**
 * The theatre's screen: one menu entry per product company; picking one shows
 * all of that company's campaigns at this theatre as compact calendars.
 */
export function TheatreCompanies({ bookings, today }: { bookings: TheatreBooking[]; today: string }) {
  const companies = useMemo(() => groupByCompany(bookings, today), [bookings, today]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  // The address bar (#company=…) remembers the selection, so a refresh keeps your place.
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const hashId = hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null;
  const selected = companies.find((c) => c.id === pickedId) ?? companies.find((c) => c.id === hashId) ?? companies[0];

  function select(id: string) {
    setPickedId(id);
    window.history.replaceState(null, "", HASH_PREFIX + id);
    // On phones the campaigns sit below the menu, so bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (!selected) return null;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Card className="gap-0 overflow-hidden py-0 lg:sticky lg:top-6">
        <div className="border-b bg-muted/60 px-3 py-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Product companies
        </div>
        <ul className="max-h-72 divide-y overflow-y-auto lg:max-h-[calc(100vh-12rem)]">
          {companies.map((c) => {
            const active = c.id === selected.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => select(c.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-1.5 px-3 py-3 text-left transition-colors",
                    active ? "bg-secondary" : "hover:bg-muted/60",
                  )}
                >
                  <span
                    className={cn("truncate text-sm", active ? "font-semibold text-secondary-foreground" : "font-medium")}
                  >
                    {c.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-muted-foreground">
                      {c.bookings.length} {c.bookings.length === 1 ? "campaign" : "campaigns"}
                    </span>
                    {c.due > 0 && <span className="rounded-full bg-sky-100 px-1.5 font-medium text-sky-800">{c.due} due today</span>}
                    {c.flagged > 0 && (
                      <span className="rounded-full bg-amber-100 px-1.5 font-medium text-amber-800">{c.flagged} flagged</span>
                    )}
                    {c.missed > 0 && (
                      <span className="rounded-full bg-red-100 px-1.5 font-medium text-red-800">{c.missed} missed</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <div ref={detailRef} className="min-w-0 scroll-mt-20 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">{selected.name}</h2>
          <StatusLegend className="mt-2" />
        </div>
        {/* Each campaign is a card sized to its calendars, so they sit side by side. */}
        <div className="flex flex-wrap items-start gap-4">
          {selected.bookings.map((b) => {
            const p = phase(b, today);
            const subtitle = `${b.campaignName} · ${b.companyName}`;
            return (
              <Card key={b.id} className="max-w-full min-w-[20rem]">
                <CardHeader>
                  <CardTitle>{b.campaignName}</CardTitle>
                  <CardDescription>{formatRange(b.startDate, b.endDate)}</CardDescription>
                  <CardAction>
                    <Badge variant={p.variant}>{p.label}</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="space-y-5">
                  <ProgressBar summary={b.summary} />
                  <UploadCalendar bookingId={b.id} days={b.days} today={today} subtitle={subtitle} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
