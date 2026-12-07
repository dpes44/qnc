import { formatDateTime } from "@/lib/dates";
import { describeAction, describeDetails, type recentActivity } from "@/lib/activity";

type Row = Awaited<ReturnType<typeof recentActivity>>[number];

export function ActivityList({ rows }: { rows: Row[] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
  return (
    <ul className="divide-y">
      {rows.map((r) => (
        <li key={r.id} className="flex flex-col gap-0.5 py-2.5 text-sm sm:flex-row sm:items-baseline sm:gap-3">
          <span className="w-40 shrink-0 text-xs text-muted-foreground">{formatDateTime(r.createdAt)}</span>
          <span className="min-w-0">
            <span className="font-medium">{r.orgName ?? r.userName ?? "System"}</span>
            {r.orgName && r.userName && <span className="text-muted-foreground"> ({r.userName})</span>}{" "}
            {describeAction(r.action)}
            {describeDetails(r.details) && <span className="text-muted-foreground"> · {describeDetails(r.details)}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
