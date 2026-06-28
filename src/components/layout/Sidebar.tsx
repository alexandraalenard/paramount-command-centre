"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppDef } from "@/lib/apps";
import Icon from "@/components/ui/Icon";

export default function Sidebar({ app, open, onNavigate }: {
  app: AppDef; open: boolean; onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <Link href="/" className="brand" onClick={onNavigate}>
        {/*
          LOGO PLACEHOLDER — TEMPORARY. The Paramount guidelines say to always
          use the master artwork and never recreate it. Drop the real file into
          /public (e.g. paramount-logo.svg) and replace the wordmark below with:
              <img src="/paramount-logo.svg" alt="Paramount" height={26} />
        */}
        <div>
          <div className="brand-wordmark">Paramount</div>
          <div className="brand-sub">{app.tagline}</div>
        </div>
      </Link>

      <nav className="nav">
        <div className="nav-group">{app.name}</div>
        {app.nav.map((item) => {
          const active =
            item.href === app.home ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${active ? "active" : ""}`}
              onClick={onNavigate}
            >
              <Icon path={item.icon} size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Link href="/" className="nav-home" onClick={onNavigate}>
        <Icon path='<path d="M3 12l9-9 9 9M5 10v10h14V10"/>' size={16} />
        <span>All dashboards</span>
      </Link>
    </aside>
  );
}
