"use client";

import { useState } from "react";
import StatCard from "@/components/charts/StatCard";
import ProgressBar from "@/components/charts/ProgressBar";
import LineAreaChart from "@/components/charts/LineAreaChart";
import Badge from "@/components/ui/Badge";
import { employees, balanceFor, recordsFor, accrualSeries } from "@/lib/data/leave";
import { dateAU } from "@/lib/format";

export default function AnnualLeavePage() {
  const emps = employees();
  const [empId, setEmpId] = useState(emps[0].id);
  const bal = balanceFor(empId);
  const today = new Date();
  const recs = recordsFor(empId).filter((r) => r.type === "Annual");
  const upcoming = recs.filter((r) => new Date(r.start) > today);
  const history = recs.filter((r) => new Date(r.start) <= today);
  const accrual = accrualSeries(empId);

  return (
    <div className="grid">
      <div className="card">
        <div className="card-head"><div className="card-title">Employee</div></div>
        <select className="select" value={empId} onChange={(e) => setEmpId(e.target.value)} style={{ minWidth: 260 }}>
          {emps.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.role}</option>)}
        </select>
      </div>

      <div className="row cols-4">
        <StatCard label="Entitlement" value={bal.annualEntitlement + " days"} />
        <StatCard label="Taken" value={bal.annualTaken + " days"} />
        <StatCard label="Booked" value={bal.annualBooked + " days"} />
        <StatCard label="Remaining" value={bal.annualRemaining + " days"} />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Balance used</div></div>
        <ProgressBar value={bal.annualTaken + bal.annualBooked} max={bal.annualEntitlement} unit=""
          label={`${bal.annualTaken + bal.annualBooked} of ${bal.annualEntitlement} days committed`} color="var(--steel)" />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Leave accrual this year</div><div className="card-note">Cumulative days accrued</div></div>
        <LineAreaChart data={accrual} unit="" color="var(--steel)" />
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Upcoming approved leave</div></div>
          <table className="data">
            <thead><tr><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
            <tbody>
              {upcoming.map((r) => <tr key={r.id}><td>{dateAU(r.start)}</td><td>{dateAU(r.end)}</td><td className="num">{r.days}</td><td><Badge status={r.status} /></td></tr>)}
              {upcoming.length === 0 && <tr><td colSpan={4} className="muted">No upcoming annual leave.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Previous leave history</div></div>
          <table className="data">
            <thead><tr><th>From</th><th>To</th><th>Days</th><th>Notes</th></tr></thead>
            <tbody>
              {history.slice(0, 8).map((r) => <tr key={r.id}><td>{dateAU(r.start)}</td><td>{dateAU(r.end)}</td><td className="num">{r.days}</td><td className="muted">{r.notes}</td></tr>)}
              {history.length === 0 && <tr><td colSpan={4} className="muted">No history yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
