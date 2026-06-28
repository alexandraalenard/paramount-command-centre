"use client";

import { useState } from "react";
import LeaveCalendar from "@/components/leave/LeaveCalendar";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import { employees, leaveRecords, recordsFor, publicHolidays } from "@/lib/data/leave";
import { dateAU } from "@/lib/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const LEGEND = [
  { label: "Annual", cls: "lt-annual" }, { label: "Sick", cls: "lt-sick" },
  { label: "Public Holiday", cls: "lt-public" }, { label: "Long Service", cls: "lt-lsl" },
  { label: "Carer", cls: "lt-carer" },
];

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [empId, setEmpId] = useState<string | null>(null);

  function shift(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear()); setMonth(d.getMonth());
  }

  const records = leaveRecords();
  const holidays = publicHolidays(year);
  const selEmp = empId ? employees().find((e) => e.id === empId) : null;

  return (
    <div className="grid">
      <div className="card">
        <div className="card-head">
          <div className="card-title">{MONTHS[month]} {year}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn ghost sm" onClick={() => shift(-1)}>‹ Prev</button>
            <button className="btn ghost sm" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); }}>Today</button>
            <button className="btn ghost sm" onClick={() => shift(1)}>Next ›</button>
          </div>
        </div>
        <div className="legend">
          {LEGEND.map((l) => <span key={l.label}><i className={l.cls} />{l.label}</span>)}
        </div>
        <LeaveCalendar year={year} month={month} records={records} holidays={holidays} />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Team — click someone to see their full history</div></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {employees().map((e) => (
            <button key={e.id} className="btn ghost sm" onClick={() => setEmpId(e.id)}>{e.name}</button>
          ))}
        </div>
      </div>

      <Modal open={!!empId} onClose={() => setEmpId(null)} title={selEmp ? `${selEmp.name} — leave history` : "History"}>
        {empId && (
          <table className="data">
            <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
            <tbody>
              {recordsFor(empId).map((r) => (
                <tr key={r.id}>
                  <td>{r.type}</td><td>{dateAU(r.start)}</td><td>{dateAU(r.end)}</td>
                  <td className="num">{r.days}</td><td><Badge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
    </div>
  );
}
