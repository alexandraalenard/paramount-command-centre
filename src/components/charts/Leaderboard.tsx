export interface LeaderRow { name: string; value: number; sub?: string }

export default function Leaderboard({ rows, unit = "", highlightName, onRow, fmt }: {
  rows: LeaderRow[];
  unit?: string;
  highlightName?: string;
  onRow?: (name: string) => void;
  fmt?: (v: number) => string;
}) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const max = sorted[0]?.value || 1;
  const medal = ["#E8B923", "#9AA3AD", "#C77B3B"];

  return (
    <div>
      {sorted.map((r, i) => {
        const hi = r.name === highlightName;
        return (
          <div key={r.name}
            className={`leader-row ${onRow ? "clickable" : ""} ${hi ? "hi" : ""}`}
            onClick={onRow ? () => onRow(r.name) : undefined}
            role={onRow ? "button" : undefined} tabIndex={onRow ? 0 : undefined}
            onKeyDown={onRow ? (e) => { if (e.key === "Enter") onRow(r.name); } : undefined}>
            <span className="leader-rank" style={{ color: i < 3 ? medal[i] : "var(--text-faint)" }}>
              {i + 1}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: "bold" }}>
                  {fmt ? fmt(r.value) : unit + r.value.toLocaleString()}
                </span>
              </div>
              <div className="leader-track">
                <div className="leader-fill" style={{ width: `${(r.value / max) * 100}%`, background: hi ? "var(--orange)" : "var(--steel)" }} />
              </div>
              {r.sub && <div style={{ fontSize: 11.5, color: "var(--text-faint)", marginTop: 3 }}>{r.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
