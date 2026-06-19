import { getServiceSupabase } from "@/lib/supabase";
import type { SearchInput, TripOption } from "@/lib/types";

export interface SearchRow {
  id: string;
  user_id: string | null;
  origin: string;
  total_budget: number;
  nights: number;
  date_range_start: string;
  date_range_end: string;
  vibe: string;
  include_rental_car: boolean;
  travelers: number;
  saved: boolean;
  results: TripOption[] | null;
  created_at: string;
}

export async function insertSavedSearch(
  input: SearchInput,
  options: TripOption[],
  userId: string
): Promise<SearchRow | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("searches")
    .insert({
      user_id: userId,
      origin: input.origin.toUpperCase(),
      total_budget: input.totalBudget,
      nights: input.nights,
      date_range_start: input.dateRangeStart,
      date_range_end: input.dateRangeEnd,
      vibe: input.vibe,
      include_rental_car: input.includeRentalCar,
      travelers: input.travelers,
      saved: true,
      results: options,
    })
    .select("*")
    .single();
  return (data as SearchRow) ?? null;
}

export async function listSavedSearches(userId: string): Promise<SearchRow[]> {
  const supabase = getServiceSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from("searches")
    .select("*")
    .eq("user_id", userId)
    .eq("saved", true)
    .order("created_at", { ascending: false });
  return (data as SearchRow[]) ?? [];
}

export async function countSavedSearches(userId: string): Promise<number> {
  const supabase = getServiceSupabase();
  if (!supabase) return 0;
  const { count } = await supabase
    .from("searches")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("saved", true);
  return count ?? 0;
}

export async function getSearchById(id: string): Promise<SearchRow | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("searches")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as SearchRow) ?? null;
}

export async function deleteSearch(id: string, userId: string): Promise<void> {
  const supabase = getServiceSupabase();
  if (!supabase) return;
  await supabase.from("searches").delete().eq("id", id).eq("user_id", userId);
}
