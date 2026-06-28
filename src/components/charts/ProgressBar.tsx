export default function ProgressBar({ value, max, label, unit = "", color = "var(--steel)" }: {
  value: number; max: number; label?: string; unit?: string; color?: string;
}) {
  const pctV = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <div>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
          <span style={{ fontWeight: 600 }}>{label}</span>
          <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-soft)" }}>
            {unit}{value.toLocaleString()} / {unit}{max.toLocaleString()}
          </span>
        </div>
      )}
      <div style={{ height: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 7, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pctV}%`, background: color, borderRadius: 7, transition: "width .3s" }} />
      </div>
    </div>
  );
}
