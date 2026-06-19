import type { SearchInput, SearchResult, TripOption } from "./types";
import { runTripBudgetSearch } from "./tripBudgetEngine";
import { getServiceSupabase } from "./supabase";

const CACHE_TTL_MS = 1000 * 60 * 60 * 2; // 2 hours

/** Look for a recent identical search in Supabase (<2h old). */
async function findCached(input: SearchInput): Promise<SearchResult | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  try {
    const since = new Date(Date.now() - CACHE_TTL_MS).toISOString();
    const { data } = await supabase
      .from("searches")
      .select("id, results, created_at")
      .eq("origin", input.origin.toUpperCase())
      .eq("total_budget", input.totalBudget)
      .eq("nights", input.nights)
      .eq("date_range_start", input.dateRangeStart)
      .eq("date_range_end", input.dateRangeEnd)
      .eq("vibe", input.vibe)
      .eq("include_rental_car", input.includeRentalCar)
      .eq("travelers", input.travelers)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data?.results) {
      return {
        input,
        options: data.results as TripOption[],
        generatedAt: data.created_at,
        cached: true,
        searchId: data.id,
      };
    }
  } catch {
    /* ignore — treat as cache miss */
  }
  return null;
}

/** Persist a fresh search (and its results) for caching + history. */
async function persist(
  input: SearchInput,
  options: TripOption[],
  userId?: string
): Promise<string | undefined> {
  const supabase = getServiceSupabase();
  if (!supabase) return undefined;
  try {
    const { data } = await supabase
      .from("searches")
      .insert({
        user_id: userId ?? null,
        origin: input.origin.toUpperCase(),
        total_budget: input.totalBudget,
        nights: input.nights,
        date_range_start: input.dateRangeStart,
        date_range_end: input.dateRangeEnd,
        vibe: input.vibe,
        include_rental_car: input.includeRentalCar,
        travelers: input.travelers,
        results: options,
      })
      .select("id")
      .single();
    return data?.id;
  } catch {
    return undefined;
  }
}

/** Public entry point used by the API route and server pages. */
export async function performSearch(
  input: SearchInput,
  opts: { userId?: string; skipCache?: boolean } = {}
): Promise<SearchResult> {
  if (!opts.skipCache) {
    const cached = await findCached(input);
    if (cached) return cached;
  }

  const options = await runTripBudgetSearch(input);
  const searchId = await persist(input, options, opts.userId);

  return {
    input,
    options,
    generatedAt: new Date().toISOString(),
    cached: false,
    searchId,
  };
}
