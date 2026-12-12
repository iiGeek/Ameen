import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The publishable key is meant to be public. Every table is closed by RLS and the
// app talks to the database only through a handful of checked functions.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iwcpunhsypvyqxolcyuw.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_OhCQ8et8EXddBY1PDXuXuw_FRqzT5h9";

let client: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export const KNOWN_ERRORS = [
  "too_short",
  "too_long",
  "name_too_long",
  "blocked",
  "contact",
  "rate_limited",
  "already_prayed",
  "own_dua",
  "not_found",
] as const;
export type ErrorCode = (typeof KNOWN_ERRORS)[number] | "network";

export class RpcError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
  }
}

export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  let res;
  try {
    res = await db().rpc(fn, args);
  } catch {
    throw new RpcError("network");
  }
  if (res.error) {
    const msg = res.error.message ?? "";
    const code = KNOWN_ERRORS.find((c) => msg === c || msg.includes(c));
    throw new RpcError(code ?? "network");
  }
  return res.data as T;
}
