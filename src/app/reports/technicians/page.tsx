"use client";

import { useMemo, useState } from "react";
import TimeFilter from "@/components/reports/TimeFilter";
import BarChart from "@/components/charts/BarChart";
import Leaderboard from "@/components/charts/Leaderboard";
import Heatmap from "@/components/charts/Heatmap";
import Modal from "@/components/ui/Modal";
import {
  type Granularity, listPeriods, techTable, benchmarks, type TechAgg,
} from "@/lib/data/reports";
import { money, pct, ordinal } from "@/lib/format";

type MetricKey = "revenue" | "conversion" | "jobsCompleted" | "maintenanceHours" | "utilisation" | "callbackRate" | "responseTime";

const METRICS: { key: MetricKey; label: string; lowerBetter?: boolean; fmt: (v: number) => string; unit?: string }[] = [
  { key: "revenue", label: "Revenue", fmt: (v) => money(v), unit: "$" },
  { key: "conversion", label: "Quote conversion %", fmt: (v) => pct(v, 1) },
  { key: "jobsCompleted", label: "Jobs completed", fmt: (v) => String(v) },
  { key: "maintenanceHours", label: "Maintenance hours", fmt: (v) => v + " h" },
  { key: "utilisation", label: "Utilisation %", fmt: (v) => pct(v) },
  { key: "callbackRate", label: "Callback rate %", lowerBetter: true, fmt: (v) => pct(v, 1) },
  { key: "responseTime", label: "Response time (h)", lowerBetter: true, fmt: (v) => v + " h" },
];

const surname = (n: string) => n.split(" ").slice(-1)[0];

export default function TechnicianPerformance() {
  const [gran, setGran] = useState<Granularity>("monthly");
  const [periodKey, setPeriodKey] = useState<string>(() => listPeriods("monthly")[0].key);
  const [metricKey, setMetricKey] = useState<MetricKey>("revenue");
  const [drill, setDrill] = useState<TechAgg | null>(null);

  const periods = useMemo(() => listPeriods(gran), [gran]);
  const sel = periods.find((p) => p.key === periodKey) ?? periods[0];
  const techs = useMemo(() => techTable(sel.weeks), [sel]);

  const metric = METRICS.find((m) => m.key === metricKey)!;
  const acc = (t: TechAgg) => t[metricKey] as number;
  const bm = useMemo(() => benchmarks(techs, acc, metric.lowerBetter ? 0.9 : 1.1), [techs, metricKey]);

  const sortedByMetric = [...techs].sort((a, b) => metric.lowerBetter ? acc(a) - acc(b) : acc(b) - acc(a));
  const barData = sortedByMetric.map((t) => ({ label: surname(t.name), value: acc(t) }));

  // Heatmap: revenue ($000s) by technician across the last 6 months.
  const months = useMemo(() => listPeriods("monthly").slice(0, 6).reverse(), []);
  const heatRows = useMemo(() => techs.map((t) => ({
    name: surname(t.name),
    cells: months.map((m) => {
      const row = techTable(m.weeks).find((x) => x.name === t.name);
      return row ? Math.round(row.revenue / 1000) : 0;
    }),
  })), [techs, months]);

  return (
    <div className="grid">
      <TimeFilter gran={gran} periodKey={periodKey} onGran={setGran} onPeriod={setPeriodKey} />

      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Benchmark: {metric.label}</div>
            <div className="card-note">Each technician vs company average, best performer and target</div>
          </div>
        </div>
        <div className="segmented" style={{ marginBottom: 18 }}>
          {METRICS.map((m) => (
            <button key={m.key} className={m.key === metricKey ? "on" : ""} onClick={() => setMetricKey(m.key)}>{m.label}</button>
          ))}
        </div>
        <BarChart
          data={barData}
          unit={metric.unit ?? ""}
          benchmarks={[
            { label: "Company avg", value: bm.avg, color: "var(--steel)" },
            { label: "Best", value: bm.best, color: "var(--signal-good)" },
            { label: "Target", value: bm.target, color: "var(--orange)" },
          ]}
          onBar={(i) => setDrill(sortedByMetric[i])}
        />
        <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
          {metric.lowerBetter ? "Lower is better for this metric." : "Higher is better for this metric."} Click a bar to open that technician.
        </div>
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Ranking — {metric.label}</div></div>
          <Leaderboard
            rows={sortedByMetric.map((t) => ({ name: t.name, value: acc(t), sub: `Revenue ${money(t.revenue)}` }))}
            fmt={metric.fmt}
            onRow={(name) => setDrill(techs.find((t) => t.name === name) ?? null)}
          />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Team snapshot</div></div>
          <div style={{ display: "grid", gap: 10, fontSize: 13.5 }}>
            <Row label="Company average" value={metric.fmt(bm.avg)} />
            <Row label="Best performer" value={metric.fmt(bm.best)} />
            <Row label="Target" value={metric.fmt(bm.target)} />
            <Row label="Above target" value={`${sortedByMetric.filter((t) => metric.lowerBetter ? acc(t) <= bm.target : acc(t) >= bm.target).length} of ${techs.length}`} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Revenue heatmap — last 6 months</div>
          <div className="card-note">$000s per technician per month</div>
        </div>
        <Heatmap rows={heatRows} cols={months.map((m) => m.label.replace(/\s\d{4}$/, ""))} unit="$" />
      </div>

      <Modal open={!!drill} onClose={() => setDrill(null)} title={drill?.name ?? "Technician"}>
        {drill && (
          <>
            <div className="pill" style={{ marginBottom: 14 }}>
              {ordinal(sortedByMetric.findIndex((t) => t.name === drill.name) + 1)} of {techs.length} on {metric.label.toLowerCase()}
            </div>
            <div className="row cols-2" style={{ gap: 12 }}>
              <Row label="Revenue generated" value={money(drill.revenue)} />
              <Row label="Quotes attended" value={String(drill.quotesAttended)} />
              <Row label="Quotes written" value={String(drill.quotesWritten)} />
              <Row label="Quote conversion" value={pct(drill.conversion, 1)} />
              <Row label="Maintenance jobs" value={String(drill.maintenanceJobs)} />
              <Row label="Maintenance hours" value={drill.maintenanceHours + " h"} />
              <Row label="Avg hours / job" value={String(drill.avgHoursPerJob)} />
              <Row label="Callbacks" value={String(drill.callbacks)} />
              <Row label="Callback rate" value={pct(drill.callbackRate, 1)} />
              <Row label="Utilisation" value={pct(drill.utilisation)} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
      <span className="muted">{label}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontWeight: "bold" }}>{value}</span>
    </div>
  );
}
