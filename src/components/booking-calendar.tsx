"use client";

import { useMemo } from "react";
import { format, getDay, getDaysInMonth, parseISO } from "date-fns";
import { CircleAlert, Clock } from "lucide-react";
import type { DayInfo } from "@/lib/proof-status";
import { cn } from "@/lib/utils";
import { STATUS_META } from "./status";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Month grids covering a booking's dates. Days inside the booking are coloured
 * by proof status; `onSelect` decides which days are clickable.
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
  const months = useMemo(() => {
    const byMonth = new Map<string, Map<string, DayInfo>>();
    for (const d of days) {
      const key = d.date.slice(0, 7);
      if (!byMonth.has(key)) byMonth.set(key, new Map());
      byMonth.get(key)!.set(d.date, d);
    }
    return [...byMonth.entries()];
  }, [days]);

  return (
    <div className="grid gap-6 sm:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
      {months.map(([month, dayMap]) => {
        const first = parseISO(`${month}-01`);
        const blanks = getDay(first);
        const count = getDaysInMonth(first);
        return (
          <div key={month}>
            <div className="mb-2 text-sm font-medium">{format(first, "MMMM yyyy")}</div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <div key={w} className="pb-1 text-[11px] text-muted-foreground">
                  {w}
                </div>
              ))}
              {Array.from({ length: blanks }, (_, i) => (
                <div key={`b${i}`} />
              ))}
              {Array.from({ length: count }, (_, i) => {
                const date = `${month}-${String(i + 1).padStart(2, "0")}`;
                const info = dayMap.get(date);
                if (!info) {
                  return (
                    <div key={date} className="flex aspect-square items-center justify-center text-xs text-muted-foreground/40">
                      {i + 1}
                    </div>
                  );
                }
                const clickable = isClickable(info);
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={!clickable}
                    onClick={() => onSelect(info)}
                    title={`${format(parseISO(date), "d MMM")}: ${STATUS_META[info.status].label}${info.late ? " (late)" : ""}`}
                    className={cn(
                      "relative flex aspect-square items-center justify-center rounded-md border text-sm font-medium transition",
                      STATUS_META[info.status].cell,
                      clickable ? "cursor-pointer hover:ring-2 hover:ring-ring/50" : "cursor-default",
                      date === today && "ring-2 ring-sky-500 ring-offset-1",
                    )}
                  >
                    {i + 1}
                    {info.late && <Clock className="absolute top-0.5 left-0.5 size-2.5 opacity-70" aria-label="late" />}
                    {info.status === "flagged" && (
                      <CircleAlert className="absolute top-0.5 right-0.5 size-2.5" aria-label="flagged" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
