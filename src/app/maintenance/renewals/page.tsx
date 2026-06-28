"use client";

import { useState } from "react";
import Badge from "@/components/ui/Badge";
import { renewals, daysFromNow } from "@/lib/data/maintenance";
import { money, dateAU } from "@/lib/format";

const WINDOWS = [30, 60, 90, 180];

export default function RenewalsPage() {
  const [days, setDays] = useState(90);
  const list = renewals(days);

  return (
    <div className="grid">
      <div className="segmented" style={{ marginBottom: 4 }}>
        {WINDOWS.map((w) => (
          <button key={w} className={w === days ? "on" : ""} onClick={() => setDays(w)}>Next {w} days</button>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Contracts expiring within {days} days</div>
          <div className="card-note">{list.length} contracts</div>
        </div>
        <table className="data">
          <thead><tr><th>Ref</th><th>Customer</th><th>Annual value</th><th>Frequency</th><th>Technician</th><th>Expiry</th><th>Days left</th><th>Status</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.ref}>
                <td>{c.ref}</td>
                <td>{c.customer}</td>
                <td className="num">{money(c.value)}</td>
                <td>{c.frequency}</td>
                <td>{c.technician}</td>
                <td>{dateAU(c.expiryDate)}</td>
                <td className="num">{daysFromNow(c.expiryDate)}</td>
                <td><Badge status={c.status} /></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={8} className="muted">No contracts expiring in this window.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
