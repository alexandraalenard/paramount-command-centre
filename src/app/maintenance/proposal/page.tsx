"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { customers, type AssetType, type Frequency } from "@/lib/data/maintenance";
import { buildProposal, generateProposalPdf, type ProposalAssetInput, type ProposalInput } from "@/lib/maintenance/proposal";
import { PRICES_CONFIRMED, DEFAULTS } from "@/lib/maintenance/pricing";
import { money2 } from "@/lib/format";

const ASSET_TYPES: AssetType[] = ["Split System", "Package Unit", "Chiller", "AHU", "VRF"];
const FREQS: Frequency[] = ["Monthly", "Quarterly", "Six-monthly", "Annual"];

const blankAsset = (): ProposalAssetInput => ({ type: "Split System", quantity: 1, brand: "", model: "", location: "", frequency: "" });

export default function ProposalGenerator() {
  const toast = useToast();
  const custList = customers();

  const [form, setForm] = useState({
    customerName: "", abn: "", billingAddress: "", siteAddress: "",
    contactName: "", contactEmail: "", phone: "",
    contractLengthMonths: DEFAULTS.contractLengthMonths,
    paymentTermsDays: DEFAULTS.paymentTermsDays,
  });
  const [assets, setAssets] = useState<ProposalAssetInput[]>([blankAsset()]);
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) { setForm((f) => ({ ...f, [k]: v })); }
  function updateAsset(i: number, patch: Partial<ProposalAssetInput>) {
    setAssets((a) => a.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }
  function addAsset() { setAssets((a) => [...a, blankAsset()]); }
  function removeAsset(i: number) { setAssets((a) => a.filter((_, idx) => idx !== i)); }

  // "Import asset list" — load an existing customer's details + register.
  function loadCustomer(id: string) {
    const c = custList.find((x) => x.id === id);
    if (!c) return;
    setForm((f) => ({
      ...f, customerName: c.name, abn: c.abn, billingAddress: c.billingAddress,
      siteAddress: c.siteAddress, contactName: c.contactName, contactEmail: c.contactEmail, phone: c.phone,
    }));
    setAssets(c.assets.map((a) => ({ type: a.type, quantity: a.quantity, brand: a.brand, model: a.model, location: a.location, frequency: a.frequency })));
    toast(`Loaded ${c.name} and ${c.assets.length} asset lines`);
  }

  const input: ProposalInput = { ...form, assets };
  const preview = useMemo(() => buildProposal(input), [form, assets]);

  async function onGenerate() {
    if (!form.customerName.trim()) { toast("Enter a customer name first"); return; }
    if (assets.filter((a) => a.quantity > 0).length === 0) { toast("Add at least one asset"); return; }
    setBusy(true);
    try {
      const built = await generateProposalPdf(input);
      toast(`Proposal ${built.ref} downloaded`);
    } catch (e) {
      toast("Could not generate the PDF — see console");
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid">
      {!PRICES_CONFIRMED && (
        <div className="card" style={{ borderColor: "var(--orange)", background: "color-mix(in srgb, var(--orange) 8%, transparent)" }}>
          <strong style={{ color: "var(--orange)" }}>Pricing not set yet.</strong>{" "}
          <span className="muted">Per-service prices are still $0 placeholders. Open <code>src/lib/maintenance/pricing.ts</code>, enter your real prices and set <code>PRICES_CONFIRMED = true</code>. The PDF will generate now but every line will show $0 and a draft warning.</span>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <div className="card-title">Import from existing customer</div>
          <div className="card-note">Optional — prefills details and asset list</div>
        </div>
        <select className="select" defaultValue="" onChange={(e) => e.target.value && loadCustomer(e.target.value)} style={{ minWidth: 280 }}>
          <option value="">Start blank…</option>
          {custList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="section-title">Customer details</div>
        <div className="form-grid">
          <Field label="Customer name" req><input value={form.customerName} onChange={(e) => set("customerName", e.target.value)} /></Field>
          <Field label="ABN"><input value={form.abn} onChange={(e) => set("abn", e.target.value)} placeholder="00 000 000 000" /></Field>
          <Field label="Billing address" full><input value={form.billingAddress} onChange={(e) => set("billingAddress", e.target.value)} /></Field>
          <Field label="Site address" full><input value={form.siteAddress} onChange={(e) => set("siteAddress", e.target.value)} /></Field>
          <Field label="Contact name"><input value={form.contactName} onChange={(e) => set("contactName", e.target.value)} /></Field>
          <Field label="Contact email"><input value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} /></Field>
          <Field label="Phone"><input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="section-title" style={{ margin: 0 }}>Asset list</div>
          <button className="btn ghost sm" onClick={addAsset}>+ Add asset</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr><th>Asset type</th><th>Qty</th><th>Brand / model</th><th>Location</th><th>Service frequency</th><th></th></tr>
            </thead>
            <tbody>
              {assets.map((a, i) => (
                <tr key={i}>
                  <td>
                    <select className="select" value={a.type} onChange={(e) => updateAsset(i, { type: e.target.value as AssetType })}>
                      {ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </td>
                  <td style={{ width: 80 }}>
                    <input className="input" type="number" min={1} value={a.quantity} onChange={(e) => updateAsset(i, { quantity: Number(e.target.value) })} />
                  </td>
                  <td>
                    <input className="input" placeholder="Brand / model (optional)" value={a.brand}
                      onChange={(e) => updateAsset(i, { brand: e.target.value })} />
                  </td>
                  <td>
                    <input className="input" placeholder="Location (optional)" value={a.location}
                      onChange={(e) => updateAsset(i, { location: e.target.value })} />
                  </td>
                  <td>
                    <select className="select" value={a.frequency} onChange={(e) => updateAsset(i, { frequency: e.target.value as Frequency | "" })}>
                      <option value="">Recommended</option>
                      {FREQS.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </td>
                  <td><button className="btn ghost sm" onClick={() => removeAsset(i)} disabled={assets.length === 1}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row cols-2">
        <div className="card">
          <div className="section-title">Contract terms</div>
          <div className="form-grid">
            <Field label="Contract length (months)"><input type="number" min={1} value={form.contractLengthMonths} onChange={(e) => set("contractLengthMonths", Number(e.target.value))} /></Field>
            <Field label="Payment terms (days)"><input type="number" min={0} value={form.paymentTermsDays} onChange={(e) => set("paymentTermsDays", Number(e.target.value))} /></Field>
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>
            Default exclusions: {DEFAULTS.exclusions.join(", ")}. {DEFAULTS.reportPolicy}
          </div>
        </div>

        <div className="card">
          <div className="section-title">Estimated annual price</div>
          <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
            <Line label="Total scheduled visits / year" value={String(preview.visitsPerYearTotal)} />
            <Line label="Subtotal (ex GST)" value={money2(preview.subtotal)} />
            <Line label="GST (10%)" value={money2(preview.gst)} />
            <Line label="Total (inc GST)" value={money2(preview.total)} bold />
          </div>
          <button className="btn primary" style={{ marginTop: 18, width: "100%" }} onClick={onGenerate} disabled={busy}>
            {busy ? "Generating…" : "Generate Proposal (downloads PDF)"}
          </button>
          <div className="muted" style={{ fontSize: 11.5, marginTop: 8, textAlign: "center" }}>
            The finished contract PDF downloads immediately — no preview screen.
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, req, full, children }: { label: string; req?: boolean; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`field ${full ? "full" : ""}`}>
      <label>{label}{req && <span className="req"> *</span>}</label>
      {children}
    </div>
  );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "7px 0" }}>
      <span className="muted">{label}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontWeight: bold ? "bold" : "normal", color: bold ? "var(--navy)" : "var(--text)" }}>{value}</span>
    </div>
  );
}
