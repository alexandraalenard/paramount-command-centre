import { publicHolidays } from "@/lib/data/leave";
import { dateAU } from "@/lib/format";

export default function LeaveSettings() {
  const year = new Date().getFullYear();
  const holidays = publicHolidays(year);

  return (
    <div className="grid">
      <div className="row cols-2">
        <div className="card">
          <div className="section-title">Default entitlements</div>
          <table className="data">
            <thead><tr><th>Leave type</th><th>Per year</th></tr></thead>
            <tbody>
              <tr><td>Annual leave</td><td className="num">20 days</td></tr>
              <tr><td>Sick / carer&apos;s leave</td><td className="num">10 days</td></tr>
              <tr><td>Long service leave</td><td className="num">8.667 weeks @ 7 yrs</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>
            These are standard full-time figures. Per-employee overrides will be configurable once leave is stored in Supabase.
          </p>
        </div>

        <div className="card">
          <div className="section-title">Public holidays {year} (VIC, indicative)</div>
          <table className="data">
            <thead><tr><th>Holiday</th><th>Date</th></tr></thead>
            <tbody>{holidays.map((h) => <tr key={h.date}><td>{h.name}</td><td>{dateAU(h.date)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="section-title">Coming with the live version</div>
        <ul className="muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>Email the manager automatically when leave is requested</li>
          <li>Approval workflow (approve / decline with comments)</li>
          <li>Calendar updates automatically on approval</li>
          <li>All leave stored in Supabase</li>
          <li>Payroll sync</li>
        </ul>
      </div>
    </div>
  );
}
