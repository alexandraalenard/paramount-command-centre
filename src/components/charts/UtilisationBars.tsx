export interface Bar { name: string; pct: number }

export default function UtilisationBars({ rows }: { rows: Bar[] }) {
  const colorFor = (pct: number) => pct >= 85 ? "var(--signal-good)" : pct >= 65 ? "var(--steel)" : "var(--orange)";
  return (
    <div>
      {rows.map((r) => (
        <div key={r.name} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}>
            <span style={{ fontWeight: 600 }}>{r.name}</span>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-soft)" }}>{r.pct}%</span>
          </div>
          <div style={{ height: 10, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.min(100, r.pct)}%`, background: colorFor(r.pct), borderRadius: 6 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
