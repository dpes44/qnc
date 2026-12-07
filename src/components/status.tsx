import type { DayStatus } from "@/lib/proof-status";
import { cn } from "@/lib/utils";

export const STATUS_META: Record<DayStatus, { label: string; cell: string; dot: string }> = {
  accepted: { label: "Accepted", cell: "bg-emerald-600 text-white border-emerald-600", dot: "bg-emerald-600" },
  submitted: { label: "Uploaded", cell: "bg-emerald-100 text-emerald-900 border-emerald-300", dot: "bg-emerald-300" },
  flagged: { label: "Flagged", cell: "bg-amber-100 text-amber-900 border-amber-400", dot: "bg-amber-400" },
  missed: { label: "Missed", cell: "bg-red-100 text-red-900 border-red-300", dot: "bg-red-400" },
  due: { label: "Due today", cell: "bg-sky-50 text-sky-900 border-sky-500 border-2", dot: "bg-sky-500" },
  upcoming: { label: "Upcoming", cell: "bg-background text-muted-foreground border-border", dot: "bg-border" },
};

export function StatusLegend({ className }: { className?: string }) {
  const order: DayStatus[] = ["accepted", "submitted", "flagged", "missed", "due", "upcoming"];
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      {order.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", STATUS_META[s].dot)} />
          {STATUS_META[s].label}
        </li>
      ))}
    </ul>
  );
}

export function StatusPill({ status }: { status: DayStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", STATUS_META[status].cell)}>
      {STATUS_META[status].label}
    </span>
  );
}

type Summary = { total: number; uploaded: number; missed: number; flagged: number; due: number; upcoming: number };

/** A thin bar showing uploaded / flagged / missed / remaining days. */
export function ProgressBar({ summary }: { summary: Summary }) {
  const pct = (n: number) => `${summary.total ? (n / summary.total) * 100 : 0}%`;
  const ok = summary.uploaded - summary.flagged;
  return (
    <div className="space-y-1.5">
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        <div className="bg-emerald-500" style={{ width: pct(ok) }} />
        <div className="bg-amber-400" style={{ width: pct(summary.flagged) }} />
        <div className="bg-red-400" style={{ width: pct(summary.missed) }} />
      </div>
      <p className="text-xs text-muted-foreground">
        {summary.uploaded} of {summary.total} days uploaded
        {summary.missed > 0 && <span className="text-red-700"> · {summary.missed} missed</span>}
        {summary.flagged > 0 && <span className="text-amber-700"> · {summary.flagged} flagged</span>}
      </p>
    </div>
  );
}
