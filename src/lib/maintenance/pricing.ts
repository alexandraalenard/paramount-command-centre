// ===========================================================================
// PARAMOUNT MAINTENANCE PRICING RULES   ◄◄◄  EDIT THIS FILE
// ---------------------------------------------------------------------------
// This is the ONLY place pricing lives. The proposal generator reads these
// numbers to build a contract. Replace the placeholder $0 values with your
// real per-service prices and set PRICES_CONFIRMED to true.
//
// I have NOT invented prices. Until you set them, every proposal will show
// $0 and a visible warning so nothing wrong can go out the door.
// ===========================================================================

import type { AssetType, Frequency } from "@/lib/data/maintenance";

// >>> CHANGE ME: price charged per asset, per single service visit (ex GST) <<<
export const PRICE_PER_SERVICE: Record<AssetType, number> = {
  "Split System": 0,   // e.g. 120
  "Package Unit": 0,   // e.g. 180
  "Chiller": 0,        // e.g. 650
  "AHU": 0,            // e.g. 220
  "VRF": 0,            // e.g. 260
};

// Flip to true once the prices above are real. Controls the on-screen warning.
export const PRICES_CONFIRMED = false;

// Visits per year for each service frequency (Paramount rule).
export const VISITS_PER_YEAR: Record<Frequency, number> = {
  Monthly: 12,
  Quarterly: 4,
  "Six-monthly": 2,
  Annual: 1,
};

// Other defaults (Paramount rules).
export const DEFAULTS = {
  paymentTermsDays: 14,
  contractLengthMonths: 12,
  exclusions: ["Breakdowns", "Parts and materials", "After-hours works"],
  inclusions: [
    "Routine preventative maintenance per manufacturer guidelines",
    "Filter cleaning and inspection",
    "Operational performance checks",
    "Service report after every visit",
  ],
  reportPolicy: "A written service report is issued after every visit.",
  gstRate: 0.1,
  responseTimeHours: 24,
};

// Recommended frequency when none is specified for an asset.
export function recommendedFrequency(type: AssetType): Frequency {
  if (type === "Chiller") return "Quarterly";
  if (type === "AHU" || type === "VRF") return "Quarterly";
  return "Six-monthly";
}

export interface PricedLine {
  type: AssetType;
  quantity: number;
  frequency: Frequency;
  visitsPerYear: number;
  pricePerService: number;
  annual: number; // quantity * visits * pricePerService
}

export function priceLine(type: AssetType, quantity: number, frequency: Frequency): PricedLine {
  const visitsPerYear = VISITS_PER_YEAR[frequency];
  const pricePerService = PRICE_PER_SERVICE[type] ?? 0;
  return {
    type, quantity, frequency, visitsPerYear, pricePerService,
    annual: quantity * visitsPerYear * pricePerService,
  };
}
