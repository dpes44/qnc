import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

/** All business dates are Nepal calendar dates (UTC+5:45), stored as YYYY-MM-DD. */
export const APP_TIME_ZONE = "Asia/Kathmandu";

export function toNepalDate(d: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function todayInNepal(): string {
  return toNepalDate(new Date());
}

export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseISO(s).getTime());
}

export function eachDate(start: string, end: string): string[] {
  const out: string[] = [];
  const last = parseISO(end);
  for (let d = parseISO(start); d <= last; d = addDays(d, 1)) out.push(format(d, "yyyy-MM-dd"));
  return out;
}

export function daysBetween(start: string, end: string): number {
  return differenceInCalendarDays(parseISO(end), parseISO(start)) + 1;
}

export function shiftDate(date: string, days: number): string {
  return format(addDays(parseISO(date), days), "yyyy-MM-dd");
}

export function formatDate(date: string): string {
  return format(parseISO(date), "d MMM yyyy");
}

export function formatRange(start: string, end: string): string {
  const s = parseISO(start);
  const e = parseISO(end);
  if (start === end) return format(s, "d MMM yyyy");
  if (s.getFullYear() === e.getFullYear()) return `${format(s, "d MMM")} – ${format(e, "d MMM yyyy")}`;
  return `${format(s, "d MMM yyyy")} – ${format(e, "d MMM yyyy")}`;
}

export function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}
