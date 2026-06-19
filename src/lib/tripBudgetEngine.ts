import type { CostBreakdown, Destination, SearchInput, TripOption } from "./types";
import { destinationsForVibe, getDestination } from "./destinations";
import { getCheapestFlight } from "./providers/flights";
import { getCheapestHotel } from "./providers/hotels";
import { getRentalCarEstimate } from "./providers/cars";
import { getDailySpendMap, type DailySpend } from "./providers/dailySpend";
import { getWeather } from "./providers/weather";
import { integrations } from "./providers/env";
import { flightLink, hotelLink, carLink } from "./affiliate";

const RESULT_LIMIT = 8;

/** Run async `fn` over `items` with bounded concurrency (protects API quotas). */
async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

function buildBreakdown(
  flight: number,
  hotelNightly: number,
  dailySpend: number,
  carDaily: number,
  nights: number,
  includeCar: boolean,
  travelers: number
): CostBreakdown {
  // Flights + daily spend are per person; hotels are per room (2 travelers/room);
  // the rental car is one car for the whole party.
  const rooms = Math.max(1, Math.ceil(travelers / 2));
  const flightTotal = flight * travelers;
  const hotelTotal = hotelNightly * nights * rooms;
  const dailySpendTotal = dailySpend * nights * travelers;
  const rentalCarDaily = includeCar ? carDaily : 0;
  const rentalCarTotal = rentalCarDaily * nights;
  return {
    flight,
    flightTotal,
    hotelNightly,
    rooms,
    hotelTotal,
    dailySpend,
    dailySpendTotal,
    rentalCarDaily,
    rentalCarTotal,
    total: flightTotal + hotelTotal + dailySpendTotal + rentalCarTotal,
  };
}

/** Parse comma-joined origin string into an array of IATA codes. */
function parseOrigins(origin: string): string[] {
  return origin
    .toUpperCase()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Build one fully-priced trip option for a destination.
 *  If multiple origins were searched, picks the cheapest departure. */
async function buildOption(
  input: SearchInput,
  destination: Destination,
  spend: DailySpend
): Promise<TripOption> {
  const origins = parseOrigins(input.origin);

  const [flightResults, hotel] = await Promise.all([
    // Try all origins in parallel; pick cheapest below.
    Promise.all(
      origins.map((o) =>
        getCheapestFlight(
          o,
          destination.iata,
          input.dateRangeStart,
          input.dateRangeEnd,
          input.nights
        )
      )
    ),
    getCheapestHotel(
      destination.iata,
      input.dateRangeStart,
      addNights(input.dateRangeStart, input.nights),
      input.nights
    ),
  ]);

  // Pick the origin that produces the cheapest flight.
  let flight = flightResults[0];
  let bestOrigin = origins[0];
  for (let i = 1; i < flightResults.length; i++) {
    if (flightResults[i].price < flight.price) {
      flight = flightResults[i];
      bestOrigin = origins[i];
    }
  }

  const car = getRentalCarEstimate(destination.iata);
  const costs = buildBreakdown(
    flight.price,
    hotel.nightly,
    spend.daily,
    car.daily,
    input.nights,
    input.includeRentalCar,
    input.travelers
  );

  const weather = getWeather(destination, flight.departDate);
  const id = encodeTripId(input, destination.iata, flight.departDate, bestOrigin);

  return {
    id,
    destination,
    nights: input.nights,
    travelers: input.travelers,
    departDate: flight.departDate,
    returnDate: flight.returnDate,
    costs,
    budget: input.totalBudget,
    underBudget: input.totalBudget - costs.total,
    valueScore: (input.totalBudget - costs.total) / costs.total,
    weather,
    hotelName: hotel.name,
    hotelStars: hotel.stars,
    flightCarrier: flight.carrier,
    links: {
      flight: flightLink(bestOrigin, destination.iata, flight.departDate, flight.returnDate, { searchId: id }),
      hotel: hotelLink(destination.iata, flight.departDate, flight.returnDate, { searchId: id }),
      car: carLink(destination.iata, flight.departDate, flight.returnDate, { searchId: id }),
    },
    sources: {
      flights: flight.source,
      hotels: hotel.source,
      dailySpend: spend.source,
    },
  };
}

function addNights(iso: string, nights: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + nights);
  return d.toISOString().slice(0, 10);
}

/**
 * Core engine: resolve vibe → destinations, price each all-in, keep options
 * within budget, and rank by value score (headroom relative to cost).
 */
export async function runTripBudgetSearch(input: SearchInput): Promise<TripOption[]> {
  // Resolve & de-dupe candidate destinations (one card per city; skip any origin).
  const originSet = new Set(parseOrigins(input.origin));
  const seenCities = new Set<string>();
  let candidates = destinationsForVibe(input.vibe).filter((d) => {
    if (originSet.has(d.iata)) return false;
    const key = d.city.toLowerCase();
    if (seenCities.has(key)) return false;
    seenCities.add(key);
    return true;
  });

  // Cap candidates when hitting live APIs to respect quotas; full sweep on mock.
  const live = integrations.amadeus || integrations.travelpayouts;
  if (live && candidates.length > 16) candidates = candidates.slice(0, 16);

  const spendMap = await getDailySpendMap();
  const concurrency = live ? 4 : candidates.length;

  const options = await mapLimit(candidates, concurrency, (dest) =>
    buildOption(input, dest, spendMap[dest.iata] ?? defaultSpend())
  );

  return options
    .filter((o) => o.costs.total <= input.totalBudget)
    .sort((a, b) => b.valueScore - a.valueScore)
    .slice(0, RESULT_LIMIT);
}

function defaultSpend(): DailySpend {
  return { daily: 84, breakdown: { mealMid: 22, localTransport: 5, activity: 38 }, source: "mock" };
}

// ── Stateless trip IDs ────────────────────────────────────────────────────
// A trip card is fully reproducible from its inputs, so we encode them into the
// id. This lets /trip/[id] and the PDF route rebuild an option with no DB read.

interface TripIdPayload {
  o: string; // origin
  d: string; // dest iata
  dep: string; // depart date
  n: number; // nights
  b: number; // budget
  c: 0 | 1; // include car
  t?: number; // travelers
}

export function encodeTripId(
  input: SearchInput,
  destIata: string,
  depart: string,
  bestOrigin?: string
): string {
  const payload: TripIdPayload = {
    o: (bestOrigin ?? parseOrigins(input.origin)[0]).toUpperCase(),
    d: destIata,
    dep: depart,
    n: input.nights,
    b: input.totalBudget,
    c: input.includeRentalCar ? 1 : 0,
    t: input.travelers,
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeTripId(id: string): TripIdPayload | null {
  try {
    const json = JSON.parse(Buffer.from(id, "base64url").toString("utf8"));
    if (!json.o || !json.d || !json.dep) return null;
    return json as TripIdPayload;
  } catch {
    return null;
  }
}

/** Rebuild a single trip option from its encoded id (for detail page / PDF). */
export async function computeTripById(id: string): Promise<TripOption | null> {
  const p = decodeTripId(id);
  if (!p) return null;
  const destination = getDestination(p.d);
  if (!destination) return null;

  const input: SearchInput = {
    origin: p.o,
    totalBudget: p.b,
    nights: p.n,
    dateRangeStart: p.dep,
    dateRangeEnd: addNights(p.dep, p.n),
    vibe: "surprise",
    includeRentalCar: p.c === 1,
    travelers: p.t ?? 1,
  };
  const spendMap = await getDailySpendMap();
  return buildOption(input, destination, spendMap[destination.iata] ?? defaultSpend());
}
