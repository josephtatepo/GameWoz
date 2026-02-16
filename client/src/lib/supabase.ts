import { createClient, SupabaseClient } from "@supabase/supabase-js";

let supabaseInstance: SupabaseClient | null = null;
let configPromise: Promise<{ url: string; anonKey: string }> | null = null;

async function fetchConfig(): Promise<{ url: string; anonKey: string }> {
  const res = await fetch("/api/config");
  if (!res.ok) throw new Error("Failed to fetch config");
  return res.json();
}

export function getConfigPromise() {
  if (!configPromise) {
    configPromise = fetchConfig();
  }
  return configPromise;
}

export async function getSupabase(): Promise<SupabaseClient> {
  if (supabaseInstance) return supabaseInstance;
  const config = await getConfigPromise();
  supabaseInstance = createClient(config.url, config.anonKey);
  return supabaseInstance;
}

export function getSupabaseSync(): SupabaseClient | null {
  return supabaseInstance;
}
