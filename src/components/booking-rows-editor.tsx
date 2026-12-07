"use client";

import { Plus, Trash2 } from "lucide-react";
import { findOverlap, type DateSpan } from "@/lib/booking-overlap";
import { formatRange } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { DateRangePicker, type IsoRange } from "./date-range-picker";

export type Theatre = { id: string; name: string; city: string | null };
export type BookingRow = { key: number; theatreId: string; range: IsoRange };

let nextKey = 1;
export const newRow = (): BookingRow => ({ key: nextKey++, theatreId: "", range: {} });

const rowSpan = (r: BookingRow): DateSpan => ({
  theatreId: r.theatreId,
  startDate: r.range.from!,
  endDate: r.range.to ?? r.range.from!,
});

/**
 * Validates rows and converts them to the shape the server actions take.
 * `taken` are the ranges already in the campaign; no theatre may get two ranges that share a day.
 */
export function rowsToBookings(rows: BookingRow[], theatres: Theatre[], taken: DateSpan[] = []) {
  for (const r of rows) {
    if (!r.theatreId) return { error: "Pick a theatre on every row." } as const;
    if (!r.range.from) return { error: "Pick dates for every theatre." } as const;
  }
  const bookings = rows.map(rowSpan);
  const hit = findOverlap([...taken, ...bookings]);
  if (hit) {
    const name = theatres.find((t) => t.id === hit[0].theatreId)?.name ?? "A theatre";
    return {
      error: `${name} is already booked ${formatRange(hit[0].startDate, hit[0].endDate)} in this campaign. Pick dates that don't overlap.`,
    } as const;
  }
  return { bookings } as const;
}

export function BookingRowsEditor({
  theatres,
  rows,
  onChange,
  taken = [],
}: {
  theatres: Theatre[];
  rows: BookingRow[];
  onChange: (rows: BookingRow[]) => void;
  /** Ranges already in the campaign. */
  taken?: DateSpan[];
}) {
  const update = (key: number, patch: Partial<BookingRow>) =>
    onChange(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  if (!theatres.length) {
    return <p className="text-sm text-muted-foreground">No theatres are available yet. Ask the administrator to add them.</p>;
  }

  return (
    <div className="grid gap-3">
      {rows.map((row, i) => (
        <div key={row.key} className="grid gap-2 rounded-lg border bg-background p-3 sm:grid-cols-[1fr_1.2fr_auto] sm:items-center">
          <select
            aria-label={`Theatre ${i + 1}`}
            value={row.theatreId}
            onChange={(e) => update(row.key, { theatreId: e.target.value })}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            <option value="">Choose a theatre…</option>
            {theatres.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.city ? ` (${t.city})` : ""}
              </option>
            ))}
          </select>
          <DateRangePicker
            value={row.range}
            onChange={(range) => update(row.key, { range })}
            // Days this theatre already has, in the campaign or on another row, can't be picked again.
            blocked={
              row.theatreId
                ? [...taken, ...rows.filter((r) => r.key !== row.key && r.range.from).map(rowSpan)].filter(
                    (s) => s.theatreId === row.theatreId,
                  )
                : undefined
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove row"
            disabled={rows.length === 1}
            onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => onChange([...rows, newRow()])}>
        <Plus /> Add another theatre
      </Button>
    </div>
  );
}
