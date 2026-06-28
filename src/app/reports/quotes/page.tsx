"use client";

import { useMemo, useState } from "react";
import TimeFilter from "@/components/reports/TimeFilter";
import StatCard from "@/components/charts/StatCard";
import BarChart from "@/components/charts/BarChart";
import Leaderboard from "@/components/charts/Leaderboard";
import LineAreaChart from "@/components/charts/LineAreaChart";
import { type Granularity, listPeriods, techTable, companyKpis, benchmarks, revenueTrend, type TechAgg } from "@/lib/data/reports";
import { money, pct } from "@/lib/format";

const surname = (n: string) => n.split(" ").slice(-1)[0];

export default function QuotePerformance() {
  const [gran, setGran] = useState<Granularity>("monthly");
  const [periodKey, setPeriodKey] = useState<string>(() => listPeriods("monthly")[0].key);
  const periods = useMemo(() => listPeriods(gran), [gran]);
  const sel = periods.find((p) => p.key === periodKey) ?? periods[0];
  const techs = useMemo(() => techTable(sel.weeks), [sel]);
  const kpis = useMemo(() => companyKpis(sel.weeks), [sel]);
  const converted = techs.reduce((s, t) => s + t.quotesConverted, 0);

  const convBm = benchmarks(techs, (t) => t.conversion, 1.1);
  const accTrend = useMemo(() => listPeriods(gran).slice(0, 24).reverse().map((p) => {
    const k = companyKpis(p.weeks); return { label: p.label.replace(/\s\d{4}$/, ""), value: Math.round(k.acceptance) };
  }), [gran]);

  return (
    <div className="grid">
      <TimeFilter gran={gran} periodKey={periodKey} onGran={setGran} onPeriod={setPeriodKey} />
      <div className="row cols-4">
        <StatCard label="Quotes written" value={kpis.quotesWritten.toLocaleString()} />
        <StatCard label="Quotes won" value={converted.toLocaleString()} />
        <StatCard label="Acceptance rate" value={pct(kpis.acceptance, 1)} />
        <StatCard label="Average quote value" value={money(kpis.avgQuoteValue)} />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Quote conversion by technician</div>
          <div className="card-note">vs company average and target</div>
        </div>
        <BarChart
          data={[...techs].sort((a, b) => b.conversion - a.conversion).map((t) => ({ label: surname(t.name), value: t.conversion }))}
          benchmarks={[
            { label: "Company avg", value: convBm.avg, color: "var(--steel)" },
            { label: "Target", value: convBm.target, color: "var(--orange)" },
          ]}
        />
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Acceptance rate trend</div><div className="card-note">% per period</div></div>
          <LineAreaChart data={accTrend} unit="" color="var(--steel)" />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Quotes written — leaderboard</div></div>
          <Leaderboard rows={techs.map((t) => ({ name: t.name, value: t.quotesWritten, sub: `${pct(t.conversion, 0)} won` }))} />
        </div>
      </div>
    </div>
  );
}
