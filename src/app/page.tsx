import Link from "next/link";
import { APPS } from "@/lib/apps";
import Icon from "@/components/ui/Icon";

export default function LandingHub() {
  return (
    <div className="hub">
      {/*
        LOGO PLACEHOLDER — the Paramount guidelines say always use the master
        artwork and never recreate it. Drop the real file into /public and swap
        the wordmark below for: <img src="/paramount-logo.svg" alt="Paramount" />
      */}
      <div style={{ textAlign: "center" }}>
        <div className="hub-logo">Paramount</div>
        <div className="hub-logo-sub">Airconditioning</div>
      </div>

      <p className="hub-tagline">
        Command Centre — choose a dashboard to get started. All figures shown are sample data
        until the live connections are switched on.
      </p>

      <div className="hub-grid">
        {APPS.map((app) => (
          <Link key={app.id} href={app.home} className="hub-card">
            <div className="hub-card-icon"><Icon path={app.icon} size={26} /></div>
            <div className="hub-card-tag">{app.tagline}</div>
            <h2>{app.name}</h2>
            <p>{app.blurb}</p>
            <span className="hub-go">
              Open <Icon path='<path d="M5 12h14M13 6l6 6-6 6"/>' size={16} />
            </span>
          </Link>
        ))}
      </div>

      <div className="hub-foot">Paramount Airconditioning · internal staff tools · sample environment</div>
    </div>
  );
}
