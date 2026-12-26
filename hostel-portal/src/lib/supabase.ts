import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export async function checkDatabase() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return "Demo only";
  if (!url || !key?.startsWith("sb_publishable_")) return "Check settings";
  try {
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, detectSessionInUrl: false },
    });
    const { data, error } = await client
      .rpc("portal_version")
      .abortSignal(AbortSignal.timeout(8000));
    return !error && data === "0.1.0" ? "Database ready" : "Check migration";
  } catch {
    return "Check connection";
  }
}
