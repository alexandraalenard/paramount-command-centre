"use client";

import { useMemo, useState } from "react";
import StatCard from "@/components/charts/StatCard";
import ProgressBar from "@/components/charts/ProgressBar";
import BarChart from "@/components/charts/BarChart";
import { employees, balanceFor, recordsFor } from "@/lib/data/leave";
import { dateAU } from "@/lib/format";

export default function SickLeavePage() {
  const emps = employees();
  const [empId, setEmpId] = useState(emps[0].id);
  const bal = balanceFor(empId);
  const recs = recordsFor(empId).filter((r) => r.type === "Sick");

  // Sick days per year (trend over time).
  const trend = useMemo(() => {
    const m = new Map<number, number>();
    recs.forEach((r) => { const y = new Date(r.start).getFullYear(); m.set(y, (m.get(y) ?? 0) + r.days); });
    return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([y, v]) => ({ label: String(y), value: v }));
  }, [empId]);

  return (
    <div className="grid">
      <div className="card">
        <div className="card-head"><div className="card-title">Employee</div></div>
        <select className="select" value={empId} onChange={(e) => setEmpId(e.target.value)} style={{ minWidth: 260 }}>
          {emps.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.role}</option>)}
        </select>
      </div>

      <div className="row cols-3">
        <StatCard label="Sick leave available" value={bal.sickEntitlement + " days"} sub="Per year" />
        <StatCard label="Taken this year" value={bal.sickTaken + " days"} />
        <StatCard label="Remaining" value={bal.sickRemaining + " days"} />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Balance used this year</div></div>
        <ProgressBar value={bal.sickTaken} max={bal.sickEntitlement} label={`${bal.sickTaken} of ${bal.sickEntitlement} days used`} color="var(--orange)" />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Sick leave trend</div><div className="card-note">Days per year</div></div>
        <BarChart data={trend} color="var(--orange)" />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Previous sick leave</div></div>
        <table className="data">
          <thead><tr><th>From</th><th>To</th><th>Days</th><th>Notes</th></tr></thead>
          <tbody>
            {recs.slice(0, 10).map((r) => <tr key={r.id}><td>{dateAU(r.start)}</td><td>{dateAU(r.end)}</td><td className="num">{r.days}</td><td className="muted">{r.notes}</td></tr>)}
            {recs.length === 0 && <tr><td colSpan={4} className="muted">No sick leave recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
