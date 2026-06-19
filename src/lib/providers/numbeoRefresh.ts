import { DESTINATIONS } from "@/lib/destinations";
import { DAILY_SPEND, computeDailySpend, type DailySpendBreakdown } from "@/data/dailySpend";
import { getServiceSupabase } from "@/lib/supabase";
import { integrations } from "./env";

interface RefreshResult {
  updated: number;
  source: "apify" | "seed";
  note: string;
}

/**
 * Try to pull fresh daily-spend numbers from the Apify Numbeo scraper. The
 * actor's output shape varies, so we parse defensively and fall back to the
 * static seed. Either way we upsert into Supabase `daily_spend_cache`.
 */
async function fetchFromApify(): Promise<Record<string, DailySpendBreakdown> | null> {
  if (!integrations.apify) return null;
  try {
    const cities = DESTINATIONS.map((d) => `${d.city}, ${d.country}`);
    const res = await fetch(
      `https://api.apify.com/v2/acts/parseforge~numbeo-scraper/run-sync-get-dataset-items?token=${process.env.APIFY_API_TOKEN}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cities, currency: "USD" }),
      }
    );
    if (!res.ok) return null;
    const items = (await res.json()) as Array<Record<string, unknown>>;
    const out: Record<string, DailySpendBreakdown> = {};
    for (const item of items) {
      const cityName = String(item.city ?? item.name ?? "");
      const dest = DESTINATIONS.find((d) =>
        cityName.toLowerCase().includes(d.city.toLowerCase())
      );
      if (!dest) continue;
      const meal = Number(item.mealMidRestaurant ?? item.meal_mid ?? item.restaurant);
      const transport = Number(item.localTransport ?? item.transport_ticket);
      const activity = Number(item.activity ?? item.entertainment);
      if ([meal, transport, activity].some((n) => Number.isNaN(n))) continue;
      out[dest.iata] = { mealMid: meal, localTransport: transport, activity };
    }
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

export async function refreshDailySpendCache(): Promise<RefreshResult> {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return { updated: 0, source: "seed", note: "Supabase not configured — nothing to persist." };
  }

  const live = await fetchFromApify();
  const source: "apify" | "seed" = live ? "apify" : "seed";

  const rows = DESTINATIONS.map((d) => {
    const breakdown = live?.[d.iata] ?? DAILY_SPEND[d.iata]?.breakdown;
    if (!breakdown) return null;
    return {
      city_iata: d.iata,
      city_name: d.city,
      daily_tourist_spend: computeDailySpend(breakdown),
      breakdown,
      updated_at: new Date().toISOString(),
    };
  }).filter(Boolean) as Array<Record<string, unknown>>;

  const { error } = await supabase
    .from("daily_spend_cache")
    .upsert(rows, { onConflict: "city_iata" });

  if (error) {
    return { updated: 0, source, note: `Upsert failed: ${error.message}` };
  }
  return {
    updated: rows.length,
    source,
    note: live
      ? "Refreshed from Apify Numbeo scraper."
      : "Apify unavailable — reseeded from static dataset.",
  };
}
