# Setup checklist

A short, ordered list. Do them top to bottom.

## 1. Get it running (required)
- [ ] Open CMD in this folder
- [ ] Run `npm install`  ← run this even if you ran it before (new PDF library)
- [ ] Run `npm run dev -- -p 3002`
- [ ] Open http://localhost:3002
- [ ] If you see errors, copy the red text and send it to me

## 2. Make it yours (required before sending any real proposal)
- [ ] Put real prices in `src/lib/maintenance/pricing.ts`
- [ ] Set `PRICES_CONFIRMED = true` in that same file
- [ ] Add the real logo to `public/` and swap the wordmark
      (notes are in `src/app/page.tsx` and `src/components/layout/Sidebar.tsx`)

## 3. Connect live data (optional, later)
- [ ] Create a Supabase project
- [ ] Run `supabase/schema.sql` in the Supabase SQL editor
- [ ] Copy `.env.example` to `.env` and fill in your keys
- [ ] Swap the sample generators in `src/lib/data/*` for Supabase reads
- [ ] Add SyncHub / Simpro details to `scripts/synchub-sync.mjs`

## 4. Put it online (optional, later)
- [ ] Deploy to Vercel

---

### What works right now (sample data)
- The landing chooser
- All 7 Reports sections, with weekly/monthly/seasonal/yearly filters and drill-downs
- The whole Maintenance app, including the one-click proposal PDF
- The whole Leave app, including the calendar, balances and apply form

### What needs you / a backend
- Real prices (placeholders until you set them)
- The real logo
- Saving things permanently (proposals, leave requests) — needs Supabase
- Emails / approval workflow — needs Supabase + email setup
