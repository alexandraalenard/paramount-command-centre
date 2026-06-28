"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { employees, type LeaveType } from "@/lib/data/leave";

const TYPES: LeaveType[] = ["Annual", "Sick", "Carer", "Long Service"];

function weekdaysBetween(a: string, b: string): number {
  if (!a || !b) return 0;
  const start = new Date(a), end = new Date(b);
  if (end < start) return 0;
  let n = 0; const d = new Date(start);
  while (d <= end) { const wd = d.getDay(); if (wd !== 0 && wd !== 6) n++; d.setDate(d.getDate() + 1); }
  return n;
}

export default function ApplyLeavePage() {
  const toast = useToast();
  const emps = employees();
  const [form, setForm] = useState({
    empId: emps[0].id, type: "Annual" as LeaveType, start: "", end: "", halfDay: false, notes: "", fileName: "",
  });
  const [submitted, setSubmitted] = useState<null | { ref: string; days: number }>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) { setForm((f) => ({ ...f, [k]: v })); }

  const days = form.halfDay ? 0.5 : weekdaysBetween(form.start, form.end);

  function submit() {
    if (!form.start || !form.end) { toast("Pick a start and end date"); return; }
    if (days <= 0) { toast("End date must be on or after the start date"); return; }
    const ref = `LR-${Date.now().toString().slice(-6)}`;
    setSubmitted({ ref, days });
    toast(`Leave request ${ref} submitted`);
  }

  if (submitted) {
    const emp = emps.find((e) => e.id === form.empId)!;
    return (
      <div className="grid">
        <div className="card" style={{ borderColor: "var(--signal-good)" }}>
          <div className="section-title" style={{ color: "var(--signal-good)" }}>Request submitted</div>
          <p className="muted" style={{ lineHeight: 1.6 }}>
            Reference <strong>{submitted.ref}</strong> for {emp.name}: {form.type} leave, {submitted.days} day(s)
            from {form.start} to {form.end}.
          </p>
          <p className="muted" style={{ fontSize: 13 }}>
            In the live version this will email the manager for approval, update the team calendar automatically
            and store the request in Supabase. For now it is recorded in this session only.
          </p>
          <button className="btn primary" onClick={() => setSubmitted(null)}>Submit another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid">
      <div className="card" style={{ maxWidth: 720 }}>
        <div className="section-title">Apply for leave</div>
        <div className="form-grid">
          <div className="field">
            <label>Employee</label>
            <select value={form.empId} onChange={(e) => set("empId", e.target.value)}>
              {emps.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Request type <span className="req">*</span></label>
            <select value={form.type} onChange={(e) => set("type", e.target.value as LeaveType)}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Start date <span className="req">*</span></label>
            <input type="date" value={form.start} onChange={(e) => set("start", e.target.value)} />
          </div>
          <div className="field">
            <label>End date <span className="req">*</span></label>
            <input type="date" value={form.end} onChange={(e) => set("end", e.target.value)} />
          </div>
          <div className="field">
            <label>Half day?</label>
            <select value={form.halfDay ? "yes" : "no"} onChange={(e) => set("halfDay", e.target.value === "yes")}>
              <option value="no">No — full day(s)</option>
              <option value="yes">Yes — half day</option>
            </select>
          </div>
          <div className="field">
            <label>Attach document</label>
            <input type="file" onChange={(e) => set("fileName", e.target.files?.[0]?.name ?? "")} />
          </div>
          <div className="field full">
            <label>Notes</label>
            <textarea rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Optional context for your manager" />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, flexWrap: "wrap", gap: 12 }}>
          <span className="muted">Working days requested: <strong style={{ fontFamily: "var(--font-mono)" }}>{days}</strong></span>
          <button className="btn primary" onClick={submit}>Submit request</button>
        </div>
      </div>
    </div>
  );
}
