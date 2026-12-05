import { MemoryStore } from "./memory-store";
import type { Store } from "./store";
import { SupabaseStore } from "./supabase-store";

// Kept on globalThis so pages and the MCP route share one store, even when the framework loads this module twice.
const holder = globalThis as typeof globalThis & { __moosStore?: Store };

/** Supabase when configured; an in-memory store for local development; an error in production without configuration. */
export function getStore(): Store {
  if (holder.__moosStore) return holder.__moosStore;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    holder.__moosStore = new SupabaseStore(url, key);
  } else if (process.env.NODE_ENV !== "production") {
    console.warn("Moos: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing, using an in-memory store.");
    holder.__moosStore = new MemoryStore();
  } else {
    throw new Error("Moos is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  return holder.__moosStore;
}
