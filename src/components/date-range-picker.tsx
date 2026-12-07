"use client";

import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type IsoRange = { from?: string; to?: string };

const toDate = (s?: string) => (s ? parseISO(s) : undefined);
const toIso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : undefined);

export function DateRangePicker({
  value,
  onChange,
  blocked,
  className,
}: {
  value: IsoRange;
  onChange: (v: IsoRange) => void;
  /** Ranges that can't be picked (already booked); a range can't stretch across them either. */
  blocked?: { startDate: string; endDate: string }[];
  className?: string;
}) {
  const selected: DateRange | undefined = value.from ? { from: toDate(value.from), to: toDate(value.to) } : undefined;
  const label =
    value.from && value.to
      ? `${format(parseISO(value.from), "d MMM yyyy")} – ${format(parseISO(value.to), "d MMM yyyy")}`
      : value.from
        ? `${format(parseISO(value.from), "d MMM yyyy")} – pick end date`
        : "Pick dates";

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-background px-3 text-left text-sm whitespace-nowrap",
          !value.from && "text-muted-foreground",
          className,
        )}
      >
        <CalendarIcon className="size-4 shrink-0 opacity-60" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          numberOfMonths={2}
          selected={selected}
          defaultMonth={selected?.from}
          disabled={blocked?.map((b) => ({ from: parseISO(b.startDate), to: parseISO(b.endDate) }))}
          excludeDisabled
          onSelect={(r) => onChange({ from: toIso(r?.from), to: toIso(r?.to) })}
        />
      </PopoverContent>
    </Popover>
  );
}
