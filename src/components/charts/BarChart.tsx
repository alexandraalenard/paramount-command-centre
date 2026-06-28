export interface Benchmark { label: string; value: number; color: string }

export default function BarChart({ data, benchmarks = [], unit = "", highlightIndex, color = "var(--steel)", onBar }: {
  data: { label: string; value: number }[];
  benchmarks?: Benchmark[];
  unit?: string;
  highlightIndex?: number;
  color?: string;
  onBar?: (index: number) => void;
}) {
  const w = 760, h = 320;
  const pad = { l: 56, r: 18, t: 26, b: 64 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const allVals = [...data.map((d) => d.value), ...benchmarks.map((b) => b.value)];
  const max = Math.max(...allVals) * 1.18 || 1;
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const bw = iw / data.length;
  const barW = Math.min(64, bw * 0.6);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Comparison bar chart">
      {[0, 0.5, 1].map((f) => {
        const yy = pad.t + ih - f * ih;
        return (
          <g key={f}>
            <line x1={pad.l} y1={yy} x2={w - pad.r} y2={yy} stroke="var(--line)" strokeWidth={1} />
            <text x={pad.l - 10} y={yy + 4} textAnchor="end" fontSize={13} fill="var(--text-faint)">
              {unit}{Math.round(f * max).toLocaleString()}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const cx = pad.l + bw * i + bw / 2;
        const barH = (d.value / max) * ih;
        const isHi = i === highlightIndex;
        return (
          <g key={i} style={{ cursor: onBar ? "pointer" : "default" }} onClick={onBar ? () => onBar(i) : undefined}>
            {onBar && <rect x={cx - bw / 2} y={pad.t} width={bw} height={ih} fill="transparent" />}
            <rect x={cx - barW / 2} y={pad.t + ih - barH} width={barW} height={barH} rx={6}
              fill={isHi ? "var(--orange)" : color} />
            <text x={cx} y={pad.t + ih - barH - 8} textAnchor="middle" fontSize={13} fontWeight="bold"
              fontFamily="var(--font-mono)" fill="var(--text)">
              {unit}{d.value.toLocaleString()}
            </text>
            <text x={cx} y={h - 40} textAnchor="middle" fontSize={13} fill="var(--text-soft)"
              transform={data.length > 6 ? `rotate(35 ${cx} ${h - 40})` : undefined}
              style={{ fontWeight: isHi ? "bold" : "normal" }}>
              {d.label}
            </text>
          </g>
        );
      })}

      {benchmarks.map((b, i) => {
        const yy = y(b.value);
        return (
          <g key={i}>
            <line x1={pad.l} y1={yy} x2={w - pad.r} y2={yy} stroke={b.color} strokeWidth={2} strokeDasharray="7 5" />
            <rect x={w - pad.r - 150} y={yy - 19} width={150} height={17} rx={4} fill={b.color} opacity={0.92} />
            <text x={w - pad.r - 75} y={yy - 6} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#fff">
              {b.label}: {unit}{b.value.toLocaleString()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
