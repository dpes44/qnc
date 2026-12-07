/** A theatre's date range in a campaign. Dates are YYYY-MM-DD and inclusive. */
export type DateSpan = { theatreId: string; startDate: string; endDate: string };

/** True when two ranges share at least one day (ISO dates compare as strings). */
export function spansOverlap(a: Omit<DateSpan, "theatreId">, b: Omit<DateSpan, "theatreId">) {
  return a.startDate <= b.endDate && b.startDate <= a.endDate;
}

/** The first two ranges for the same theatre that share a day, or null. */
export function findOverlap<T extends DateSpan>(spans: T[]): [T, T] | null {
  for (let i = 0; i < spans.length; i++) {
    for (let j = i + 1; j < spans.length; j++) {
      if (spans[i].theatreId === spans[j].theatreId && spansOverlap(spans[i], spans[j])) return [spans[i], spans[j]];
    }
  }
  return null;
}
