import { getSupabase } from "./supabase";

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  let token: string | undefined;
  try {
    const sb = await getSupabase();
    const { data: { session } } = await sb.auth.getSession();
    token = session?.access_token;
  } catch {}

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!headers.has("Content-Type") && options.body && typeof options.body === "string") {
    headers.set("Content-Type", "application/json");
  }

  return fetch(url, { ...options, headers });
}
