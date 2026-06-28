import Icon from "@/components/ui/Icon";

export default function StatCard({ label, value, sub, delta, direction, icon, onClick }: {
  label: string;
  value: string;
  sub?: string;
  delta?: string;
  direction?: "up" | "down";
  icon?: string;
  onClick?: () => void;
}) {
  return (
    <div className={`card stat ${onClick ? "clickable" : ""}`} onClick={onClick}
      role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter") onClick(); } : undefined}>
      <div className="stat-label">
        {icon && <Icon path={icon} size={16} />}
        {label}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        {delta && <span className={`stat-delta ${direction ?? "up"}`}>{direction === "down" ? "▼" : "▲"} {delta}</span>}
        {sub && <span className="stat-sub">{sub}</span>}
      </div>
    </div>
  );
}
