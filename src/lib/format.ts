// ===========================================================================
// FORMAT HELPERS
// ===========================================================================

import type { Tone } from "@/lib/data/types";

export const money = (n: number): string =>
  "$" + Math.round(n).toLocaleString("en-AU");

export const money2 = (n: number): string =>
  "$" + n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const pct = (n: number, dp = 0): string => n.toFixed(dp) + "%";

export const gstOf = (exGst: number): number => exGst * 0.1;
export const incGst = (exGst: number): number => exGst * 1.1;

export function dateAU(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" });
}

export function toneColor(tone: Tone): string {
  switch (tone) {
    case "good": return "var(--signal-good)";
    case "warn": return "var(--orange)";
    case "bad": return "var(--signal-bad)";
    case "primary": return "var(--steel)";
    default: return "var(--steel)";
  }
}

export function badgeClass(status: string): "good" | "warn" | "bad" {
  const s = status.toLowerCase();
  if (/(overdue|declined|breach|fault|expired|critical|rejected)/.test(s)) return "bad";
  if (/(await|progress|hold|travel|scheduled|draft|due|pending|expiring|renewal)/.test(s)) return "warn";
  return "good";
}

// Rank helper -> "1st", "2nd", "3rd", "4th"...
export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
