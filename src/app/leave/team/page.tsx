"use client";

import { useMemo, useState } from "react";
import LeaveCalendar from "@/components/leave/LeaveCalendar";
import { employees, leaveRecords, publicHolidays } from "@/lib/data/leave";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LEGEND = [
  { label: "Annual", cls: "lt-annual" }, { label: "Sick", cls: "lt-sick" },
  { label: "Public Holiday", cls: "lt-public" }, { label: "Long Service", cls: "lt-lsl" }, { label: "Carer", cls: "lt-carer" },
];

export default function TeamCalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [dept, setDept] = useState("All");

  const depts = useMemo(() => ["All", ...new Set(employees().map((e) => e.department))], []);
  const empIds = useMemo(() => new Set(employees().filter((e) => dept === "All" || e.department === dept).map((e) => e.id)), [dept]);
  const records = useMemo(() => leaveRecords().filter((r) => empIds.has(r.empId)), [empIds]);
  const holidays = publicHolidays(year);

  function shift(d: number) { const x = new Date(year, month + d, 1); setYear(x.getFullYear()); setMonth(x.getMonth()); }

  return (
    <div className="grid">
      <div className="card">
        <div className="card-head">
          <div className="card-title">{MONTHS[month]} {year}</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select className="select" value={dept} onChange={(e) => setDept(e.target.value)}>
              {depts.map((d) => <option key={d} value={d}>{d === "All" ? "All departments" : d}</option>)}
            </select>
            <button className="btn ghost sm" onClick={() => shift(-1)}>‹ Prev</button>
            <button className="btn ghost sm" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); }}>Today</button>
            <button className="btn ghost sm" onClick={() => shift(1)}>Next ›</button>
          </div>
        </div>
        <div className="legend">{LEGEND.map((l) => <span key={l.label}><i className={l.cls} />{l.label}</span>)}</div>
        <LeaveCalendar year={year} month={month} records={records} holidays={holidays} />
      </div>
    </div>
  );
}
