import { getDestination } from "./destinations";

const MARKER = process.env.TRAVELPAYOUTS_MARKER || "";

/** Append our UTM + Travelpayouts marker so every outbound click is attributed. */
export function withTracking(
  rawUrl: string,
  opts: { placement: string; searchId?: string } = { placement: "results" }
): string {
  try {
    const url = new URL(rawUrl);
    if (MARKER && !url.searchParams.has("marker")) {
      url.searchParams.set("marker", MARKER);
    }
    url.searchParams.set("utm_source", "tripbudget");
    url.searchParams.set("utm_medium", "affiliate");
    url.searchParams.set("utm_campaign", opts.placement);
    if (opts.searchId) url.searchParams.set("utm_content", opts.searchId);
    return url.toString();
  } catch {
    return rawUrl;
  }
}

function ddmm(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}${m}`;
}

/** Aviasales (Travelpayouts) flight deep link. */
export function flightLink(
  origin: string,
  destIata: string,
  depart: string,
  ret: string,
  opts?: { searchId?: string }
): string {
  const url = `https://www.aviasales.com/search/${origin}${ddmm(depart)}${destIata}${ddmm(ret)}1`;
  return withTracking(url, { placement: "flight", searchId: opts?.searchId });
}

/** Hotellook (Travelpayouts) hotel search deep link. */
export function hotelLink(
  destIata: string,
  checkIn: string,
  checkOut: string,
  opts?: { searchId?: string }
): string {
  const dest = getDestination(destIata);
  const url = new URL("https://search.hotellook.com/hotels");
  url.searchParams.set("destination", dest ? dest.city : destIata);
  url.searchParams.set("checkIn", checkIn);
  url.searchParams.set("checkOut", checkOut);
  url.searchParams.set("adults", "2");
  return withTracking(url.toString(), {
    placement: "hotel",
    searchId: opts?.searchId,
  });
}

/** Rental car affiliate deep link (DiscoverCars via Travelpayouts). */
export function carLink(
  destIata: string,
  pickup: string,
  dropoff: string,
  opts?: { searchId?: string }
): string {
  const dest = getDestination(destIata);
  const url = new URL("https://www.discovercars.com/");
  url.searchParams.set("country", dest?.country ?? "");
  url.searchParams.set("city", dest?.city ?? destIata);
  url.searchParams.set("pickup", pickup);
  url.searchParams.set("dropoff", dropoff);
  return withTracking(url.toString(), {
    placement: "car",
    searchId: opts?.searchId,
  });
}
