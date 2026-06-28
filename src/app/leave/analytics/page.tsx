"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import BarChart from "@/components/charts/BarChart";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import Leaderboard from "@/components/charts/Leaderboard";
import { employees, leaveRecords, type LeaveType } from "@/lib/data/leave";
import type { Tone } from "@/lib/data/types";

const TYPE_TONE: Record<LeaveType, Tone> = {
  Annual: "primary", Sick: "warn", Carer: "bad", "Long Service": "good", "Public Holiday": "primary",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function LeaveAnalytics() {
  const year = new Date().getFullYear();
  const recs = useMemo(() => leaveRecords().filter((r) => new Date(r.start).getFullYear() === year), [year]);

  const byType = useMemo(() => {
    const m = new Map<LeaveType, number>();
    recs.forEach((r) => m.set(r.type, (m.get(r.type) ?? 0) + r.days));
    return [...m.entries()].map(([label, value]) => ({ label, value, tone: TYPE_TONE[label] } as Slice));
  }, [recs]);

  const byMonth = useMemo(() => {
    const arr = new Array(12).fill(0);
    recs.forEach((r) => { arr[new Date(r.start).getMonth()] += r.days; });
    return arr.map((value, i) => ({ label: MONTHS[i], value }));
  }, [recs]);

  const byEmp = useMemo(() => {
    const emp = employees();
    const m = new Map<string, number>();
    recs.forEach((r) => m.set(r.empName, (m.get(r.empName) ?? 0) + r.days));
    return emp.map((e) => ({ name: e.name, value: m.get(e.name) ?? 0 }));
  }, [recs]);

  const totalDays = recs.reduce((s, r) => s + r.days, 0);
  const sickDays = recs.filter((r) => r.type === "Sick").reduce((s, r) => s + r.days, 0);

  return (
    <div className="grid">
      <div className="row cols-4">
        <StatCard label="Total leave days" value={String(totalDays)} sub={`${year}`} />
        <StatCard label="Sick days" value={String(sickDays)} />
        <StatCard label="Avg per employee" value={(totalDays / employees().length).toFixed(1) + " days"} />
        <StatCard label="Employees" value={String(employees().length)} />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Leave taken by month</div><div className="card-note">Days · {year}</div></div>
        <BarChart data={byMonth} color="var(--steel)" />
      </div>

      <div className="row cols-3">
        <div className="card">
          <div className="card-head"><div className="card-title">Leave by type</div></div>
          <DonutChart data={byType} centerLabel="days" />
        </div>
        <div className="card span-2">
          <div className="card-head"><div className="card-title">Leave days by employee</div></div>
          <Leaderboard rows={byEmp} fmt={(v) => v + " days"} />
        </div>
      </div>
    </div>
  );
}
