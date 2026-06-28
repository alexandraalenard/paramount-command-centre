// ===========================================================================
// LEAVE DOMAIN DATA  (seeded sample data, ~5 years)
// SWAP-TO-LIVE: replace generators with Supabase reads. Pages use the exports.
// ===========================================================================

import { mulberry32, hashSeed, randInt, pick } from "@/lib/rng";

export type LeaveType = "Annual" | "Sick" | "Carer" | "Long Service" | "Public Holiday";
export type LeaveStatus = "Approved" | "Pending" | "Taken";

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  startDate: string; // employment start (for tenure / LSL)
}

export interface LeaveRecord {
  id: string;
  empId: string;
  empName: string;
  type: LeaveType;
  start: string;  // ISO date
  end: string;    // ISO date
  days: number;   // weekdays
  status: LeaveStatus;
  notes?: string;
}

const PEOPLE: { name: string; department: string; role: string; years: number }[] = [
  { name: "Jordan Mills", department: "Service", role: "Senior Technician", years: 9 },
  { name: "Priya Sharma", department: "Service", role: "Technician", years: 4 },
  { name: "Liam O'Brien", department: "Installation", role: "Installer", years: 6 },
  { name: "Chen Wu", department: "Installation", role: "Lead Installer", years: 11 },
  { name: "Sofia Romano", department: "Sales", role: "Estimator", years: 3 },
  { name: "Dane Kelly", department: "Service", role: "Technician", years: 7 },
  { name: "Marcus Webb", department: "Sales", role: "Account Manager", years: 5 },
  { name: "Aisha Khan", department: "Admin", role: "Office Coordinator", years: 8 },
  { name: "Ben Carter", department: "Management", role: "Operations Manager", years: 13 },
  { name: "Hannah Lee", department: "Admin", role: "Accounts", years: 2 },
];

const slug = (n: string) => n.toLowerCase().replace(/[^a-z]+/g, "");

let EMP: Employee[] | null = null;
export function employees(): Employee[] {
  if (EMP) return EMP;
  EMP = PEOPLE.map((p) => {
    const start = new Date();
    start.setFullYear(start.getFullYear() - p.years);
    return { id: slug(p.name), name: p.name, department: p.department, role: p.role, startDate: start.toISOString().slice(0, 10) };
  });
  return EMP;
}

function countWeekdays(start: Date, end: Date): number {
  let n = 0;
  const d = new Date(start);
  while (d <= end) { const wd = d.getDay(); if (wd !== 0 && wd !== 6) n++; d.setDate(d.getDate() + 1); }
  return Math.max(1, n);
}

const NOTES: Record<LeaveType, string[]> = {
  Annual: ["Family holiday", "Annual break", "Long weekend", "Interstate trip", "Time off"],
  Sick: ["Unwell", "Medical appointment", "Flu", "Recovery"],
  Carer: ["Caring for family member", "Child unwell", "Family commitment"],
  "Long Service": ["Long service leave"],
  "Public Holiday": ["Public holiday"],
};

let RECORDS: LeaveRecord[] | null = null;
export function leaveRecords(): LeaveRecord[] {
  if (RECORDS) return RECORDS;
  const out: LeaveRecord[] = [];
  const today = new Date();
  let counter = 0;

  for (const emp of employees()) {
    const rng = mulberry32(hashSeed(emp.name + "leave"));
    // 5 years back to ~4 months forward.
    for (let yearOffset = -5; yearOffset <= 0; yearOffset++) {
      const year = today.getFullYear() + yearOffset;
      const events = randInt(rng, 3, 6);
      for (let e = 0; e < events; e++) {
        const month = randInt(rng, 0, 11);
        const day = randInt(rng, 1, 26);
        const start = new Date(year, month, day);
        // Skip far-future beyond ~4 months.
        const maxFuture = new Date(today); maxFuture.setMonth(maxFuture.getMonth() + 4);
        if (start > maxFuture) continue;
        const typeRoll = rng();
        const type: LeaveType = typeRoll < 0.55 ? "Annual" : typeRoll < 0.8 ? "Sick" : typeRoll < 0.92 ? "Carer" : "Long Service";
        const span = type === "Annual" ? randInt(rng, 1, 9) : type === "Long Service" ? randInt(rng, 10, 20) : randInt(rng, 1, 2);
        const end = new Date(start); end.setDate(end.getDate() + span - 1);
        const days = countWeekdays(start, end);
        const isFuture = start > today;
        const status: LeaveStatus = isFuture ? (rng() < 0.8 ? "Approved" : "Pending") : "Taken";
        out.push({
          id: `L${counter++}`, empId: emp.id, empName: emp.name, type,
          start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10),
          days, status, notes: pick(rng, NOTES[type]),
        });
      }
    }
  }
  RECORDS = out.sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime());
  return RECORDS;
}

export function recordsFor(empId: string): LeaveRecord[] {
  return leaveRecords().filter((r) => r.empId === empId);
}

// ---- Balances --------------------------------------------------------------
export interface Balance {
  empId: string;
  name: string;
  annualEntitlement: number;
  annualTaken: number;
  annualBooked: number;
  annualRemaining: number;
  sickEntitlement: number;
  sickTaken: number;
  sickRemaining: number;
  lslWeeks: number;
}

export function balanceFor(empId: string): Balance {
  const emp = employees().find((e) => e.id === empId)!;
  const year = new Date().getFullYear();
  const today = new Date();
  const recs = recordsFor(empId).filter((r) => new Date(r.start).getFullYear() === year);
  const sum = (t: LeaveType, when: "past" | "future") =>
    recs.filter((r) => r.type === t && (when === "past" ? new Date(r.start) <= today : new Date(r.start) > today))
      .reduce((s, r) => s + r.days, 0);

  const carry = (hashSeed(emp.name) % 6); // small seeded carryover
  const annualEntitlement = 20 + carry;
  const annualTaken = sum("Annual", "past");
  const annualBooked = sum("Annual", "future");
  const sickEntitlement = 10;
  const sickTaken = sum("Sick", "past") + sum("Sick", "future");
  const tenure = (today.getTime() - new Date(emp.startDate).getTime()) / (365.25 * 86400000);
  const lslWeeks = Math.max(0, Math.round((tenure * (8.667 / 7)) * 10) / 10);

  return {
    empId, name: emp.name,
    annualEntitlement, annualTaken, annualBooked,
    annualRemaining: annualEntitlement - annualTaken - annualBooked,
    sickEntitlement, sickTaken, sickRemaining: sickEntitlement - sickTaken,
    lslWeeks,
  };
}

export function allBalances(): Balance[] {
  return employees().map((e) => balanceFor(e.id));
}

// ---- Today / upcoming ------------------------------------------------------
export function onLeaveToday(): LeaveRecord[] {
  const today = new Date().toISOString().slice(0, 10);
  return leaveRecords().filter((r) => r.start <= today && r.end >= today && r.type !== "Public Holiday");
}

export function upcomingLeave(days: number): LeaveRecord[] {
  const today = new Date();
  const horizon = new Date(today); horizon.setDate(horizon.getDate() + days);
  return leaveRecords()
    .filter((r) => { const s = new Date(r.start); return s > today && s <= horizon; })
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}

// ---- Public holidays (VIC, indicative) -------------------------------------
export function publicHolidays(year: number): { date: string; name: string }[] {
  const fixed = [
    [0, 1, "New Year's Day"], [0, 26, "Australia Day"], [2, 9, "Labour Day"],
    [3, 25, "Anzac Day"], [5, 8, "King's Birthday"], [10, 3, "Melbourne Cup"],
    [11, 25, "Christmas Day"], [11, 26, "Boxing Day"],
  ] as [number, number, string][];
  return fixed.map(([m, d, name]) => ({ date: new Date(year, m, d).toISOString().slice(0, 10), name }));
}

// ---- Accrual series (cumulative annual leave accrued this year) ------------
export function accrualSeries(empId: string): { label: string; value: number }[] {
  const bal = balanceFor(empId);
  const perMonth = bal.annualEntitlement / 12;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((m, i) => ({ label: m, value: Math.round(perMonth * (i + 1) * 10) / 10 }));
}

export const LEAVE_TYPE_CLASS: Record<LeaveType, string> = {
  Annual: "lt-annual", Sick: "lt-sick", "Public Holiday": "lt-public", "Long Service": "lt-lsl", Carer: "lt-carer",
};
