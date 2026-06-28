# Paramount Command Centre

Internal staff tools for Paramount Airconditioning. One landing page that opens
three full applications:

1. **Reports & Analytics** — executive KPIs, technician benchmarking, quote /
   maintenance / customer / financial / asset performance. Weekly, monthly,
   seasonal and yearly views with drill-downs.
2. **Maintenance Contracts** — customers, asset registers, contracts, renewals,
   analytics, pricing settings, and a **proposal generator** that builds and
   downloads a finished contract PDF in one click.
3. **Annual Leave** — team calendar, annual / sick balances, accruals, an
   apply-for-leave form, analytics and settings.

Everything currently runs on **sample data** so you can see and test the whole
thing before any live connections are switched on.

---

## Run it (plain English)

You only need to do this once to get going:

1. Open a Command Prompt (CMD) in this folder.
2. Install the building blocks (this also fetches the new PDF tool):

       npm install

   > Important: even if you installed before, run `npm install` **again** this
   > time. I added a PDF library for the contract generator and it needs to be
   > downloaded.

3. Start it up:

       npm run dev -- -p 3002

4. Open your browser at **http://localhost:3002**

You'll land on the chooser page. Pick any of the three apps.

To stop it, click in the Command Prompt window and press `Ctrl + C`.

---

## The two things only you can do

1. **Prices.** Open `src/lib/maintenance/pricing.ts`. Every per-service price is
   `0` right now (a placeholder — I never guess your numbers). Put your real
   prices in, then set `PRICES_CONFIRMED = true`. Until you do, proposals
   generate but show `$0` and a draft warning so nothing wrong goes out.
2. **Logo.** Drop the real Paramount logo file into the `public` folder and
   follow the swap note in `src/app/page.tsx` and
   `src/components/layout/Sidebar.tsx`. Right now there's a plain text
   "Paramount" wordmark standing in.

---

## Going live later (optional, when you're ready)

- **Supabase** (database): create a project, run `supabase/schema.sql`, then put
  your keys in `.env` (see `.env.example`). The data files under
  `src/lib/data/*` are written so the sample generators can be swapped for real
  database reads without touching the screens.
- **SyncHub / Simpro**: `scripts/synchub-sync.mjs` is the starting point; you'll
  need to add your API base URL, key and field mappings.

---

## Where things live

- `src/app/page.tsx` — the landing chooser (with the logo).
- `src/app/reports/*` — the Reports app.
- `src/app/maintenance/*` — the Maintenance Contracts app.
- `src/app/leave/*` — the Annual Leave app.
- `src/lib/data/*` — all the sample data (reports, maintenance, leave).
- `src/lib/maintenance/pricing.ts` — **your prices and contract rules**.
- `src/lib/maintenance/proposal.ts` — builds the contract PDF.
- `src/components/*` — shared building blocks (charts, tables, layout).
- `src/app/globals.css` — all styling and brand colours.

---

## Honest note

This code was written carefully but could not be compiled or run in the
environment it was built in (no internet there to install packages). The first
time you run `npm run dev` you may see one or two errors — that's normal for a
build this size. Copy the red text to me and we'll fix them together.
