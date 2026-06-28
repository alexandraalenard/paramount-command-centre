"use client";

import { usePathname } from "next/navigation";
import type { AppDef } from "@/lib/apps";
import ThemeToggle from "./ThemeToggle";

export default function Topbar({ app, onMenu }: { app: AppDef; onMenu: () => void }) {
  const pathname = usePathname();

  // Find the current page label from the app's nav (longest matching href).
  let title = app.name;
  let best = -1;
  for (const item of app.nav) {
    if ((item.href === app.home ? pathname === item.href : pathname.startsWith(item.href)) && item.href.length > best) {
      best = item.href.length;
      title = item.label;
    }
  }

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      <div>
        <div className="page-title">{title}</div>
        <div className="page-sub">{app.name} · sample data</div>
      </div>

      <div className="searchbox">
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ color: "var(--text-faint)" }}>
          <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
        </svg>
        <input placeholder="Search…" aria-label="Search" />
      </div>

      <ThemeToggle />
      <div className="avatar" title="Signed in">AB</div>
    </header>
  );
}
