import { PRICE_PER_SERVICE, VISITS_PER_YEAR, DEFAULTS, PRICES_CONFIRMED } from "@/lib/maintenance/pricing";
import { money2 } from "@/lib/format";

export default function MaintenanceSettings() {
  return (
    <div className="grid">
      {!PRICES_CONFIRMED && (
        <div className="card" style={{ borderColor: "var(--orange)", background: "color-mix(in srgb, var(--orange) 8%, transparent)" }}>
          <strong style={{ color: "var(--orange)" }}>Prices are still placeholders.</strong>{" "}
          <span className="muted">
            These rules are read from <code>src/lib/maintenance/pricing.ts</code>. Edit that file to set your real
            numbers, then set <code>PRICES_CONFIRMED = true</code>. (Editing in the browser will be possible once
            settings are stored in Supabase.)
          </span>
        </div>
      )}

      <div className="row cols-2">
        <div className="card">
          <div className="section-title">Price per service (ex GST)</div>
          <table className="data">
            <thead><tr><th>Asset type</th><th>Per service</th></tr></thead>
            <tbody>
              {Object.entries(PRICE_PER_SERVICE).map(([type, price]) => (
                <tr key={type}><td>{type}</td><td className="num">{money2(price)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="section-title">Visits per year by frequency</div>
          <table className="data">
            <thead><tr><th>Frequency</th><th>Visits / year</th></tr></thead>
            <tbody>
              {Object.entries(VISITS_PER_YEAR).map(([freq, n]) => (
                <tr key={freq}><td>{freq}</td><td className="num">{n}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="section-title">Default contract rules</div>
        <div className="row cols-2" style={{ gap: 12 }}>
          <Row label="Payment terms" value={`${DEFAULTS.paymentTermsDays} days`} />
          <Row label="Contract length" value={`${DEFAULTS.contractLengthMonths} months`} />
          <Row label="Response time" value={`Within ${DEFAULTS.responseTimeHours} hours`} />
          <Row label="GST rate" value={`${DEFAULTS.gstRate * 100}%`} />
        </div>
        <div className="section-title" style={{ marginTop: 18 }}>Default inclusions</div>
        <ul className="muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
          {DEFAULTS.inclusions.map((i) => <li key={i}>{i}</li>)}
        </ul>
        <div className="section-title" style={{ marginTop: 18 }}>Default exclusions</div>
        <ul className="muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
          {DEFAULTS.exclusions.map((i) => <li key={i}>{i}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
      <span className="muted">{label}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontWeight: "bold" }}>{value}</span>
    </div>
  );
}
