// ===========================================================================
// REPORTS DATA  (5 years, seeded so it never changes between reloads)
// ---------------------------------------------------------------------------
// SWAP-TO-LIVE NOTE: every export here is a plain function returning typed
// data. To go live, replace the bodies with Supabase queries — the pages that
// call them won't change.
// ===========================================================================

import { mulberry32, hashSeed, round } from "@/lib/rng";

export const TECHNICIANS = [
  "Jordan Mills", "Priya Sharma", "Liam O'Brien", "Chen Wu",
  "Sofia Romano", "Dane Kelly", "Marcus Webb", "Aisha Khan",
];

// Each technician has a stable skill factor -> benchmarking is meaningful.
const SKILL: Record<string, number> = {};
TECHNICIANS.forEach((t) => { const r = mulberry32(hashSeed(t)); SKILL[t] = 0.78 + r() * 0.34; });

export interface TechWeek {
  quotesAttended: number;
  quotesWritten: number;
  quotesConverted: number;
  jobsCompleted: number;
  maintenanceJobs: number;
  maintenanceHours: number;
  callbacks: number;
  revenue: number;
  utilisation: number;   // 0-100
  responseTime: number;  // hours
}

// ---- Build the week list (Mondays for the last 5 years) -------------------
function mondayOf(d: Date): Date {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // 0 = Monday
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

export interface Week { index: number; key: string; label: string; date: Date; month: number; year: number; season: string; }

const AU_SEASON = (m: number) => (m <= 1 || m === 11) ? "Summer" : m <= 4 ? "Autumn" : m <= 7 ? "Winter" : "Spring";

let WEEKS: Week[] | null = null;
export function allWeeks(): Week[] {
  if (WEEKS) return WEEKS;
  const now = mondayOf(new Date());
  const start = new Date(now); start.setFullYear(start.getFullYear() - 5);
  const out: Week[] = [];
  let i = 0;
  for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 7)) {
    const date = new Date(d);
    out.push({
      index: i, key: `w${i}`, date,
      label: date.toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" }),
      month: date.getMonth(), year: date.getFullYear(), season: AU_SEASON(date.getMonth()),
    });
    i++;
  }
  WEEKS = out;
  return out;
}

// ---- Per-technician stats for a given week (seeded, stable) ----------------
function techWeek(tech: string, wk: Week): TechWeek {
  const rng = mulberry32(hashSeed(tech) ^ (wk.index * 2654435761));
  const skill = SKILL[tech];
  // Mild seasonal lift in summer (more cooling work).
  const seasonal = wk.season === "Summer" ? 1.25 : wk.season === "Winter" ? 1.1 : 0.95;
  const quotesAttended = Math.round((6 + rng() * 8) * skill);
  const quotesWritten = Math.round(quotesAttended * (0.6 + rng() * 0.3));
  const quotesConverted = Math.round(quotesWritten * (0.45 + skill * 0.3 - rng() * 0.1));
  const maintenanceJobs = Math.round((8 + rng() * 7) * seasonal);
  const maintenanceHours = round(maintenanceJobs * (1.5 + rng() * 1.2), 1);
  const jobsCompleted = quotesConverted + maintenanceJobs;
  const callbacks = Math.max(0, Math.round(jobsCompleted * (0.06 - skill * 0.03 + rng() * 0.04)));
  const revenue = Math.round((quotesConverted * (1800 + rng() * 1400) + maintenanceHours * 145) * seasonal);
  const utilisation = Math.min(99, Math.round(60 + skill * 28 + rng() * 8));
  const responseTime = round(6 - skill * 2.5 + rng() * 3, 1);
  return { quotesAttended, quotesWritten, quotesConverted, jobsCompleted, maintenanceJobs, maintenanceHours, callbacks, revenue, utilisation, responseTime };
}

// ---- Period selection ------------------------------------------------------
export type Granularity = "weekly" | "monthly" | "seasonal" | "yearly";

export interface Period { key: string; label: string; weeks: Week[]; }

export function listPeriods(gran: Granularity): Period[] {
  const weeks = allWeeks();
  if (gran === "weekly") {
    // Most recent first, cap to last 104 weeks for a usable selector.
    return weeks.slice(-104).reverse().map((w) => ({ key: w.key, label: w.label, weeks: [w] }));
  }
  if (gran === "monthly") {
    const map = new Map<string, Week[]>();
    for (const w of weeks) {
      const key = `${w.year}-${String(w.month + 1).padStart(2, "0")}`;
      (map.get(key) ?? map.set(key, []).get(key)!).push(w);
    }
    return [...map.entries()].reverse().map(([key, ws]) => ({
      key, weeks: ws,
      label: ws[0].date.toLocaleDateString("en-AU", { month: "long", year: "numeric" }),
    }));
  }
  if (gran === "seasonal") {
    const order = ["Summer", "Autumn", "Winter", "Spring"];
    return order.map((s) => ({ key: s, label: s, weeks: weeks.filter((w) => w.season === s) }));
  }
  // yearly
  const years = [...new Set(weeks.map((w) => w.year))];
  return years.map((y) => ({ key: String(y), label: String(y), weeks: weeks.filter((w) => w.year === y) }));
}

// ---- Aggregation -----------------------------------------------------------
export interface TechAgg extends TechWeek {
  name: string;
  conversion: number;       // %
  avgHoursPerJob: number;
  callbackRate: number;     // %
}

function aggTech(tech: string, weeks: Week[]): TechAgg {
  const base: TechWeek = { quotesAttended: 0, quotesWritten: 0, quotesConverted: 0, jobsCompleted: 0, maintenanceJobs: 0, maintenanceHours: 0, callbacks: 0, revenue: 0, utilisation: 0, responseTime: 0 };
  let utilSum = 0, respSum = 0;
  for (const w of weeks) {
    const s = techWeek(tech, w);
    base.quotesAttended += s.quotesAttended;
    base.quotesWritten += s.quotesWritten;
    base.quotesConverted += s.quotesConverted;
    base.jobsCompleted += s.jobsCompleted;
    base.maintenanceJobs += s.maintenanceJobs;
    base.maintenanceHours += s.maintenanceHours;
    base.callbacks += s.callbacks;
    base.revenue += s.revenue;
    utilSum += s.utilisation; respSum += s.responseTime;
  }
  const n = Math.max(1, weeks.length);
  return {
    name: tech, ...base,
    maintenanceHours: round(base.maintenanceHours, 0),
    utilisation: Math.round(utilSum / n),
    responseTime: round(respSum / n, 1),
    conversion: round(base.quotesWritten ? (base.quotesConverted / base.quotesWritten) * 100 : 0, 1),
    avgHoursPerJob: round(base.maintenanceJobs ? base.maintenanceHours / base.maintenanceJobs : 0, 1),
    callbackRate: round(base.jobsCompleted ? (base.callbacks / base.jobsCompleted) * 100 : 0, 1),
  };
}

export function techTable(weeks: Week[]): TechAgg[] {
  return TECHNICIANS.map((t) => aggTech(t, weeks)).sort((a, b) => b.revenue - a.revenue);
}

export interface CompanyKpis {
  revenue: number;
  quotesWritten: number;
  acceptance: number;       // %
  avgQuoteValue: number;
  jobsCompleted: number;
  maintenanceHours: number;
  utilisation: number;      // %
  callbackRate: number;     // %
  responseTime: number;     // hours
}

export function companyKpis(weeks: Week[]): CompanyKpis {
  const techs = TECHNICIANS.map((t) => aggTech(t, weeks));
  const sum = (f: (t: TechAgg) => number) => techs.reduce((s, t) => s + f(t), 0);
  const revenue = sum((t) => t.revenue);
  const quotesWritten = sum((t) => t.quotesWritten);
  const converted = sum((t) => t.quotesConverted);
  const jobsCompleted = sum((t) => t.jobsCompleted);
  const callbacks = sum((t) => t.callbacks);
  return {
    revenue,
    quotesWritten,
    acceptance: round(quotesWritten ? (converted / quotesWritten) * 100 : 0, 1),
    avgQuoteValue: Math.round(converted ? revenue / converted : 0),
    jobsCompleted,
    maintenanceHours: round(sum((t) => t.maintenanceHours), 0),
    utilisation: Math.round(techs.reduce((s, t) => s + t.utilisation, 0) / techs.length),
    callbackRate: round(jobsCompleted ? (callbacks / jobsCompleted) * 100 : 0, 1),
    responseTime: round(techs.reduce((s, t) => s + t.responseTime, 0) / techs.length, 1),
  };
}

// Benchmarks for a metric across technicians: company average, best, target.
export interface Benchmarks { avg: number; best: number; target: number; }
export function benchmarks(techs: TechAgg[], metric: (t: TechAgg) => number, targetFactor = 1.1): Benchmarks {
  const vals = techs.map(metric);
  const avg = round(vals.reduce((s, v) => s + v, 0) / vals.length, 1);
  const best = Math.max(...vals);
  return { avg, best, target: round(avg * targetFactor, 1) };
}

// Revenue trend across periods (for the overview chart).
export function revenueTrend(gran: Granularity): { label: string; value: number }[] {
  const periods = listPeriods(gran);
  const list = (gran === "weekly" || gran === "monthly") ? periods.slice(0, 24).reverse() : periods;
  return list.map((p) => ({ label: shortLabel(gran, p.label), value: Math.round(companyKpis(p.weeks).revenue / 1000) }));
}

function shortLabel(gran: Granularity, label: string): string {
  if (gran === "monthly") return label.replace(/(\w{3})\w*\s(\d{4})/, "$1 $2");
  return label;
}
