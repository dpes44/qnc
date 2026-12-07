"use client";

import { useMemo } from "react";
import { addDays, format, getDay, parseISO } from "date-fns";
import { CircleAlert, Clock } from "lucide-react";
import type { DayInfo } from "@/lib/proof-status";
import { cn } from "@/lib/utils";
import { STATUS_META } from "./status";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Month = { key: string; label: string; cells: (DayInfo | null)[] };

/** Split booked days into months, keeping only the weeks that contain booked days. */
function toMonths(days: DayInfo[]): Month[] {
  const byMonth = new Map<string, DayInfo[]>();
  for (const d of days) {
    const key = d.date.slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(d);
  }
  return [...byMonth.entries()].map(([key, list]) => {
    const byDate = new Map(list.map((d) => [d.date, d]));
    const first = parseISO(list[0].date);
    const last = parseISO(list[list.length - 1].date);
    const cells: (DayInfo | null)[] = [];
    // From the Sunday before the first booked day to the Saturday after the last.
    for (let d = addDays(first, -getDay(first)); d <= addDays(last, 6 - getDay(last)); d = addDays(d, 1)) {
      cells.push(byDate.get(format(d, "yyyy-MM-dd")) ?? null);
    }
    return { key, label: format(first, "MMMM yyyy"), cells };
  });
}

/**
 * Compact calendars for a booking: only the booked dates are shown (other days
 * stay blank), and each month sits beside the next. Days are coloured by proof
 * status; `isClickable` decides which days can be opened.
 */
export function BookingCalendar({
  days,
  today,
  isClickable,
  onSelect,
}: {
  days: DayInfo[];
  today: string;
  isClickable: (day: DayInfo) => boolean;
  onSelect: (day: DayInfo) => void;
}) {
  const months = useMemo(() => toMonths(days), [days]);

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-5">
      {months.map((m) => (
        <div key={m.key}>
          <div className="mb-2 text-sm font-medium">{m.label}</div>
          <div className="grid grid-cols-[repeat(7,2.5rem)] gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <div key={w} className="pb-0.5 text-[11px] text-muted-foreground">
                {w}
              </div>
            ))}
            {m.cells.map((info, i) => {
              if (!info) return <div key={`blank-${i}`} className="size-10" />;
              const clickable = isClickable(info);
              return (
                <button
                  key={info.date}
                  type="button"
                  disabled={!clickable}
                  onClick={() => onSelect(info)}
                  title={`${format(parseISO(info.date), "EEE d MMM")}: ${STATUS_META[info.status].label}${info.late ? " (late)" : ""}`}
                  className={cn(
                    "relative flex size-10 items-center justify-center rounded-md border text-sm font-medium transition",
                    STATUS_META[info.status].cell,
                    clickable ? "cursor-pointer hover:ring-2 hover:ring-ring/50" : "cursor-default",
                    info.date === today && "ring-2 ring-sky-500 ring-offset-1",
                  )}
                >
                  {Number(info.date.slice(8))}
                  {info.late && <Clock className="absolute top-0.5 left-0.5 size-2.5 opacity-70" aria-label="late" />}
                  {info.status === "flagged" && <CircleAlert className="absolute top-0.5 right-0.5 size-2.5" aria-label="flagged" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
