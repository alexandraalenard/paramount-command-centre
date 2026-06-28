"use client";

import { useMemo } from "react";
import type { Granularity } from "@/lib/data/reports";
import { listPeriods } from "@/lib/data/reports";

const GRANS: { key: Granularity; label: string }[] = [
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "seasonal", label: "Seasonal" },
  { key: "yearly", label: "Yearly" },
];

export default function TimeFilter({ gran, periodKey, onGran, onPeriod }: {
  gran: Granularity;
  periodKey: string;
  onGran: (g: Granularity) => void;
  onPeriod: (k: string) => void;
}) {
  const periods = useMemo(() => listPeriods(gran), [gran]);

  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", marginBottom: 18 }}>
      <div className="segmented">
        {GRANS.map((g) => (
          <button key={g.key} className={g.key === gran ? "on" : ""}
            onClick={() => { onGran(g.key); onPeriod(listPeriods(g.key)[0].key); }}>
            {g.label}
          </button>
        ))}
      </div>
      <select className="select" value={periodKey} onChange={(e) => onPeriod(e.target.value)} style={{ minWidth: 200 }}>
        {periods.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
      </select>
      <span className="muted" style={{ fontSize: 12.5 }}>
        {gran === "seasonal" ? "Comparing across all years" : gran === "yearly" ? "Full-year totals" : "Select a period to drill in"}
      </span>
    </div>
  );
}
