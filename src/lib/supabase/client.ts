// ===========================================================================
// SUPABASE BROWSER CLIENT
// Created lazily so the app never crashes in mock mode (when no keys are set).
// Only touched when NEXT_PUBLIC_USE_MOCK=false and a provider method runs.
// ===========================================================================

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (cached) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase keys are missing. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local, then restart the dev server."
    );
  }

  cached = createClient(url, key);
  return cached;
}
