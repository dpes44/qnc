import { AUDIENCE_BY_AGE, FOOTFALL_BY_DAY, FOOTFALL_BY_MONTH } from "./data";

const avg = Math.round(FOOTFALL_BY_MONTH.reduce((n, m) => n + m.value, 0) / FOOTFALL_BY_MONTH.length);

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-md bg-brand-ink px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

function ChartCard({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <figure className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
      <figcaption className="mb-5">
        <div className="font-display text-lg tracking-wide text-brand-ink uppercase">{title}</div>
        <p className="text-sm text-muted-foreground">{caption}</p>
      </figcaption>
      {children}
    </figure>
  );
}

function DataTable({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
      <table className="mt-2 w-full max-w-sm">
        <thead>
          <tr className="text-left text-muted-foreground">
            <th className="py-1 font-medium">{head[0]}</th>
            <th className="py-1 text-right font-medium">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={a} className="border-t">
              <td className="py-1">{a}</td>
              <td className="py-1 text-right tabular-nums">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function MonthlyFootfall() {
  return (
    <ChartCard
      title="Footfall through the year"
      caption="Relative footfall by Nepali month (busiest = 100). Festivals, New Year and school holidays drive the peaks."
    >
      <div className="overflow-x-auto pb-1">
        <div className="relative min-w-[560px] pt-8">
          <div className="relative flex h-56 items-end gap-1.5 border-b border-border">
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-brand-ink/40" style={{ bottom: `${avg}%` }}>
              <span className="absolute -top-5 right-0 text-[11px] text-muted-foreground">Average</span>
            </div>
            {FOOTFALL_BY_MONTH.map((m) => (
              <div key={m.month} tabIndex={0} className="group relative flex h-full flex-1 flex-col justify-end outline-none" aria-label={`${m.month}: ${m.value}`}>
                <Tip>
                  {m.month} ({m.en}): {m.value}
                  {m.note ? ` · ${m.note}` : ""}
                </Tip>
                {m.note && (
                  <span className="mb-1 text-center text-[10px] leading-tight font-medium text-brand-orange">{m.note}</span>
                )}
                <div
                  className="rounded-t-[4px] bg-brand-blue transition-colors group-hover:bg-[#2f6fc0] group-focus-visible:bg-[#2f6fc0]"
                  style={{ height: `${m.value}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            {FOOTFALL_BY_MONTH.map((m) => (
              <div key={m.month} className="flex-1 text-center leading-tight">
                <div className="text-[11px] font-medium">{m.month}</div>
                <div className="text-[10px] text-muted-foreground">{m.en}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <DataTable head={["Month", "Relative footfall"]} rows={FOOTFALL_BY_MONTH.map((m) => [`${m.month} (${m.en})`, String(m.value)])} />
    </ChartCard>
  );
}

export function DailyFootfall() {
  const max = Math.max(...FOOTFALL_BY_DAY.map((d) => d.value));
  return (
    <ChartCard title="Footfall by day" caption="Share of cinemagoer footfall delivered on each day, for regular releases.">
      <div className="flex h-48 items-end gap-2 border-b border-border">
        {FOOTFALL_BY_DAY.map((d) => (
          <div key={d.day} tabIndex={0} className="group relative flex h-full flex-1 flex-col justify-end outline-none" aria-label={`${d.day}: ${d.value}%`}>
            <Tip>
              {d.day}: {d.value}%
            </Tip>
            <span className="mb-1 text-center text-xs font-medium tabular-nums">{d.value}%</span>
            <div
              className={`rounded-t-[4px] transition-colors ${d.value === max ? "bg-brand-orange" : "bg-brand-blue/80 group-hover:bg-brand-blue"}`}
              style={{ height: `${d.value}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {FOOTFALL_BY_DAY.map((d) => (
          <div key={d.day} className="flex-1 text-center text-xs font-medium">
            {d.day}
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

export function AudienceByAge() {
  return (
    <ChartCard title="Who goes to the cinema" caption="Age profile of people who went to the cinema in the last 12 months.">
      <div className="flex h-12 gap-0.5 overflow-hidden rounded-[4px]">
        {AUDIENCE_BY_AGE.map((a) => (
          <div
            key={a.label}
            tabIndex={0}
            className="group relative flex items-center justify-center text-xs font-semibold text-white outline-none"
            style={{ width: `${a.value}%`, background: a.color }}
            aria-label={`Age ${a.label}: ${a.value}%`}
          >
            {a.value}%
          </div>
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {AUDIENCE_BY_AGE.map((a) => (
          <li key={a.label} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ background: a.color }} />
            <span>
              Age {a.label} <span className="text-muted-foreground tabular-nums">· {a.value}%</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
        Nearly <strong>3 in 4</strong> cinemagoers are aged 16–54, the core spending audience for most brands.
      </p>
    </ChartCard>
  );
}
