import {
  DAILY_SPEND,
  computeDailySpend,
  type DailySpendBreakdown,
} from "@/data/dailySpend";
import { getServiceSupabase } from "@/lib/supabase";
import type { DataSource } from "@/lib/types";

export interface DailySpend {
  daily: number;
  breakdown: DailySpendBreakdown;
  source: DataSource;
}

const FALLBACK: DailySpendBreakdown = { mealMid: 22, localTransport: 5, activity: 38 };

/**
 * Build a map of IATA → daily spend for the whole catalog.
 * Prefers the live Supabase `daily_spend_cache` (refreshed weekly from Numbeo
 * via Apify), then falls back to the static build-time seed.
 */
export async function getDailySpendMap(): Promise<Record<string, DailySpend>> {
  const map: Record<string, DailySpend> = {};

  // Seed from the static dataset first.
  for (const [iata, rec] of Object.entries(DAILY_SPEND)) {
    map[iata] = {
      daily: computeDailySpend(rec.breakdown),
      breakdown: rec.breakdown,
      source: "mock",
    };
  }

  // Overlay any live values cached in Supabase.
  const supabase = getServiceSupabase();
  if (supabase) {
    try {
      const { data } = await supabase
        .from("daily_spend_cache")
        .select("city_iata, daily_tourist_spend, breakdown");
      for (const row of data ?? []) {
        map[row.city_iata] = {
          daily: Number(row.daily_tourist_spend),
          breakdown: (row.breakdown as DailySpendBreakdown) ?? FALLBACK,
          source: "numbeo",
        };
      }
    } catch {
      /* fall back to seed */
    }
  }

  return map;
}

/** Single-city lookup with a safe fallback. */
export function getDailySpend(iata: string): DailySpend {
  const rec = DAILY_SPEND[iata.toUpperCase()];
  if (!rec) {
    return { daily: computeDailySpend(FALLBACK), breakdown: FALLBACK, source: "mock" };
  }
  return {
    daily: computeDailySpend(rec.breakdown),
    breakdown: rec.breakdown,
    source: "mock",
  };
}
