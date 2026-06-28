// Intensity grid: rows (e.g. technicians) x columns (e.g. months).
export default function Heatmap({ rows, cols, unit = "" }: {
  rows: { name: string; cells: number[] }[];
  cols: string[];
  unit?: string;
}) {
  const all = rows.flatMap((r) => r.cells);
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);
  const color = (v: number) => {
    const t = (v - min) / (max - min || 1);
    // sand -> steel -> navy ramp (brand neutrals)
    const a = 0.12 + t * 0.85;
    return `color-mix(in srgb, var(--steel) ${Math.round(a * 100)}%, transparent)`;
  };

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="heatmap">
        <thead>
          <tr>
            <th></th>
            {cols.map((c) => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="hm-name">{r.name}</td>
              {r.cells.map((v, i) => (
                <td key={i} className="hm-cell" style={{ background: color(v) }} title={`${r.name} · ${cols[i]}: ${unit}${v}`}>
                  {unit}{v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
