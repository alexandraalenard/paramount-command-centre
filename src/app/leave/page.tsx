"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import Leaderboard from "@/components/charts/Leaderboard";
import { employees, onLeaveToday, upcomingLeave, allBalances, publicHolidays, leaveRecords } from "@/lib/data/leave";
import { hashSeed } from "@/lib/rng";
import { dateAU } from "@/lib/format";

export default function LeaveDashboard() {
  const today = onLeaveToday();
  const upcoming = upcomingLeave(30);
  const balances = allBalances();
  const year = new Date().getFullYear();
  const holidays = publicHolidays(year).filter((h) => new Date(h.date) >= new Date()).slice(0, 4);

  const totalBooked = balances.reduce((s, b) => s + b.annualBooked, 0);
  const totalSick = balances.reduce((s, b) => s + b.sickTaken, 0);

  // Leave days by department this year.
  const byDept = useMemo(() => {
    const emp = employees();
    const m = new Map<string, number>();
    leaveRecords()
      .filter((r) => new Date(r.start).getFullYear() === year && (r.type === "Annual" || r.type === "Sick"))
      .forEach((r) => {
        const dept = emp.find((e) => e.id === r.empId)?.department ?? "Other";
        m.set(dept, (m.get(dept) ?? 0) + r.days);
      });
    return [...m.entries()].map(([name, value]) => ({ name, value }));
  }, [year]);

  // Upcoming birthdays (seeded, stable).
  const birthdays = useMemo(() => {
    const todayD = new Date();
    return employees().map((e) => {
      const h = hashSeed(e.name + "bday");
      const month = h % 12;
      const day = (h >> 4) % 28 + 1;
      let next = new Date(todayD.getFullYear(), month, day);
      if (next < todayD) next = new Date(todayD.getFullYear() + 1, month, day);
      return { name: e.name, date: next };
    }).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 4);
  }, []);

  return (
    <div className="grid">
      <div className="row cols-4">
        <StatCard label="On leave today" value={String(today.length)} sub={today.map((r) => r.empName.split(" ")[0]).join(", ") || "Nobody"} />
        <StatCard label="Upcoming (30 days)" value={String(upcoming.length)} />
        <StatCard label="Annual leave booked" value={totalBooked + " days"} sub="Across the team" />
        <StatCard label="Sick leave this year" value={totalSick + " days"} />
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Leave days by department</div><div className="card-note">This year · annual + sick</div></div>
          <Leaderboard rows={byDept} fmt={(v) => v + " days"} />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Upcoming leave</div></div>
          <table className="data">
            <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>Days</th></tr></thead>
            <tbody>
              {upcoming.slice(0, 8).map((r) => (
                <tr key={r.id}><td>{r.empName}</td><td>{r.type}</td><td>{dateAU(r.start)}</td><td className="num">{r.days}</td></tr>
              ))}
              {upcoming.length === 0 && <tr><td colSpan={4} className="muted">No upcoming leave.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="card-head"><div className="card-title">Public holidays</div><div className="card-note">VIC · indicative</div></div>
          <table className="data">
            <thead><tr><th>Holiday</th><th>Date</th></tr></thead>
            <tbody>{holidays.map((h) => <tr key={h.date}><td>{h.name}</td><td>{dateAU(h.date)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Upcoming birthdays</div></div>
          <table className="data">
            <thead><tr><th>Employee</th><th>Date</th></tr></thead>
            <tbody>{birthdays.map((b) => <tr key={b.name}><td>{b.name}</td><td>{dateAU(b.date)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
