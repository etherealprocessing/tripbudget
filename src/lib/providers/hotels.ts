import { amadeusGet } from "./amadeus";
import { integrations } from "./env";
import { getDestination } from "@/lib/destinations";
import { seededRandom } from "@/lib/utils";
import type { DataSource } from "@/lib/types";

export interface HotelQuote {
  nightly: number; // per-night USD
  name: string;
  stars: number;
  source: DataSource;
}

const NAME_PREFIXES = [
  "Casa",
  "The Reef at",
  "Palms",
  "Harbor House",
  "Grand",
  "Mirador",
  "Lagoon",
  "Old Town",
  "Cedar & Pine",
];

function mockNightlyBase(destIata: string): number {
  const d = getDestination(destIata);
  if (!d) return 150;
  const premium = ["ASE", "JAC", "BDA", "GCM"].includes(destIata) ? 110 : 0;
  let base: number;
  if (d.country === "USA") base = d.region === "Hawaii" ? 195 : d.vibes.includes("mountains") ? 160 : 140;
  else if (d.country === "Mexico") base = 95;
  else if (d.region === "Europe") base = 135;
  else if (d.region === "Asia") base = 80;
  else base = 150; // Caribbean / Central America
  return base + premium;
}

function seasonalMultiplier(iso: string): number {
  const month = new Date(iso + "T00:00:00").getMonth();
  const byMonth = [0.95, 0.95, 1.0, 1.02, 1.0, 1.08, 1.12, 1.1, 0.98, 0.95, 1.0, 1.18];
  return byMonth[month];
}

function mockHotel(destIata: string, checkIn: string): HotelQuote {
  const d = getDestination(destIata);
  const seed = `${destIata}-${checkIn}-hotel`;
  const noise = 0.85 + seededRandom(seed) * 0.45;
  const nightly =
    Math.round((mockNightlyBase(destIata) * seasonalMultiplier(checkIn) * noise) / 5) * 5;
  const stars = seededRandom(seed + "s") > 0.55 ? 4 : 3;
  const prefix = NAME_PREFIXES[Math.floor(seededRandom(seed + "n") * NAME_PREFIXES.length)];
  return {
    nightly,
    name: `${prefix} ${d?.city ?? destIata}`,
    stars,
    source: "mock",
  };
}

interface HotelListResp {
  data?: Array<{ hotelId: string }>;
}
interface HotelOffersResp {
  data?: Array<{
    hotel?: { name?: string; rating?: string };
    offers?: Array<{ price?: { total?: string } }>;
  }>;
}

async function amadeusHotel(
  destIata: string,
  checkIn: string,
  checkOut: string,
  nights: number
): Promise<HotelQuote | null> {
  const list = await amadeusGet<HotelListResp>(
    "/v1/reference-data/locations/hotels/by-city",
    { cityCode: destIata, radius: 20, radiusUnit: "KM", ratings: "3,4" }
  );
  const ids = (list?.data ?? []).slice(0, 12).map((h) => h.hotelId);
  if (!ids.length) return null;

  const offers = await amadeusGet<HotelOffersResp>("/v3/shopping/hotel-offers", {
    hotelIds: ids.join(","),
    checkInDate: checkIn,
    checkOutDate: checkOut,
    adults: 2,
    roomQuantity: 1,
    currency: "USD",
    bestRateOnly: true,
  });
  const rows = offers?.data ?? [];
  let best: HotelQuote | null = null;
  for (const row of rows) {
    const total = Number(row.offers?.[0]?.price?.total ?? NaN);
    if (Number.isNaN(total)) continue;
    const nightly = Math.round(total / Math.max(1, nights));
    if (!best || nightly < best.nightly) {
      best = {
        nightly,
        name: row.hotel?.name ?? `Hotel in ${destIata}`,
        stars: Number(row.hotel?.rating ?? 3) || 3,
        source: "amadeus",
      };
    }
  }
  return best;
}

/** Cheapest 3★+ hotel for the dates. Tries Amadeus, falls back to mock. */
export async function getCheapestHotel(
  destIata: string,
  checkIn: string,
  checkOut: string,
  nights: number
): Promise<HotelQuote> {
  if (integrations.amadeus) {
    const real = await amadeusHotel(destIata, checkIn, checkOut, nights);
    if (real) return real;
  }
  return mockHotel(destIata, checkIn);
}
