"use client";

import { useMemo, useState } from "react";
import TimeFilter from "@/components/reports/TimeFilter";
import StatCard from "@/components/charts/StatCard";
import BarChart from "@/components/charts/BarChart";
import Gauge from "@/components/charts/Gauge";
import Leaderboard from "@/components/charts/Leaderboard";
import { type Granularity, listPeriods, techTable, companyKpis, benchmarks } from "@/lib/data/reports";
import { pct } from "@/lib/format";

const surname = (n: string) => n.split(" ").slice(-1)[0];

export default function MaintenancePerformance() {
  const [gran, setGran] = useState<Granularity>("monthly");
  const [periodKey, setPeriodKey] = useState<string>(() => listPeriods("monthly")[0].key);
  const periods = useMemo(() => listPeriods(gran), [gran]);
  const sel = periods.find((p) => p.key === periodKey) ?? periods[0];
  const techs = useMemo(() => techTable(sel.weeks), [sel]);
  const kpis = useMemo(() => companyKpis(sel.weeks), [sel]);

  const hoursBm = benchmarks(techs, (t) => t.maintenanceHours, 1.1);
  const totalJobs = techs.reduce((s, t) => s + t.maintenanceJobs, 0);

  return (
    <div className="grid">
      <TimeFilter gran={gran} periodKey={periodKey} onGran={setGran} onPeriod={setPeriodKey} />
      <div className="row cols-4">
        <StatCard label="Maintenance jobs" value={totalJobs.toLocaleString()} />
        <StatCard label="Maintenance hours" value={kpis.maintenanceHours.toLocaleString() + " h"} />
        <StatCard label="Avg hours / job" value={(totalJobs ? (kpis.maintenanceHours / totalJobs).toFixed(1) : "0")} />
        <StatCard label="Callback rate" value={pct(kpis.callbackRate, 1)} />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Maintenance hours by technician</div>
          <div className="card-note">vs company average and target</div>
        </div>
        <BarChart
          data={[...techs].sort((a, b) => b.maintenanceHours - a.maintenanceHours).map((t) => ({ label: surname(t.name), value: t.maintenanceHours }))}
          benchmarks={[
            { label: "Company avg", value: hoursBm.avg, color: "var(--steel)" },
            { label: "Target", value: hoursBm.target, color: "var(--orange)" },
          ]}
        />
      </div>

      <div className="row cols-3">
        <div className="card">
          <div className="card-head"><div className="card-title">Callback rate</div><div className="card-note">Lower is better · target 3%</div></div>
          <Gauge value={kpis.callbackRate} max={10} label="Callback rate %" target={3} />
        </div>
        <div className="card span-2">
          <div className="card-head"><div className="card-title">Hours leaderboard</div></div>
          <Leaderboard rows={techs.map((t) => ({ name: t.name, value: t.maintenanceHours, sub: `${t.maintenanceJobs} jobs · ${t.avgHoursPerJob}h/job` }))} fmt={(v) => v + " h"} />
        </div>
      </div>
    </div>
  );
}
