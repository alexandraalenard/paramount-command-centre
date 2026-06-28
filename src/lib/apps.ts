// ===========================================================================
// APP REGISTRY
// Three apps live behind the landing hub. Each has its own sidebar menu.
// ===========================================================================

export interface NavItem {
  href: string;
  label: string;
  icon: string; // inner SVG path
}

export interface AppDef {
  id: string;
  name: string;
  tagline: string;
  home: string;          // landing tile -> first page
  blurb: string;         // shown on the landing tile
  icon: string;          // big tile icon
  nav: NavItem[];
}

const I = {
  grid: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  users: '<circle cx="9" cy="7" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-5-6.7"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-1.7-1.7 2.6-2.6z"/>',
  user: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/>',
  dollar: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  cube: '<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  contract: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13l2 2 4-4"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 14l3-3 3 3 5-5"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H2a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 3.6 7"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.5.5 0 0 0-.5.8l3.9 4-2.2 2.2-1.8-.4-.9.9 3 1.8 1.8 3 .9-.9-.4-1.8 2.2-2.2 4 3.9a.5.5 0 0 0 .8-.5z"/>',
  health: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};

export const REPORTS_APP: AppDef = {
  id: "reports",
  name: "Reports & Analytics",
  tagline: "Executive insight",
  home: "/reports",
  blurb: "Executive KPIs, technician benchmarking, quote and contract performance — five years of history with weekly, monthly, seasonal and yearly views.",
  icon: I.chart,
  nav: [
    { href: "/reports", label: "Executive Overview", icon: I.grid },
    { href: "/reports/technicians", label: "Technician Performance", icon: I.users },
    { href: "/reports/quotes", label: "Quote Performance", icon: I.doc },
    { href: "/reports/maintenance", label: "Maintenance Performance", icon: I.wrench },
    { href: "/reports/customers", label: "Customer Performance", icon: I.user },
    { href: "/reports/financial", label: "Financial KPIs", icon: I.dollar },
    { href: "/reports/assets", label: "Asset Performance", icon: I.cube },
  ],
};

export const MAINTENANCE_APP: AppDef = {
  id: "maintenance",
  name: "Maintenance Contracts",
  tagline: "Contract management",
  home: "/maintenance",
  blurb: "A full contract platform: customers, asset registers, renewals and a proposal generator that builds and downloads a finished contract PDF in one click.",
  icon: I.contract,
  nav: [
    { href: "/maintenance", label: "Dashboard", icon: I.grid },
    { href: "/maintenance/contracts", label: "Contracts", icon: I.contract },
    { href: "/maintenance/customers", label: "Customers", icon: I.user },
    { href: "/maintenance/assets", label: "Assets", icon: I.cube },
    { href: "/maintenance/proposal", label: "Proposal Generator", icon: I.plus },
    { href: "/maintenance/renewals", label: "Upcoming Renewals", icon: I.refresh },
    { href: "/maintenance/analytics", label: "Analytics", icon: I.chart },
    { href: "/maintenance/settings", label: "Settings", icon: I.cog },
  ],
};

export const LEAVE_APP: AppDef = {
  id: "leave",
  name: "Annual Leave",
  tagline: "Staff portal",
  home: "/leave",
  blurb: "A complete leave portal: team calendar, annual and sick balances, accruals, an apply-for-leave form and five years of staff leave history.",
  icon: I.plane,
  nav: [
    { href: "/leave", label: "Dashboard", icon: I.grid },
    { href: "/leave/calendar", label: "Calendar", icon: I.cal },
    { href: "/leave/annual", label: "Annual Leave", icon: I.plane },
    { href: "/leave/sick", label: "Sick Leave", icon: I.health },
    { href: "/leave/apply", label: "Apply for Leave", icon: I.plus },
    { href: "/leave/team", label: "Team Calendar", icon: I.users },
    { href: "/leave/analytics", label: "Leave Analytics", icon: I.chart },
    { href: "/leave/settings", label: "Settings", icon: I.cog },
  ],
};

export const APPS: AppDef[] = [REPORTS_APP, MAINTENANCE_APP, LEAVE_APP];

export function appForPath(pathname: string): AppDef | null {
  if (pathname.startsWith("/reports")) return REPORTS_APP;
  if (pathname.startsWith("/maintenance")) return MAINTENANCE_APP;
  if (pathname.startsWith("/leave")) return LEAVE_APP;
  return null;
}
