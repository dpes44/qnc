import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatRange } from "@/lib/dates";
import type { listCampaigns } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "./status";

type Row = Awaited<ReturnType<typeof listCampaigns>>[number];

function phase(c: Row, today: string) {
  if (!c.start || !c.end) return { label: "No theatres", variant: "outline" as const };
  if (today < c.start) return { label: "Upcoming", variant: "secondary" as const };
  if (today > c.end) return { label: "Finished", variant: "outline" as const };
  return { label: "Running", variant: "default" as const };
}

export function CampaignList({
  campaigns,
  today,
  basePath,
  showCompany,
}: {
  campaigns: Row[];
  today: string;
  basePath: string;
  showCompany?: boolean;
}) {
  return (
    <ul className="grid gap-3">
      {campaigns.map((c) => {
        const p = phase(c, today);
        return (
          <li key={c.id}>
            <Link
              href={`${basePath}/${c.id}`}
              className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-xs transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{c.name}</span>
                  <Badge variant={p.variant}>{p.label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {showCompany && <span className="font-medium text-foreground">{c.companyName} · </span>}
                  {c.theatreCount} {c.theatreCount === 1 ? "theatre" : "theatres"}
                  {c.start && c.end && <> · {formatRange(c.start, c.end)}</>}
                </p>
                {c.summary.total > 0 && <ProgressBar summary={c.summary} />}
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
