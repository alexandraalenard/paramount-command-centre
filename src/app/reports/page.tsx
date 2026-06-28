"use client";

import { useMemo, useState } from "react";
import TimeFilter from "@/components/reports/TimeFilter";
import StatCard from "@/components/charts/StatCard";
import BarChart from "@/components/charts/BarChart";
import Leaderboard from "@/components/charts/Leaderboard";
import LineAreaChart from "@/components/charts/LineAreaChart";
import Modal from "@/components/ui/Modal";
import {
  type Granularity, listPeriods, companyKpis, techTable, revenueTrend, type TechAgg,
} from "@/lib/data/reports";
import { money, pct, ordinal } from "@/lib/format";

export default function ExecutiveOverview() {
  const [gran, setGran] = useState<Granularity>("monthly");
  const [periodKey, setPeriodKey] = useState<string>(() => listPeriods("monthly")[0].key);
  const [techModal, setTechModal] = useState<TechAgg | null>(null);
  const [kpiModal, setKpiModal] = useState<string | null>(null);

  const periods = useMemo(() => listPeriods(gran), [gran]);
  const sel = periods.find((p) => p.key === periodKey) ?? periods[0];
  const kpis = useMemo(() => companyKpis(sel.weeks), [sel]);
  const techs = useMemo(() => techTable(sel.weeks), [sel]);
  const trend = useMemo(() => revenueTrend(gran), [gran]);

  const compare = useMemo(
    () => periods.map((p) => ({ label: p.label.replace(/\s\d{4}$/, ""), value: Math.round(companyKpis(p.weeks).revenue / 1000) })),
    [periods]
  );

  const KPI_DEFS: { key: string; label: string; value: string; sub?: string; explain: string }[] = [
    { key: "revenue", label: "Revenue", value: money(kpis.revenue), explain: "Total invoiced revenue for the selected period, summed across all technicians." },
    { key: "quotesWritten", label: "Quotes Written", value: kpis.quotesWritten.toLocaleString(), explain: "Number of quotes the team produced in this period." },
    { key: "acceptance", label: "Quote Acceptance %", value: pct(kpis.acceptance, 1), explain: "Share of written quotes that converted into won work." },
    { key: "avgQuoteValue", label: "Average Quote Value", value: money(kpis.avgQuoteValue), explain: "Average revenue per won quote (revenue divided by converted quotes)." },
    { key: "jobsCompleted", label: "Jobs Completed", value: kpis.jobsCompleted.toLocaleString(), explain: "Installs plus maintenance jobs finished in this period." },
    { key: "maintenanceHours", label: "Maintenance Hours", value: kpis.maintenanceHours.toLocaleString() + " h", explain: "Total labour hours booked to maintenance work." },
    { key: "utilisation", label: "Technician Utilisation", value: pct(kpis.utilisation), explain: "Average share of available time the team spent on chargeable work." },
    { key: "callbackRate", label: "Callback Rate", value: pct(kpis.callbackRate, 1), explain: "Share of completed jobs that needed a return visit. Lower is better." },
    { key: "responseTime", label: "Average Response Time", value: kpis.responseTime + " h", explain: "Average time from job logged to a technician on site." },
  ];

  // Per-technician breakdown for whichever KPI was clicked.
  function kpiBreakdown(key: string): { name: string; value: number; sub?: string }[] {
    const f: Record<string, (t: TechAgg) => number> = {
      revenue: (t) => t.revenue, quotesWritten: (t) => t.quotesWritten, acceptance: (t) => t.conversion,
      avgQuoteValue: (t) => Math.round(t.quotesConverted ? t.revenue / t.quotesConverted : 0),
      jobsCompleted: (t) => t.jobsCompleted, maintenanceHours: (t) => t.maintenanceHours,
      utilisation: (t) => t.utilisation, callbackRate: (t) => t.callbackRate, responseTime: (t) => t.responseTime,
    };
    const acc = f[key] ?? ((t: TechAgg) => t.revenue);
    return techs.map((t) => ({ name: t.name, value: acc(t) }));
  }

  const topTech = techs[0];

  return (
    <div className="grid">
      <TimeFilter gran={gran} periodKey={periodKey} onGran={setGran} onPeriod={setPeriodKey} />

      <div className="row cols-3">
        {KPI_DEFS.slice(0, 9).map((k) => (
          <StatCard key={k.key} label={k.label} value={k.value} onClick={() => setKpiModal(k.key)} sub="Click for breakdown" />
        ))}
      </div>

      <div className="row cols-3">
        <div className="card span-2">
          <div className="card-head">
            <div className="card-title">Revenue trend</div>
            <div className="card-note">Per period · $000s</div>
          </div>
          <LineAreaChart data={trend} unit="$" />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Top performer</div></div>
          {topTech && (
            <>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 22, marginBottom: 4 }}>{topTech.name}</div>
              <div className="muted" style={{ fontSize: 13, marginBottom: 14 }}>Leads on revenue this period</div>
              <div style={{ display: "grid", gap: 8, fontSize: 13.5 }}>
                <Row label="Revenue" value={money(topTech.revenue)} />
                <Row label="Jobs completed" value={String(topTech.jobsCompleted)} />
                <Row label="Conversion" value={pct(topTech.conversion, 1)} />
                <Row label="Callback rate" value={pct(topTech.callbackRate, 1)} />
              </div>
              <button className="btn ghost sm" style={{ marginTop: 16 }} onClick={() => setTechModal(topTech)}>
                View full performance
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Revenue by {gran === "seasonal" ? "season" : gran === "yearly" ? "year" : "period"}</div>
          <div className="card-note">Compare across {gran} · $000s</div>
        </div>
        <BarChart data={compare} unit="$" color="var(--steel)" />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Technician leaderboard — revenue</div>
          <div className="card-note">Click a technician to drill in</div>
        </div>
        <Leaderboard
          rows={techs.map((t) => ({ name: t.name, value: t.revenue, sub: `${t.jobsCompleted} jobs · ${pct(t.conversion, 0)} conversion` }))}
          fmt={(v) => money(v)}
          onRow={(name) => setTechModal(techs.find((t) => t.name === name) ?? null)}
        />
      </div>

      {/* KPI drill-down */}
      <Modal open={!!kpiModal} onClose={() => setKpiModal(null)}
        title={KPI_DEFS.find((k) => k.key === kpiModal)?.label ?? "KPI"}>
        {kpiModal && (
          <>
            <p style={{ marginTop: 0, color: "var(--text-soft)" }}>{KPI_DEFS.find((k) => k.key === kpiModal)?.explain}</p>
            <div className="section-title">By technician</div>
            <Leaderboard rows={kpiBreakdown(kpiModal)}
              fmt={(v) => kpiModal === "revenue" || kpiModal === "avgQuoteValue" ? money(v)
                : kpiModal === "acceptance" || kpiModal === "utilisation" || kpiModal === "callbackRate" ? pct(v, 1)
                : kpiModal === "responseTime" ? v + " h"
                : v.toLocaleString()} />
          </>
        )}
      </Modal>

      {/* Technician drill-down */}
      <Modal open={!!techModal} onClose={() => setTechModal(null)} title={techModal?.name ?? "Technician"}>
        {techModal && (
          <>
            <div className="pill" style={{ marginBottom: 14 }}>
              Ranked {ordinal(techs.findIndex((t) => t.name === techModal.name) + 1)} of {techs.length} by revenue
            </div>
            <div className="row cols-2" style={{ gap: 12 }}>
              <Row label="Revenue generated" value={money(techModal.revenue)} />
              <Row label="Quotes attended" value={String(techModal.quotesAttended)} />
              <Row label="Quotes written" value={String(techModal.quotesWritten)} />
              <Row label="Quote conversion" value={pct(techModal.conversion, 1)} />
              <Row label="Maintenance jobs" value={String(techModal.maintenanceJobs)} />
              <Row label="Maintenance hours" value={techModal.maintenanceHours + " h"} />
              <Row label="Avg hours / job" value={String(techModal.avgHoursPerJob)} />
              <Row label="Callbacks" value={String(techModal.callbacks)} />
              <Row label="Callback rate" value={pct(techModal.callbackRate, 1)} />
              <Row label="Utilisation" value={pct(techModal.utilisation)} />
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
