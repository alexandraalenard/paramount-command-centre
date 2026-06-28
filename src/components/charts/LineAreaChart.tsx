import type { Point } from "@/lib/data/types";

// Trend as an area + line chart. Pure SVG, scales to its container.
export default function LineAreaChart({ data, unit = "", color = "var(--navy)" }: {
  data: Point[]; unit?: string; color?: string;
}) {
  const w = 720, h = 260;
  const pad = { l: 52, r: 18, t: 16, b: 34 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const max = Math.max(...data.map((d) => d.value)) * 1.15 || 1;
  const x = (i: number) => pad.l + (i / Math.max(1, data.length - 1)) * iw;
  const y = (v: number) => pad.t + ih - (v / max) * ih;

  const pts = data.map((d, i) => [x(i), y(d.value)] as const);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = `${line} L ${x(data.length - 1).toFixed(1)} ${pad.t + ih} L ${pad.l} ${pad.t + ih} Z`;
  const step = Math.ceil(data.length / 8);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const yy = pad.t + ih - f * ih;
        return (
          <g key={f}>
            <line x1={pad.l} y1={yy} x2={w - pad.r} y2={yy} stroke="var(--line)" strokeWidth={1} />
            <text x={pad.l - 10} y={yy + 4} textAnchor="end" fontSize={12} fill="var(--text-faint)">
              {unit}{Math.round(f * max).toLocaleString()}
            </text>
          </g>
        );
      })}
      <path d={area} fill="url(#areaFill)" />
      <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      {pts.map((p, i) => (i === pts.length - 1 ? <circle key={i} cx={p[0]} cy={p[1]} r={4.5} fill="var(--orange)" /> : null))}
      {data.map((d, i) => (i % step === 0 ? (
        <text key={i} x={x(i)} y={h - 10} textAnchor="middle" fontSize={12} fill="var(--text-faint)">{d.label}</text>
      ) : null))}
    </svg>
  );
}
