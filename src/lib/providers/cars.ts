import { getDestination } from "@/lib/destinations";
import { seededRandom } from "@/lib/utils";
import type { DataSource } from "@/lib/types";

export interface CarQuote {
  daily: number; // per-day USD estimate
  source: DataSource;
}

/**
 * Rental-car daily estimate. Travelpayouts car inventory is affiliate-only
 * (no public price API), so we show a region-calibrated estimate by default
 * and route the booking click through the affiliate link.
 */
export function getRentalCarEstimate(destIata: string): CarQuote {
  const d = getDestination(destIata);
  let base = 45; // spec default
  if (d) {
    if (d.region === "Caribbean" || d.region === "Atlantic") base = 58;
    else if (d.region === "Europe" || d.region === "Asia") base = 52;
    else if (d.region === "Hawaii") base = 60;
  }
  const noise = 0.9 + seededRandom(`${destIata}-car`) * 0.25;
  const daily = Math.round((base * noise) / 1) ;
  return { daily, source: "mock" };
}
