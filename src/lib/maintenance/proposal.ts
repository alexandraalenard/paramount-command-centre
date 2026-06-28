// ===========================================================================
// PROPOSAL BUILDER + PDF
// Builds a maintenance contract proposal from form input and downloads it as a
// finished PDF in one click — no preview screen (as specified).
// ===========================================================================

import type { AssetType, Frequency } from "@/lib/data/maintenance";
import {
  priceLine, recommendedFrequency, DEFAULTS, PRICES_CONFIRMED, type PricedLine,
} from "@/lib/maintenance/pricing";
import { money2, dateAU } from "@/lib/format";

export interface ProposalAssetInput {
  type: AssetType;
  quantity: number;
  brand?: string;
  model?: string;
  location?: string;
  frequency?: Frequency | "";
}

export interface ProposalInput {
  customerName: string;
  abn: string;
  billingAddress: string;
  siteAddress: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  contractLengthMonths: number;
  paymentTermsDays: number;
  assets: ProposalAssetInput[];
}

export interface BuiltProposal {
  ref: string;
  date: Date;
  startDate: Date;
  renewalDate: Date;
  lines: PricedLine[];
  subtotal: number;
  gst: number;
  total: number;
  visitsPerYearTotal: number;
}

export function buildProposal(input: ProposalInput): BuiltProposal {
  const lines = input.assets
    .filter((a) => a.quantity > 0)
    .map((a) => priceLine(a.type, a.quantity, a.frequency ? a.frequency : recommendedFrequency(a.type)));

  const subtotal = lines.reduce((s, l) => s + l.annual, 0);
  const gst = subtotal * DEFAULTS.gstRate;
  const total = subtotal + gst;
  const visitsPerYearTotal = lines.reduce((s, l) => s + l.visitsPerYear * l.quantity, 0);

  const date = new Date();
  const startDate = new Date(date);
  const renewalDate = new Date(date);
  renewalDate.setMonth(renewalDate.getMonth() + (input.contractLengthMonths || DEFAULTS.contractLengthMonths));

  const ref = `MP-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}-${Math.floor(100 + Math.random() * 900)}`;

  return { ref, date, startDate, renewalDate, lines, subtotal, gst, total, visitsPerYearTotal };
}

// Generates and immediately downloads the PDF. Returns the proposal data.
export async function generateProposalPdf(input: ProposalInput): Promise<BuiltProposal> {
  const built = buildProposal(input);

  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const M = 48;
  const navy = [14, 42, 71] as [number, number, number];
  const orange = [232, 119, 34] as [number, number, number];
  let y = M;

  // ---- Header band ----
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageW, 92, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "normal");
  doc.setFontSize(26);
  doc.text("Paramount", M, 50);
  doc.setFontSize(10);
  doc.setTextColor(220, 226, 233);
  doc.text("AIRCONDITIONING", M, 66);
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("Maintenance Contract Proposal", pageW - M, 48, { align: "right" });
  doc.setFontSize(10);
  doc.setTextColor(220, 226, 233);
  doc.text(`Ref ${built.ref}`, pageW - M, 66, { align: "right" });
  doc.text(dateAU(built.date), pageW - M, 80, { align: "right" });
  y = 124;

  // ---- Price warning if placeholders still in use ----
  if (!PRICES_CONFIRMED) {
    doc.setFillColor(255, 244, 230);
    doc.rect(M, y - 14, pageW - M * 2, 26, "F");
    doc.setTextColor(...orange);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("DRAFT — placeholder pricing in use. Set real prices in pricing.ts before sending.", M + 10, y + 2);
    y += 28;
  }

  // ---- Customer + site ----
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Prepared for", M, y);
  doc.text("Site", pageW / 2, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  const left = [
    input.customerName,
    input.abn ? `ABN ${input.abn}` : "",
    input.billingAddress,
    input.contactName,
    input.contactEmail,
    input.phone,
  ].filter(Boolean);
  const right = [input.siteAddress].filter(Boolean);
  left.forEach((t, i) => doc.text(String(t), M, y + i * 14));
  right.forEach((t, i) => doc.text(String(t), pageW / 2, y + i * 14));
  y += Math.max(left.length, right.length) * 14 + 18;

  // ---- Contract terms ----
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...navy);
  doc.text("Contract terms", M, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  const terms = [
    `Contract length: ${input.contractLengthMonths || DEFAULTS.contractLengthMonths} months`,
    `Total scheduled visits per year: ${built.visitsPerYearTotal}`,
    `Response time: within ${DEFAULTS.responseTimeHours} hours`,
    `Payment terms: ${input.paymentTermsDays || DEFAULTS.paymentTermsDays} days from invoice`,
    `Commences: ${dateAU(built.startDate)}    Renewal: ${dateAU(built.renewalDate)}`,
    DEFAULTS.reportPolicy,
  ];
  terms.forEach((t, i) => doc.text(t, M, y + i * 14));
  y += terms.length * 14 + 10;

  // ---- Equipment schedule ----
  autoTable(doc, {
    startY: y,
    head: [["Asset type", "Qty", "Frequency", "Visits/yr", "Per service", "Annual (ex GST)"]],
    body: built.lines.map((l) => [
      l.type, String(l.quantity), l.frequency, String(l.visitsPerYear),
      money2(l.pricePerService), money2(l.annual),
    ]),
    theme: "grid",
    headStyles: { fillColor: navy, textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: 40 },
    margin: { left: M, right: M },
  });
  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 18;

  // ---- Totals ----
  const tx = pageW - M - 200;
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  doc.text("Subtotal (ex GST)", tx, y); doc.text(money2(built.subtotal), pageW - M, y, { align: "right" }); y += 15;
  doc.text("GST (10%)", tx, y); doc.text(money2(built.gst), pageW - M, y, { align: "right" }); y += 15;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...navy);
  doc.text("Total (inc GST) per year", tx, y); doc.text(money2(built.total), pageW - M, y, { align: "right" });
  y += 28;

  // ---- Scope + exclusions ----
  const block = (title: string, items: string[]) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...navy);
    doc.text(title, M, y); y += 14;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(40, 40, 40);
    items.forEach((it) => { doc.text(`•  ${it}`, M, y); y += 14; });
    y += 8;
  };
  if (y > 660) { doc.addPage(); y = M; }
  block("Scope of works (inclusions)", DEFAULTS.inclusions);
  block("Exclusions", DEFAULTS.exclusions);

  // ---- Signature page ----
  doc.addPage(); y = M + 10;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...navy);
  doc.text("Acceptance", M, y); y += 24;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(40, 40, 40);
  doc.text(`This proposal (Ref ${built.ref}) is offered by Paramount Airconditioning and is valid for 30 days.`, M, y); y += 30;

  const sigCol = (label: string, x: number) => {
    doc.setDrawColor(120); doc.line(x, y + 40, x + 200, y + 40);
    doc.setFontSize(9); doc.setTextColor(90);
    doc.text(label, x, y + 54);
  };
  doc.setFontSize(10); doc.setTextColor(40);
  doc.text("Signed for and on behalf of the Customer", M, y);
  doc.text("Signed for Paramount Airconditioning", pageW / 2 + 10, y);
  sigCol("Name / Signature / Date", M);
  sigCol("Name / Signature / Date", pageW / 2 + 10);

  doc.setFontSize(8); doc.setTextColor(140);
  doc.text("Paramount Airconditioning  ·  enquiries@paramountair.com.au", M, 800);

  const safeName = (input.customerName || "Customer").replace(/[^a-z0-9]+/gi, "-");
  doc.save(`Paramount-Maintenance-Proposal-${safeName}-${built.ref}.pdf`);

  return built;
}
