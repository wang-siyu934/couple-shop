import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CloudConfigRow } from "./cloudConfig";

// Supabase 表名常量
export const TABLES = {
  ROOMS: "shop_rooms",
  PROFILES: "shop_profiles",
  WISHES: "shop_wishes",
} as const;

let cachedClient: SupabaseClient | null = null;
let cachedCfg: CloudConfigRow | null = null;

export function getSupabaseClient(cfg?: CloudConfigRow | null): SupabaseClient | null {
  if (!cfg) {
    return cachedClient;
  }
  if (
    cachedClient &&
    cachedCfg &&
    cachedCfg.supabaseUrl === cfg.supabaseUrl &&
    cachedCfg.supabaseAnonKey === cfg.supabaseAnonKey
  ) {
    return cachedClient;
  }
  try {
    cachedClient = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: { eventsPerSecond: 4 },
      },
    });
    cachedCfg = cfg;
    return cachedClient;
  } catch (err) {
    cachedClient = null;
    cachedCfg = null;
    throw err;
  }
}

export function resetSupabaseClient(): void {
  cachedClient = null;
  cachedCfg = null;
}
