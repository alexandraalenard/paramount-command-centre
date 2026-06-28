// ===========================================================================
// SYNCHUB -> SUPABASE SYNC
// ---------------------------------------------------------------------------
// Pulls data from the SyncHub API and upserts it into Supabase.
// Run with:  npm run sync
//
// HONEST NOTE FOR ALEX:
// I do not have your SyncHub account's exact endpoint paths or field names, so
// I cannot finalise the mapping blind. Everything that needs YOUR input is
// marked with  >>> TODO <<<  below. The script is fully working otherwise:
// it reads env vars, calls an endpoint, and upserts rows keyed on synchub_id
// so re-running it never creates duplicates. Once you paste in one real
// SyncHub response, we finish the field mapping together in a few minutes.
//
// This script uses the SUPABASE SERVICE ROLE KEY, which bypasses Row Level
// Security. It must ONLY ever run on your machine / a server — never in the
// browser. That key is read from .env.local and is never sent to the client.
// ===========================================================================

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

// --- Load .env.local manually (no extra dependency needed) -----------------
function loadEnv() {
  try {
    const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // .env.local not found — fall back to real environment variables.
  }
}
loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SYNCHUB_BASE = process.env.SYNCHUB_API_BASE;
const SYNCHUB_KEY = process.env.SYNCHUB_API_KEY;

function requireEnv() {
  const missing = [];
  if (!SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!SERVICE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!SYNCHUB_BASE) missing.push("SYNCHUB_API_BASE");
  if (!SYNCHUB_KEY) missing.push("SYNCHUB_API_KEY");
  if (missing.length) {
    console.error("\n  Cannot run the sync — these are missing from .env.local:\n");
    for (const k of missing) console.error("   - " + k);
    console.error("\n  Add them and run  npm run sync  again.\n");
    process.exit(1);
  }
}

requireEnv();

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

// --- Generic SyncHub fetch helper ------------------------------------------
// >>> TODO <<< Confirm how SyncHub expects the API key. The two common forms:
//   1. Authorization: Bearer <key>     (used below)
//   2. ?api_key=<key> on the URL
async function syncHubGet(path) {
  const url = `${SYNCHUB_BASE.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${SYNCHUB_KEY}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`SyncHub ${path} responded ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// --- Upsert helper ----------------------------------------------------------
async function upsert(table, rows, conflictKey = "synchub_id") {
  if (!rows.length) {
    console.log(`   ${table}: nothing to sync`);
    return;
  }
  const { error } = await supabase.from(table).upsert(rows, { onConflict: conflictKey });
  if (error) throw new Error(`Upsert into ${table} failed: ${error.message}`);
  console.log(`   ${table}: synced ${rows.length} rows`);
}

// ===========================================================================
// SYNC FUNCTIONS — one per table. The mapping objects are where YOUR SyncHub
// field names go. Left names are OUR columns; right side is the SyncHub field.
// ===========================================================================

async function syncCustomers() {
  // >>> TODO <<< Replace "customers" with SyncHub's real endpoint path.
  const data = await syncHubGet("customers");
  const rows = (data.items ?? data ?? []).map((c) => ({
    // OUR COLUMN     :  c.<SYNCHUB FIELD>   >>> TODO confirm field names <<<
    synchub_id:        String(c.id),
    name:              c.name,
    type:              c.type ?? "Commercial",
    contracts:         c.active_contracts ?? 0,
    open_jobs:         c.open_jobs ?? 0,
    lifetime_value:    c.lifetime_value ?? 0,
    updated_at:        new Date().toISOString(),
  }));
  await upsert("customers", rows);
}

async function syncTechnicians() {
  const data = await syncHubGet("staff"); // >>> TODO <<< endpoint
  const rows = (data.items ?? data ?? []).map((t) => ({
    synchub_id:   String(t.id),
    name:         t.name,
    region:       t.region ?? null,
    jobs_today:   t.jobs_today ?? 0,
    utilisation:  t.utilisation ?? 0,
    status:       t.status ?? "Available",
    updated_at:   new Date().toISOString(),
  }));
  await upsert("technicians", rows);
}

async function syncJobs() {
  const data = await syncHubGet("jobs"); // >>> TODO <<< endpoint
  const rows = (data.items ?? data ?? []).map((j) => ({
    synchub_id:   String(j.id),
    ref:          j.reference ?? j.number ?? String(j.id),
    customer:     j.customer_name ?? "",
    type:         j.type ?? "Service",
    technician:   j.technician_name ?? "Unassigned",
    status:       j.status ?? "Scheduled",
    when_label:   j.scheduled_label ?? "",
    scheduled_at: j.scheduled_at ?? null,
    updated_at:   new Date().toISOString(),
  }));
  await upsert("jobs", rows, "ref");
}

async function syncQuotes() {
  const data = await syncHubGet("quotes"); // >>> TODO <<< endpoint
  const rows = (data.items ?? data ?? []).map((q) => ({
    synchub_id:  String(q.id),
    ref:         q.reference ?? q.number ?? String(q.id),
    customer:    q.customer_name ?? "",
    value:       q.total ?? 0,
    status:      q.status ?? "Awaiting",
    age:         q.age_label ?? "",
    owner:       q.owner_name ?? "",
    updated_at:  new Date().toISOString(),
  }));
  await upsert("quotes", rows, "ref");
}

// ===========================================================================
// RUN
// ===========================================================================
async function main() {
  console.log("\n  Paramount sync — SyncHub -> Supabase\n");
  const steps = [
    ["customers", syncCustomers],
    ["technicians", syncTechnicians],
    ["jobs", syncJobs],
    ["quotes", syncQuotes],
  ];

  let failures = 0;
  for (const [name, fn] of steps) {
    try {
      await fn();
    } catch (err) {
      failures++;
      console.error(`   ${name}: FAILED — ${err.message}`);
    }
  }

  console.log(
    failures === 0
      ? "\n  Done. All steps synced.\n"
      : `\n  Finished with ${failures} failed step(s). See messages above.\n`
  );
  process.exit(failures === 0 ? 0 : 1);
}

main();
