"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import Leaderboard from "@/components/charts/Leaderboard";
import { customers, type AssetType } from "@/lib/data/maintenance";
import { mulberry32, hashSeed } from "@/lib/rng";
import { money } from "@/lib/format";
import type { Tone } from "@/lib/data/types";

const TYPE_TONE: Record<AssetType, Tone> = {
  "Split System": "primary", "Package Unit": "good", Chiller: "warn", AHU: "bad", VRF: "primary",
};

export default function AssetPerformance() {
  const custs = customers();

  const { byType, totalUnits, topAssets } = useMemo(() => {
    const counts = new Map<AssetType, number>();
    const list: { name: string; value: number; sub: string }[] = [];
    let total = 0;
    for (const c of custs) {
      for (const a of c.assets) {
        counts.set(a.type, (counts.get(a.type) ?? 0) + a.quantity);
        total += a.quantity;
        // Illustrative annual service cost per asset line (sample).
        const rng = mulberry32(hashSeed(a.id));
        const cost = Math.round((a.quantity * (180 + rng() * 520)) / 10) * 10;
        list.push({ name: `${a.type} ×${a.quantity}`, value: cost, sub: `${c.name} · ${a.location}` });
      }
    }
    const byType: Slice[] = [...counts.entries()].map(([label, value]) => ({ label, value, tone: TYPE_TONE[label] }));
    const topAssets = list.sort((a, b) => b.value - a.value).slice(0, 10);
    return { byType, totalUnits: total, topAssets };
  }, [custs]);

  const assetLines = custs.reduce((s, c) => s + c.assets.length, 0);

  return (
    <div className="grid">
      <div className="row cols-4">
        <StatCard label="Asset units under management" value={totalUnits.toLocaleString()} />
        <StatCard label="Distinct asset lines" value={String(assetLines)} />
        <StatCard label="Sites" value={String(custs.length)} />
        <StatCard label="Asset types" value={String(byType.length)} />
      </div>

      <div className="row cols-3">
        <div className="card">
          <div className="card-head"><div className="card-title">Assets by type</div><div className="card-note">Units</div></div>
          <DonutChart data={byType} centerLabel="units" />
        </div>
        <div className="card span-2">
          <div className="card-head">
            <div className="card-title">Top assets by annual service cost</div>
            <div className="card-note">Illustrative sample figures</div>
          </div>
          <Leaderboard rows={topAssets} fmt={(v) => money(v)} />
        </div>
      </div>
    </div>
  );
}
