import { amadeusGet } from "./amadeus";
import { integrations } from "./env";
import { getDestination } from "@/lib/destinations";
import { seededRandom } from "@/lib/utils";
import type { DataSource } from "@/lib/types";

export interface FlightQuote {
  price: number; // round-trip per traveler, USD
  carrier: string;
  departDate: string; // ISO
  returnDate: string; // ISO
  source: DataSource;
}

const CARRIERS = [
  "United",
  "American",
  "Delta",
  "Southwest",
  "JetBlue",
  "Alaska",
  "Spirit",
  "Frontier",
];

function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.round(
    (new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime()) /
      86_400_000
  );
}

/** Up to `limit` candidate departure windows spread across the date range. */
function candidateWindows(
  start: string,
  end: string,
  nights: number,
  limit: number
): Array<{ depart: string; return: string }> {
  const span = Math.max(0, daysBetween(start, end) - nights);
  if (span <= 0) {
    return [{ depart: start, return: addDays(start, nights) }];
  }
  const windows: Array<{ depart: string; return: string }> = [];
  for (let i = 0; i < limit; i++) {
    const offset = Math.round((span * i) / Math.max(1, limit - 1));
    const depart = addDays(start, offset);
    windows.push({ depart, return: addDays(depart, nights) });
  }
  // de-dupe identical windows (short ranges)
  return windows.filter(
    (w, i, arr) => arr.findIndex((x) => x.depart === w.depart) === i
  );
}

/** Region-based base airfare for the deterministic mock. */
function mockBaseFare(destIata: string): number {
  const d = getDestination(destIata);
  if (!d) return 320;
  if (d.country === "USA") return d.region === "Hawaii" ? 560 : 220;
  if (d.country === "Mexico") return 340;
  if (d.region === "Europe") return 760;
  if (d.region === "Asia") return 980;
  return 430; // Caribbean / Central America / Atlantic
}

/** Cheaper in shoulder seasons, pricier in summer + December holidays. */
function seasonalMultiplier(iso: string): number {
  const month = new Date(iso + "T00:00:00").getMonth(); // 0-11
  const byMonth = [0.92, 0.9, 0.95, 1.0, 1.02, 1.12, 1.18, 1.15, 0.98, 0.94, 1.0, 1.2];
  return byMonth[month];
}

function mockQuote(
  origin: string,
  destIata: string,
  win: { depart: string; return: string }
): FlightQuote {
  const seed = `${origin}-${destIata}-${win.depart}`;
  const noise = 0.85 + seededRandom(seed) * 0.4; // 0.85–1.25
  const price = Math.round(
    (mockBaseFare(destIata) * seasonalMultiplier(win.depart) * noise) / 5
  ) * 5;
  const carrier = CARRIERS[Math.floor(seededRandom(seed + "c") * CARRIERS.length)];
  return { price, carrier, departDate: win.depart, returnDate: win.return, source: "mock" };
}

interface AmadeusFlightResp {
  data?: Array<{
    price?: { grandTotal?: string };
    validatingAirlineCodes?: string[];
  }>;
}

async function amadeusQuote(
  origin: string,
  destIata: string,
  win: { depart: string; return: string }
): Promise<FlightQuote | null> {
  const resp = await amadeusGet<AmadeusFlightResp>("/v2/shopping/flight-offers", {
    originLocationCode: origin,
    destinationLocationCode: destIata,
    departureDate: win.depart,
    returnDate: win.return,
    adults: 1,
    currencyCode: "USD",
    max: 3,
    nonStop: false,
  });
  const offers = resp?.data ?? [];
  if (!offers.length) return null;
  let best = Infinity;
  let carrier = "—";
  for (const o of offers) {
    const p = Number(o.price?.grandTotal ?? NaN);
    if (!Number.isNaN(p) && p < best) {
      best = p;
      carrier = o.validatingAirlineCodes?.[0] ?? carrier;
    }
  }
  if (!Number.isFinite(best)) return null;
  return {
    price: Math.round(best),
    carrier,
    departDate: win.depart,
    returnDate: win.return,
    source: "amadeus",
  };
}

interface TPCheapResp {
  data?: Record<string, Record<string, { price?: number; airline?: string }>>;
}

/** Travelpayouts fallback: cheapest fare for the depart month. */
async function travelpayoutsQuote(
  origin: string,
  destIata: string,
  win: { depart: string; return: string }
): Promise<FlightQuote | null> {
  if (!integrations.travelpayouts) return null;
  try {
    const url = new URL("https://api.travelpayouts.com/v1/prices/cheap");
    url.searchParams.set("origin", origin);
    url.searchParams.set("destination", destIata);
    url.searchParams.set("depart_date", win.depart.slice(0, 7));
    url.searchParams.set("currency", "usd");
    url.searchParams.set("token", process.env.TRAVELPAYOUTS_TOKEN!);
    const res = await fetch(url, { next: { revalidate: 60 * 60 * 2 } });
    if (!res.ok) return null;
    const json = (await res.json()) as TPCheapResp;
    const dest = json.data?.[destIata];
    if (!dest) return null;
    const cheapest = Object.values(dest).sort(
      (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity)
    )[0];
    if (!cheapest?.price) return null;
    return {
      price: Math.round(cheapest.price),
      carrier: cheapest.airline ?? "—",
      departDate: win.depart,
      returnDate: win.return,
      source: "travelpayouts",
    };
  } catch {
    return null;
  }
}

/**
 * Cheapest round-trip across a few candidate windows in the range.
 * Tries Amadeus, then Travelpayouts, then a deterministic mock.
 */
export async function getCheapestFlight(
  origin: string,
  destIata: string,
  dateRangeStart: string,
  dateRangeEnd: string,
  nights: number
): Promise<FlightQuote> {
  // Limit live API calls (quota); scan more windows for the free mock.
  const live = integrations.amadeus || integrations.travelpayouts;
  const windows = candidateWindows(
    dateRangeStart,
    dateRangeEnd,
    nights,
    live ? 2 : 3
  );

  const quotes: FlightQuote[] = [];
  for (const win of windows) {
    let q: FlightQuote | null = null;
    if (integrations.amadeus) q = await amadeusQuote(origin, destIata, win);
    if (!q) q = await travelpayoutsQuote(origin, destIata, win);
    if (!q) q = mockQuote(origin, destIata, win);
    quotes.push(q);
  }
  return quotes.sort((a, b) => a.price - b.price)[0];
}
