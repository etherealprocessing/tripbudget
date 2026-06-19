import { getServiceSupabase } from "@/lib/supabase";

export interface AlertRow {
  id: string;
  user_id: string;
  search_id: string | null;
  destination_iata: string | null;
  alert_threshold: number | null;
  last_checked_price: number | null;
  active: boolean;
  created_at: string;
}

export async function createAlert(input: {
  userId: string;
  searchId?: string | null;
  destinationIata?: string | null;
  threshold?: number | null;
  lastPrice?: number | null;
}): Promise<AlertRow | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("price_alerts")
    .insert({
      user_id: input.userId,
      search_id: input.searchId ?? null,
      destination_iata: input.destinationIata ?? null,
      alert_threshold: input.threshold ?? null,
      last_checked_price: input.lastPrice ?? null,
    })
    .select("*")
    .single();
  return (data as AlertRow) ?? null;
}

export async function listAlerts(userId: string): Promise<AlertRow[]> {
  const supabase = getServiceSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from("price_alerts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data as AlertRow[]) ?? [];
}

/** All active alerts across users (for the cron checker). */
export async function listActiveAlerts(): Promise<AlertRow[]> {
  const supabase = getServiceSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from("price_alerts")
    .select("*")
    .eq("active", true);
  return (data as AlertRow[]) ?? [];
}

export async function updateAlertPrice(
  id: string,
  lastCheckedPrice: number
): Promise<void> {
  const supabase = getServiceSupabase();
  if (!supabase) return;
  await supabase
    .from("price_alerts")
    .update({ last_checked_price: lastCheckedPrice })
    .eq("id", id);
}

export async function deleteAlert(id: string, userId: string): Promise<void> {
  const supabase = getServiceSupabase();
  if (!supabase) return;
  await supabase.from("price_alerts").delete().eq("id", id).eq("user_id", userId);
}
