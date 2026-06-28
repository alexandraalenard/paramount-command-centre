"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import BarChart from "@/components/charts/BarChart";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import { contracts, type ContractStatus } from "@/lib/data/maintenance";
import { money } from "@/lib/format";
import type { Tone } from "@/lib/data/types";

const STATUS_TONE: Record<ContractStatus, Tone> = { Active: "good", Expiring: "warn", Expired: "bad" };

export default function MaintenanceAnalytics() {
  const cons = contracts();

  const byFreq = useMemo(() => {
    const m = new Map<string, number>();
    cons.forEach((c) => m.set(c.frequency, (m.get(c.frequency) ?? 0) + c.value));
    return [...m.entries()].map(([label, value]) => ({ label, value: Math.round(value / 1000) }));
  }, [cons]);

  const byStatus = useMemo(() => {
    const m = new Map<ContractStatus, number>();
    cons.forEach((c) => m.set(c.status, (m.get(c.status) ?? 0) + 1));
    return [...m.entries()].map(([label, value]) => ({ label, value, tone: STATUS_TONE[label] } as Slice));
  }, [cons]);

  const total = cons.reduce((s, c) => s + c.value, 0);
  const active = cons.filter((c) => c.status !== "Expired");
  const retention = Math.round((active.length / cons.length) * 100);

  return (
    <div className="grid">
      <div className="row cols-4">
        <StatCard label="Total contract value" value={money(total)} sub="Annual ex GST" />
        <StatCard label="Active contracts" value={String(active.length)} />
        <StatCard label="Retention" value={retention + "%"} sub="Active vs total" />
        <StatCard label="Avg value" value={money(Math.round(total / cons.length))} />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Contract value by service frequency</div>
          <div className="card-note">$000s annual</div>
        </div>
        <BarChart data={byFreq} unit="$" color="var(--steel)" />
      </div>

      <div className="row cols-3">
        <div className="card">
          <div className="card-head"><div className="card-title">Contracts by status</div></div>
          <DonutChart data={byStatus} centerLabel="contracts" />
        </div>
        <div className="card span-2">
          <div className="card-head"><div className="card-title">Notes</div></div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            Figures shown here are sample contract data for layout and testing. Contract values become real once
            your per-service prices are entered in the pricing settings and contracts are created through the
            proposal generator or imported from Supabase.
          </p>
        </div>
      </div>
    </div>
  );
}
