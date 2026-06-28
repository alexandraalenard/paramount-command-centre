// ===========================================================================
// MAINTENANCE DOMAIN DATA  (seeded sample data)
// Customers, their asset registers, and existing maintenance contracts.
// SWAP-TO-LIVE: replace the generators with Supabase reads (schema fields are
// listed in supabase/schema.sql). Pages consume the typed exports below.
// ===========================================================================

import { mulberry32, hashSeed, randInt, pick, round } from "@/lib/rng";

export type AssetType = "Split System" | "Package Unit" | "Chiller" | "AHU" | "VRF";
export type CustomerType = "Commercial" | "Strata" | "Industrial" | "Data Centre";
export type Frequency = "Quarterly" | "Six-monthly" | "Monthly" | "Annual";
export type ContractStatus = "Active" | "Expiring" | "Expired";

export interface Asset {
  id: string;
  type: AssetType;
  quantity: number;
  brand: string;
  model: string;
  location: string;
  frequency: Frequency;
}

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  abn: string;
  billingAddress: string;
  siteAddress: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  assets: Asset[];
}

export interface Contract {
  ref: string;
  customer: string;
  customerId: string;
  type: CustomerType;
  value: number;          // annual ex GST (illustrative sample figure)
  frequency: Frequency;
  visitsPerYear: number;
  technician: string;
  startDate: string;
  expiryDate: string;
  renewalDate: string;
  status: ContractStatus;
}

const NAMES: { name: string; type: CustomerType; suburb: string }[] = [
  { name: "Hawthorn Offices Pty Ltd", type: "Commercial", suburb: "Hawthorn" },
  { name: "Camberwell Dental", type: "Commercial", suburb: "Camberwell" },
  { name: "Kew Medical Centre", type: "Commercial", suburb: "Kew" },
  { name: "Brighton Grammar School", type: "Commercial", suburb: "Brighton" },
  { name: "Box Hill Aged Care", type: "Commercial", suburb: "Box Hill" },
  { name: "Glen Waverley Plaza", type: "Commercial", suburb: "Glen Waverley" },
  { name: "Richmond Brewing Co", type: "Industrial", suburb: "Richmond" },
  { name: "Docklands Data Centre", type: "Data Centre", suburb: "Docklands" },
  { name: "South Yarra Apartments", type: "Strata", suburb: "South Yarra" },
  { name: "Carlton Hospitality Group", type: "Commercial", suburb: "Carlton" },
  { name: "Footscray Logistics", type: "Industrial", suburb: "Footscray" },
  { name: "Essendon Fields Office", type: "Commercial", suburb: "Essendon" },
  { name: "Prahran Retail Group", type: "Commercial", suburb: "Prahran" },
  { name: "Mulgrave Business Park", type: "Commercial", suburb: "Mulgrave" },
];

const BRANDS = ["Daikin", "Mitsubishi Electric", "Fujitsu", "Carrier", "Temperzone", "ActronAir"];
const ASSET_TYPES: AssetType[] = ["Split System", "Package Unit", "Chiller", "AHU", "VRF"];
const FREQ: Frequency[] = ["Quarterly", "Six-monthly", "Monthly", "Annual"];
const TECHS = ["Jordan Mills", "Priya Sharma", "Liam O'Brien", "Chen Wu", "Sofia Romano", "Dane Kelly"];

function abn(rng: () => number): string {
  let s = "";
  for (let i = 0; i < 11; i++) s += randInt(rng, 0, 9);
  return `${s.slice(0, 2)} ${s.slice(2, 5)} ${s.slice(5, 8)} ${s.slice(8)}`;
}

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z]+/g, "");
}

let CACHE: Customer[] | null = null;

export function customers(): Customer[] {
  if (CACHE) return CACHE;
  CACHE = NAMES.map((c, ci) => {
    const rng = mulberry32(hashSeed(c.name));
    const assetCount = randInt(rng, 2, 6);
    const assets: Asset[] = Array.from({ length: assetCount }, (_, ai) => {
      const type = pick(rng, ASSET_TYPES);
      return {
        id: `${slug(c.name).slice(0, 6)}-A${ai + 1}`,
        type,
        quantity: type === "Split System" ? randInt(rng, 1, 8) : randInt(rng, 1, 3),
        brand: pick(rng, BRANDS),
        model: `${pick(rng, ["RZ", "PUZ", "AOY", "30RB", "OPA", "SRR"])}${randInt(rng, 60, 600)}`,
        location: pick(rng, ["Rooftop", "Plantroom", "Level 1", "Level 2", "Ground floor", "Server room", "Tenancy A", "Carpark"]),
        frequency: pick(rng, FREQ),
      };
    });
    const first = c.name.split(" ")[0];
    return {
      id: slug(c.name),
      name: c.name,
      type: c.type,
      abn: abn(rng),
      billingAddress: `PO Box ${randInt(rng, 100, 999)}, ${c.suburb} VIC ${randInt(rng, 3000, 3199)}`,
      siteAddress: `${randInt(rng, 1, 480)} ${pick(rng, ["High", "Station", "Burwood", "Toorak", "Whitehorse", "Camberwell"])} Rd, ${c.suburb} VIC ${randInt(rng, 3000, 3199)}`,
      contactName: `${pick(rng, ["Sarah", "James", "Mei", "David", "Anna", "Raj", "Tom", "Lucy"])} ${pick(rng, ["Nguyen", "Smith", "Chen", "Patel", "Brown", "Lee", "Taylor"])}`,
      contactEmail: `facilities@${slug(first)}.com.au`,
      phone: `03 9${randInt(rng, 100, 999)} ${randInt(rng, 1000, 9999)}`,
      assets,
    };
  });
  return CACHE;
}

function daysFromNow(d: string): number {
  return Math.round((new Date(d).getTime() - Date.now()) / 86400000);
}

let CONTRACTS: Contract[] | null = null;

export function contracts(): Contract[] {
  if (CONTRACTS) return CONTRACTS;
  CONTRACTS = customers().map((c, i) => {
    const rng = mulberry32(hashSeed(c.name + "contract"));
    const frequency = pick(rng, ["Quarterly", "Six-monthly"] as Frequency[]);
    const visitsPerYear = frequency === "Quarterly" ? 4 : 2;
    const assetUnits = c.assets.reduce((s, a) => s + a.quantity, 0);
    const value = Math.round((assetUnits * randInt(rng, 280, 620) * visitsPerYear) / 50) * 50;
    // Expiry spread from ~14 months ago to ~12 months ahead.
    const today = new Date();
    const expiry = new Date(today);
    expiry.setMonth(expiry.getMonth() + randInt(rng, -14, 12));
    const start = new Date(expiry); start.setFullYear(start.getFullYear() - 1);
    const renewal = new Date(expiry); renewal.setDate(renewal.getDate() - 30);
    const dleft = Math.round((expiry.getTime() - today.getTime()) / 86400000);
    const status: ContractStatus = dleft < 0 ? "Expired" : dleft <= 90 ? "Expiring" : "Active";
    return {
      ref: `MC-${200 + i}`,
      customer: c.name,
      customerId: c.id,
      type: c.type,
      value,
      frequency,
      visitsPerYear,
      technician: pick(rng, TECHS),
      startDate: start.toISOString().slice(0, 10),
      expiryDate: expiry.toISOString().slice(0, 10),
      renewalDate: renewal.toISOString().slice(0, 10),
      status,
    };
  });
  return CONTRACTS;
}

export function renewals(withinDays: number): Contract[] {
  return contracts()
    .filter((c) => { const d = daysFromNow(c.expiryDate); return d >= 0 && d <= withinDays; })
    .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
}

export interface MaintDashStats {
  activeContracts: number;
  expiring30: number;
  expiring90: number;
  revenueUnderContract: number;
  avgContractValue: number;
  totalAssets: number;
}

export function dashboardStats(): MaintDashStats {
  const list = contracts();
  const active = list.filter((c) => c.status !== "Expired");
  const revenue = active.reduce((s, c) => s + c.value, 0);
  return {
    activeContracts: active.length,
    expiring30: renewals(30).length,
    expiring90: renewals(90).length,
    revenueUnderContract: revenue,
    avgContractValue: Math.round(active.length ? revenue / active.length : 0),
    totalAssets: customers().reduce((s, c) => s + c.assets.reduce((a, x) => a + x.quantity, 0), 0),
  };
}

export { daysFromNow };
