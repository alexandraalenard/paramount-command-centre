"use client";

import { useState, type ReactNode } from "react";
import type { AppDef } from "@/lib/apps";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell({ app, children }: { app: AppDef; children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app">
      <Sidebar app={app} open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      <div className="main">
        <Topbar app={app} onMenu={() => setSidebarOpen(true)} />
        <main className="content fade-in">{children}</main>
      </div>
    </div>
  );
}
