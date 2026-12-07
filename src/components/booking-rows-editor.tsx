"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateRangePicker, type IsoRange } from "./date-range-picker";

export type Theatre = { id: string; name: string; city: string | null };
export type BookingRow = { key: number; theatreId: string; range: IsoRange };

let nextKey = 1;
export const newRow = (): BookingRow => ({ key: nextKey++, theatreId: "", range: {} });

/** Validates rows and converts them to the shape the server actions take. */
export function rowsToBookings(rows: BookingRow[]) {
  for (const r of rows) {
    if (!r.theatreId) return { error: "Pick a theatre on every row." } as const;
    if (!r.range.from) return { error: "Pick dates for every theatre." } as const;
  }
  return {
    bookings: rows.map((r) => ({ theatreId: r.theatreId, startDate: r.range.from!, endDate: r.range.to ?? r.range.from! })),
  } as const;
}

export function BookingRowsEditor({
  theatres,
  rows,
  onChange,
}: {
  theatres: Theatre[];
  rows: BookingRow[];
  onChange: (rows: BookingRow[]) => void;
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
          <DateRangePicker value={row.range} onChange={(range) => update(row.key, { range })} />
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
