"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import Leaderboard from "@/components/charts/Leaderboard";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import { customers, contracts, type CustomerType } from "@/lib/data/maintenance";
import { money } from "@/lib/format";
import type { Tone } from "@/lib/data/types";

const TYPE_TONE: Record<CustomerType, Tone> = {
  Commercial: "primary", Strata: "good", Industrial: "warn", "Data Centre": "bad",
};

export default function CustomerPerformance() {
  const custs = customers();
  const cons = contracts();

  const byType = useMemo(() => {
    const map = new Map<CustomerType, number>();
    for (const c of cons) map.set(c.type, (map.get(c.type) ?? 0) + c.value);
    return [...map.entries()].map(([label, value]) => ({ label, value: Math.round(value / 1000), tone: TYPE_TONE[label] } as Slice));
  }, [cons]);

  const totalRevenue = cons.reduce((s, c) => s + c.value, 0);
  const topByValue = [...cons].sort((a, b) => b.value - a.value);

  return (
    <div className="grid">
      <div className="row cols-4">
        <StatCard label="Active customers" value={String(custs.length)} />
        <StatCard label="Revenue under contract" value={money(totalRevenue)} />
        <StatCard label="Average contract value" value={money(Math.round(totalRevenue / cons.length))} />
        <StatCard label="Largest account" value={topByValue[0]?.customer ?? "-"} sub={money(topByValue[0]?.value ?? 0)} />
      </div>

      <div className="row cols-3">
        <div className="card span-2">
          <div className="card-head">
            <div className="card-title">Customers by contract value</div>
            <div className="card-note">Annual value ex GST</div>
          </div>
          <Leaderboard rows={topByValue.map((c) => ({ name: c.customer, value: c.value, sub: `${c.type} · ${c.frequency}` }))} fmt={(v) => money(v)} />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Revenue by customer type</div></div>
          <DonutChart data={byType} centerLabel="$000s" />
        </div>
      </div>
    </div>
  );
}
