// Semicircle KPI gauge with an optional target marker.
export default function Gauge({ value, max = 100, label, unit = "", target }: {
  value: number; max?: number; label: string; unit?: string; target?: number;
}) {
  const w = 200, h = 124, cx = w / 2, cy = 110, r = 86;
  const frac = Math.max(0, Math.min(1, value / max));
  const ang = (f: number) => Math.PI * (1 - f); // 180deg -> 0deg
  const pt = (f: number, rr = r) => [cx + rr * Math.cos(ang(f)), cy - rr * Math.sin(ang(f))] as const;
  const arc = (f0: number, f1: number, rr = r) => {
    const [x0, y0] = pt(f0, rr), [x1, y1] = pt(f1, rr);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${rr} ${rr} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const color = frac >= 0.75 ? "var(--signal-good)" : frac >= 0.45 ? "var(--steel)" : "var(--orange)";

  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: 220 }} role="img" aria-label={label}>
        <path d={arc(0, 1)} fill="none" stroke="var(--line)" strokeWidth={16} strokeLinecap="round" />
        <path d={arc(0, frac)} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" />
        {typeof target === "number" && (() => {
          const tf = Math.max(0, Math.min(1, target / max));
          const [tx, ty] = pt(tf, r + 12); const [bx, by] = pt(tf, r - 12);
          return <line x1={bx} y1={by} x2={tx} y2={ty} stroke="var(--navy)" strokeWidth={3} />;
        })()}
        <text x={cx} y={cy - 18} textAnchor="middle" fontSize={30} fontWeight="bold" fontFamily="var(--font-mono)" fill="var(--text)">
          {unit}{Math.round(value)}
        </text>
      </svg>
      <div style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 2, fontWeight: 600 }}>{label}</div>
      {typeof target === "number" && (
        <div style={{ fontSize: 11.5, color: "var(--text-faint)", marginTop: 2 }}>Target {unit}{target}</div>
      )}
    </div>
  );
}
