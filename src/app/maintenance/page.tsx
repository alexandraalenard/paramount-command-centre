"use client";

import { useMemo } from "react";
import StatCard from "@/components/charts/StatCard";
import Leaderboard from "@/components/charts/Leaderboard";
import DonutChart, { type Slice } from "@/components/charts/DonutChart";
import { contracts, renewals, dashboardStats, type CustomerType } from "@/lib/data/maintenance";
import { money, dateAU } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import type { Tone } from "@/lib/data/types";

const TYPE_TONE: Record<CustomerType, Tone> = {
  Commercial: "primary", Strata: "good", Industrial: "warn", "Data Centre": "bad",
};

export default function MaintenanceDashboard() {
  const stats = dashboardStats();
  const cons = contracts();
  const upcoming = renewals(60);

  const byTech = useMemo(() => {
    const m = new Map<string, number>();
    cons.filter((c) => c.status !== "Expired").forEach((c) => m.set(c.technician, (m.get(c.technician) ?? 0) + c.value));
    return [...m.entries()].map(([name, value]) => ({ name, value }));
  }, [cons]);

  const byType = useMemo(() => {
    const m = new Map<CustomerType, number>();
    cons.filter((c) => c.status !== "Expired").forEach((c) => m.set(c.type, (m.get(c.type) ?? 0) + 1));
    return [...m.entries()].map(([label, value]) => ({ label, value, tone: TYPE_TONE[label] } as Slice));
  }, [cons]);

  return (
    <div className="grid">
      <div className="row cols-3">
        <StatCard label="Active contracts" value={String(stats.activeContracts)} />
        <StatCard label="Expiring in 30 days" value={String(stats.expiring30)} sub="Action needed" />
        <StatCard label="Expiring in 90 days" value={String(stats.expiring90)} />
        <StatCard label="Revenue under contract" value={money(stats.revenueUnderContract)} sub="Annual ex GST" />
        <StatCard label="Average contract value" value={money(stats.avgContractValue)} />
        <StatCard label="Assets under management" value={stats.totalAssets.toLocaleString()} />
      </div>

      <div className="row cols-3">
        <div className="card span-2">
          <div className="card-head">
            <div className="card-title">Contract value by technician</div>
            <div className="card-note">Allocated annual value</div>
          </div>
          <Leaderboard rows={byTech} fmt={(v) => money(v)} />
        </div>
        <div className="card">
          <div className="card-head"><div className="card-title">Contracts by customer type</div></div>
          <DonutChart data={byType} centerLabel="contracts" />
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Upcoming services &amp; renewals (next 60 days)</div>
          <div className="card-note">{upcoming.length} due</div>
        </div>
        <table className="data">
          <thead><tr><th>Ref</th><th>Customer</th><th>Frequency</th><th>Technician</th><th>Expiry</th><th>Status</th></tr></thead>
          <tbody>
            {upcoming.map((c) => (
              <tr key={c.ref}>
                <td>{c.ref}</td>
                <td>{c.customer}</td>
                <td>{c.frequency}</td>
                <td>{c.technician}</td>
                <td>{dateAU(c.expiryDate)}</td>
                <td><Badge status={c.status} /></td>
              </tr>
            ))}
            {upcoming.length === 0 && <tr><td colSpan={6} className="muted">Nothing due in the next 60 days.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
