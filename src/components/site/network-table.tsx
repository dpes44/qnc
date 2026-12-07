"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { NETWORK, chainTotals } from "./data";

const ALL = "all";
const fmt = new Intl.NumberFormat("en-US");

export function NetworkTable() {
  const [tab, setTab] = useState<string>(ALL);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NETWORK.filter((c) => tab === ALL || c.id === tab).flatMap((c) =>
      c.theatres
        .filter((t) => !q || t.name.toLowerCase().includes(q) || t.location.toLowerCase().includes(q))
        .map((t) => ({ ...t, chain: c.name })),
    );
  }, [tab, query]);

  const tabs = [
    { id: ALL, label: "All theatres", count: NETWORK.reduce((n, c) => n + c.theatres.length, 0) },
    ...NETWORK.map((c) => ({ id: c.id, label: c.name, count: c.theatres.length })),
  ];

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Cinema chain" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === t.id ? "bg-brand-blue text-white shadow-sm" : "bg-muted text-foreground/70 hover:bg-secondary hover:text-secondary-foreground",
              )}
            >
              {t.label} <span className={cn("ml-1 tabular-nums", tab === t.id ? "text-white/75" : "text-muted-foreground")}>{t.count}</span>
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Search theatres or cities</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a theatre or city"
            className="h-9 w-full rounded-full border bg-background pr-3 pl-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </label>
      </div>

      <div className="max-h-[32rem] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-brand-navy text-left text-xs tracking-wide text-white uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Theatre</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell">Location</th>
              <th className="px-4 py-3 text-right font-medium">Screens</th>
              <th className="px-4 py-3 text-right font-medium">Seats</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((t, i) => (
              <tr key={`${t.chain}-${t.name}-${t.location}-${i}`} className="hover:bg-secondary/50">
                <td className="px-4 py-2.5">
                  <div className="font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground sm:hidden">{t.location}</div>
                  {tab === ALL && <div className="hidden text-xs text-muted-foreground sm:block">{t.chain}</div>}
                </td>
                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">{t.location}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{t.screens}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{fmt.format(t.seats)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                  No theatre matches “{query}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ChainSummary() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {NETWORK.map((c) => {
        const t = chainTotals(c);
        return (
          <div key={c.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <div className="font-display text-lg tracking-wide text-brand-ink uppercase">{c.name}</div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                ["Theatres", t.theatres],
                ["Screens", t.screens],
                ["Seats", fmt.format(t.seats)],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse rounded-lg bg-muted/70 px-2 py-2">
                  <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</dt>
                  <dd className="text-xl font-semibold text-brand-blue tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}
