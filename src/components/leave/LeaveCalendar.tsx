import type { LeaveRecord } from "@/lib/data/leave";
import { LEAVE_TYPE_CLASS } from "@/lib/data/leave";

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function LeaveCalendar({ year, month, records, holidays }: {
  year: number;
  month: number; // 0-11
  records: LeaveRecord[];
  holidays: { date: string; name: string }[];
}) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const iso = (d: number) => new Date(year, month, d).toISOString().slice(0, 10);

  function chipsFor(d: number) {
    const date = iso(d);
    const hol = holidays.find((h) => h.date === date);
    const leave = records.filter((r) => r.start <= date && r.end >= date);
    const chips: { label: string; cls: string }[] = [];
    if (hol) chips.push({ label: hol.name, cls: "lt-public" });
    for (const r of leave) chips.push({ label: `${r.empName.split(" ")[0]} · ${r.type}`, cls: LEAVE_TYPE_CLASS[r.type] });
    return chips;
  }

  return (
    <div>
      <div className="cal-grid" style={{ marginBottom: 6 }}>
        {DOW.map((d) => <div key={d} className="cal-head">{d}</div>)}
      </div>
      <div className="cal-grid">
        {cells.map((d, i) => (
          <div key={i} className={`cal-cell ${d === null ? "out" : ""}`}>
            {d !== null && (
              <>
                <div className="cal-date">{d}</div>
                {chipsFor(d).slice(0, 3).map((c, j) => (
                  <div key={j} className={`cal-chip ${c.cls}`} title={c.label}>{c.label}</div>
                ))}
                {chipsFor(d).length > 3 && <div className="muted" style={{ fontSize: 10, marginTop: 2 }}>+{chipsFor(d).length - 3} more</div>}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
