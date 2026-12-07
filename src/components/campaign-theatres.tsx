"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MapPin, Search } from "lucide-react";
import { formatRange } from "@/lib/dates";
import type { DayInfo } from "@/lib/proof-status";
import { cn } from "@/lib/utils";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewCalendar } from "./booking-panels";
import { EditBookingDates, RemoveBookingButton } from "./campaign-forms";
import { ProgressBar } from "./status";

type Summary = {
  total: number;
  uploaded: number;
  missed: number;
  flagged: number;
  due: number;
  upcoming: number;
};
export type CampaignBooking = {
  id: string;
  theatreId: string;
  theatreName: string;
  theatreCity: string | null;
  startDate: string;
  endDate: string;
  days: DayInfo[];
  summary: Summary;
};

type Theatre = {
  id: string;
  name: string;
  city: string | null;
  bookings: CampaignBooking[];
  total: number;
  uploaded: number;
  toReview: number;
  flagged: number;
  missed: number;
};

type Filter = "all" | "review" | "flagged" | "missed";
const FILTERS: { id: Filter; label: string; test: (t: Theatre) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "review", label: "To review", test: (t) => t.toReview > 0 },
  { id: "flagged", label: "Flagged", test: (t) => t.flagged > 0 },
  { id: "missed", label: "Missed", test: (t) => t.missed > 0 },
];

const HASH_PREFIX = "#theatre=";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function groupByTheatre(bookings: CampaignBooking[]): Theatre[] {
  const map = new Map<string, Theatre>();
  for (const b of bookings) {
    let t = map.get(b.theatreId);
    if (!t) {
      t = {
        id: b.theatreId,
        name: b.theatreName,
        city: b.theatreCity,
        bookings: [],
        total: 0,
        uploaded: 0,
        toReview: 0,
        flagged: 0,
        missed: 0,
      };
      map.set(b.theatreId, t);
    }
    t.bookings.push(b);
    t.total += b.summary.total;
    t.uploaded += b.summary.uploaded;
    t.flagged += b.summary.flagged;
    t.missed += b.summary.missed;
    t.toReview += b.days.filter((d) => d.status === "submitted").length;
  }
  // Bookings arrive sorted by theatre name, so the map keeps that order.
  return [...map.values()];
}

/**
 * The theatres in a campaign as a menu; picking one shows only its bookings.
 * Keeps long campaigns (dozens of theatres) to one screen instead of one calendar per theatre.
 */
export function CampaignTheatres({
  bookings,
  campaignName,
  today,
}: {
  bookings: CampaignBooking[];
  campaignName: string;
  today: string;
}) {
  const theatres = useMemo(() => groupByTheatre(bookings), [bookings]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const detailRef = useRef<HTMLDivElement>(null);

  // The address bar (#theatre=…) remembers the selection, so a refresh keeps your place.
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const hashId = hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const test = FILTERS.find((f) => f.id === filter)!.test;
    return theatres.filter(
      (t) => test(t) && (!q || t.name.toLowerCase().includes(q) || (t.city ?? "").toLowerCase().includes(q)),
    );
  }, [theatres, query, filter]);

  // Fall back to the first theatre if nothing (or a removed theatre) is selected.
  const selected = theatres.find((t) => t.id === pickedId) ?? theatres.find((t) => t.id === hashId) ?? theatres[0];

  function select(id: string) {
    setPickedId(id);
    window.history.replaceState(null, "", HASH_PREFIX + id);
    // On phones the details sit below the menu, so bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (!selected) return null;

  const detail = (
    <div ref={detailRef} className="min-w-0 scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-lg font-semibold">{selected.name}</h2>
        {selected.city && (
          <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />
            {selected.city}
          </p>
        )}
      </div>
      {/* Each date range is a card sized to its calendars, so ranges sit side by side. */}
      <div className="flex flex-wrap items-start gap-4">
        {selected.bookings.map((b) => (
          <Card key={b.id} className="max-w-full min-w-[20rem]">
            <CardHeader>
              <CardTitle className="whitespace-nowrap">{formatRange(b.startDate, b.endDate)}</CardTitle>
              <CardDescription>
                {b.summary.total} {b.summary.total === 1 ? "day" : "days"}
              </CardDescription>
              <CardAction className="flex gap-1">
                <EditBookingDates
                  bookingId={b.id}
                  theatreName={b.theatreName}
                  startDate={b.startDate}
                  endDate={b.endDate}
                  blocked={selected.bookings.filter((o) => o.id !== b.id)}
                />
                {b.summary.uploaded === 0 && <RemoveBookingButton bookingId={b.id} theatreName={b.theatreName} />}
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-5">
              <ProgressBar summary={b.summary} />
              <ReviewCalendar days={b.days} today={today} subtitle={`${campaignName} · ${b.theatreName}`} canReview />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // One theatre: no menu needed.
  if (theatres.length === 1) return detail;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <Card className="gap-0 overflow-hidden py-0 lg:sticky lg:top-6">
        <div className="space-y-3 border-b p-3">
          <label className="relative block">
            <span className="sr-only">Search theatres</span>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${theatres.length} theatres`}
              className="h-9 w-full rounded-lg border bg-background pr-3 pl-8 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => {
              const count = theatres.filter(f.test).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === f.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground/70 hover:bg-secondary",
                  )}
                >
                  {f.label} <span className="tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="max-h-72 divide-y overflow-y-auto lg:max-h-[calc(100vh-14rem)]">
          {visible.map((t) => {
            const active = t.id === selected.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => select(t.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-1.5 px-3 py-2.5 text-left transition-colors",
                    active ? "bg-secondary" : "hover:bg-muted/60",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-sm",
                        active ? "font-semibold text-secondary-foreground" : "font-medium",
                      )}
                    >
                      {t.name}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {t.uploaded}/{t.total}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {t.city && <span className="text-muted-foreground">{t.city}</span>}
                    {t.bookings.length > 1 && (
                      <span className="text-muted-foreground">· {t.bookings.length} date ranges</span>
                    )}
                    {t.toReview > 0 && (
                      <span className="rounded-full bg-sky-100 px-1.5 font-medium text-sky-800">
                        {t.toReview} to review
                      </span>
                    )}
                    {t.flagged > 0 && (
                      <span className="rounded-full bg-amber-100 px-1.5 font-medium text-amber-800">
                        {t.flagged} flagged
                      </span>
                    )}
                    {t.missed > 0 && (
                      <span className="rounded-full bg-red-100 px-1.5 font-medium text-red-800">{t.missed} missed</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">No theatres match.</li>
          )}
        </ul>
      </Card>
      {detail}
    </div>
  );
}
