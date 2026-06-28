import { toneColor } from "@/lib/format";
import type { Tone } from "@/lib/data/types";

export interface Slice { label: string; value: number; tone: Tone }

export default function DonutChart({ data, centerLabel = "total" }: { data: Slice[]; centerLabel?: string }) {
  const size = 200, cx = size / 2, cy = size / 2, r = size / 2 - 18;
  const circ = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;

  return (
    <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={180} height={180} role="img" aria-label="Donut chart">
        {data.map((d) => {
          const frac = d.value / total;
          const seg = (
            <circle key={d.label} cx={cx} cy={cy} r={r} fill="none" stroke={toneColor(d.tone)} strokeWidth={22}
              strokeDasharray={`${(frac * circ).toFixed(1)} ${circ.toFixed(1)}`}
              strokeDashoffset={(-offset * circ).toFixed(1)} transform={`rotate(-90 ${cx} ${cy})`} />
          );
          offset += frac;
          return seg;
        })}
        <text x={cx} y={cy - 3} textAnchor="middle" fontSize={30} fontFamily="var(--font-mono)" fontWeight="bold" fill="var(--text)">{total}</text>
        <text x={cx} y={cy + 18} textAnchor="middle" fontSize={12} fill="var(--text-faint)">{centerLabel}</text>
      </svg>
      <div style={{ minWidth: 160, flex: 1 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, margin: "8px 0" }}>
            <span style={{ width: 11, height: 11, borderRadius: 3, background: toneColor(d.tone) }} />
            <span style={{ color: "var(--text-soft)" }}>{d.label}</span>
            <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontWeight: "bold" }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
