"use client";

import { useMemo, useState } from "react";
import TimeFilter from "@/components/reports/TimeFilter";
import StatCard from "@/components/charts/StatCard";
import LineAreaChart from "@/components/charts/LineAreaChart";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import { type Granularity, listPeriods, companyKpis, revenueTrend } from "@/lib/data/reports";
import { money, pct } from "@/lib/format";

export default function FinancialKpis() {
  const [gran, setGran] = useState<Granularity>("monthly");
  const [periodKey, setPeriodKey] = useState<string>(() => listPeriods("monthly")[0].key);
  const periods = useMemo(() => listPeriods(gran), [gran]);
  const sel = periods.find((p) => p.key === periodKey) ?? periods[0];
  const kpis = useMemo(() => companyKpis(sel.weeks), [sel]);
  const trend = useMemo(() => revenueTrend(gran), [gran]);

  // Illustrative financial splits derived from revenue (sample data).
  const grossMargin = 38; // %
  const avgInvoice = kpis.jobsCompleted ? Math.round(kpis.revenue / kpis.jobsCompleted) : 0;
  const receivables = Math.round(kpis.revenue * 0.18);

  const serviceLines: Slice[] = [
    { label: "Installation", value: Math.round(kpis.revenue * 0.46 / 1000), tone: "primary" },
    { label: "Maintenance", value: Math.round(kpis.revenue * 0.34 / 1000), tone: "good" },
    { label: "Repairs", value: Math.round(kpis.revenue * 0.14 / 1000), tone: "warn" },
    { label: "Parts", value: Math.round(kpis.revenue * 0.06 / 1000), tone: "bad" },
  ];

  return (
    <div className="grid">
      <TimeFilter gran={gran} periodKey={periodKey} onGran={setGran} onPeriod={setPeriodKey} />
      <div className="row cols-4">
        <StatCard label="Revenue" value={money(kpis.revenue)} />
        <StatCard label="Gross margin" value={pct(grossMargin)} sub="Illustrative" />
        <StatCard label="Average invoice" value={money(avgInvoice)} />
        <StatCard label="Accounts receivable" value={money(receivables)} sub="~18% of revenue" />
      </div>

      <div className="row cols-3">
        <div className="card span-2">
          <div className="card-head"><div className="card-title">Revenue trend</div><div className="card-note">$000s per period</div></div>
          <LineAreaChart data={trend} unit="$" color="var(--navy)" />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Revenue by service line</div><div className="card-note">$000s</div></div>
          <DonutChart data={serviceLines} centerLabel="$000s" />
        </div>
      </div>
    </div>
  );
}
