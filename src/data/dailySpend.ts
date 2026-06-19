/**
 * Static daily tourist-spend cache (the Numbeo/Apify snapshot).
 *
 * In production this is refreshed weekly by /api/cron/refresh-spend (which calls
 * the Apify `parseforge/numbeo-scraper` actor and upserts into Supabase's
 * `daily_spend_cache`). This file is the build-time seed / offline fallback.
 *
 * Per the spec, the tourist daily spend is:
 *   (mealMid * 2) + (localTransport * 2) + activity
 */
export interface DailySpendBreakdown {
  mealMid: number; // mid-range restaurant meal
  localTransport: number; // one-way local transit / short rideshare
  activity: number; // typical daily activity / entertainment budget
}

export interface DailySpendRecord {
  cityName: string;
  breakdown: DailySpendBreakdown;
}

export const DAILY_SPEND: Record<string, DailySpendRecord> = {
  // Tropical / Caribbean
  CUN: { cityName: "Cancún", breakdown: { mealMid: 18, localTransport: 4, activity: 40 } },
  MBJ: { cityName: "Montego Bay", breakdown: { mealMid: 16, localTransport: 4, activity: 35 } },
  NAS: { cityName: "Nassau", breakdown: { mealMid: 25, localTransport: 6, activity: 50 } },
  BDA: { cityName: "Hamilton", breakdown: { mealMid: 35, localTransport: 7, activity: 60 } },
  SJU: { cityName: "San Juan", breakdown: { mealMid: 20, localTransport: 5, activity: 40 } },
  PUJ: { cityName: "Punta Cana", breakdown: { mealMid: 15, localTransport: 4, activity: 35 } },
  LIR: { cityName: "Liberia", breakdown: { mealMid: 16, localTransport: 5, activity: 45 } },
  SJO: { cityName: "San José", breakdown: { mealMid: 14, localTransport: 4, activity: 35 } },
  GCM: { cityName: "Grand Cayman", breakdown: { mealMid: 30, localTransport: 8, activity: 55 } },
  AUA: { cityName: "Oranjestad", breakdown: { mealMid: 26, localTransport: 6, activity: 50 } },
  SXM: { cityName: "St. Maarten", breakdown: { mealMid: 28, localTransport: 7, activity: 50 } },

  // City breaks (US)
  NYC: { cityName: "New York", breakdown: { mealMid: 30, localTransport: 6, activity: 45 } },
  CHI: { cityName: "Chicago", breakdown: { mealMid: 25, localTransport: 5, activity: 40 } },
  LAX: { cityName: "Los Angeles", breakdown: { mealMid: 25, localTransport: 8, activity: 45 } },
  LAS: { cityName: "Las Vegas", breakdown: { mealMid: 22, localTransport: 6, activity: 55 } },
  SEA: { cityName: "Seattle", breakdown: { mealMid: 26, localTransport: 5, activity: 40 } },
  BOS: { cityName: "Boston", breakdown: { mealMid: 28, localTransport: 5, activity: 42 } },
  DCA: { cityName: "Washington, D.C.", breakdown: { mealMid: 26, localTransport: 5, activity: 30 } },
  ATL: { cityName: "Atlanta", breakdown: { mealMid: 22, localTransport: 4, activity: 38 } },

  // Mountains
  DEN: { cityName: "Denver", breakdown: { mealMid: 22, localTransport: 6, activity: 40 } },
  SLC: { cityName: "Salt Lake City", breakdown: { mealMid: 20, localTransport: 5, activity: 38 } },
  BOI: { cityName: "Boise", breakdown: { mealMid: 18, localTransport: 5, activity: 32 } },
  BZN: { cityName: "Bozeman", breakdown: { mealMid: 20, localTransport: 7, activity: 45 } },
  ASE: { cityName: "Aspen", breakdown: { mealMid: 35, localTransport: 8, activity: 70 } },
  JAC: { cityName: "Jackson Hole", breakdown: { mealMid: 30, localTransport: 8, activity: 60 } },

  // International
  MEX: { cityName: "Mexico City", breakdown: { mealMid: 14, localTransport: 3, activity: 25 } },
  GDL: { cityName: "Guadalajara", breakdown: { mealMid: 12, localTransport: 3, activity: 22 } },
  LHR: { cityName: "London", breakdown: { mealMid: 30, localTransport: 8, activity: 45 } },
  CDG: { cityName: "Paris", breakdown: { mealMid: 32, localTransport: 6, activity: 45 } },
  FCO: { cityName: "Rome", breakdown: { mealMid: 28, localTransport: 6, activity: 40 } },
  BCN: { cityName: "Barcelona", breakdown: { mealMid: 25, localTransport: 5, activity: 38 } },
  LIS: { cityName: "Lisbon", breakdown: { mealMid: 20, localTransport: 4, activity: 32 } },
  NRT: { cityName: "Tokyo", breakdown: { mealMid: 22, localTransport: 7, activity: 40 } },
  BKK: { cityName: "Bangkok", breakdown: { mealMid: 10, localTransport: 3, activity: 25 } },

  // Domestic extras
  HNL: { cityName: "Honolulu", breakdown: { mealMid: 28, localTransport: 6, activity: 55 } },
  MCO: { cityName: "Orlando", breakdown: { mealMid: 22, localTransport: 6, activity: 70 } },
  SAN: { cityName: "San Diego", breakdown: { mealMid: 24, localTransport: 6, activity: 45 } },
  PHX: { cityName: "Phoenix", breakdown: { mealMid: 22, localTransport: 7, activity: 40 } },
};

/** Apply the spec's daily-spend formula to a breakdown. */
export function computeDailySpend(b: DailySpendBreakdown): number {
  return b.mealMid * 2 + b.localTransport * 2 + b.activity;
}
