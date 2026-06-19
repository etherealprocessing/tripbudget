import { getServiceSupabase } from "@/lib/supabase";

const PRO_PRICE = 1.99;

// Rough affiliate assumptions for the revenue projection (clearly labeled in UI).
const ASSUMED_BOOKING_RATE = 0.04; // 4% of searches lead to a booking click that converts
const ASSUMED_COMMISSION = 70; // avg commission per converted trip (USD)

export interface AdminMetrics {
  configured: boolean;
  totalUsers: number;
  proUsers: number;
  mrr: number;
  totalSearches: number;
  searches30d: number;
  savedSearches: number;
  activeAlerts: number;
  emailCaptures: number;
  estAffiliateRevenue30d: number;
}

async function count(table: string): Promise<number> {
  const supabase = getServiceSupabase();
  if (!supabase) return 0;
  const { count: c } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  return c ?? 0;
}

export async function getAdminMetrics(): Promise<AdminMetrics> {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return {
      configured: false,
      totalUsers: 0,
      proUsers: 0,
      mrr: 0,
      totalSearches: 0,
      searches30d: 0,
      savedSearches: 0,
      activeAlerts: 0,
      emailCaptures: 0,
      estAffiliateRevenue30d: 0,
    };
  }

  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString();

  const [
    totalUsers,
    proUsers,
    totalSearches,
    savedSearches,
    activeAlerts,
    emailCaptures,
    searches30dRes,
  ] = await Promise.all([
    count("users"),
    (async () => {
      const { count: c } = await supabase
        .from("users")
        .select("*", { count: "exact", head: true })
        .eq("subscription_tier", "pro");
      return c ?? 0;
    })(),
    count("searches"),
    (async () => {
      const { count: c } = await supabase
        .from("searches")
        .select("*", { count: "exact", head: true })
        .eq("saved", true);
      return c ?? 0;
    })(),
    (async () => {
      const { count: c } = await supabase
        .from("price_alerts")
        .select("*", { count: "exact", head: true })
        .eq("active", true);
      return c ?? 0;
    })(),
    count("email_captures"),
    supabase
      .from("searches")
      .select("*", { count: "exact", head: true })
      .gte("created_at", since),
  ]);

  const searches30d = searches30dRes.count ?? 0;

  return {
    configured: true,
    totalUsers,
    proUsers,
    mrr: Math.round(proUsers * PRO_PRICE * 100) / 100,
    totalSearches,
    searches30d,
    savedSearches,
    activeAlerts,
    emailCaptures,
    estAffiliateRevenue30d: Math.round(
      searches30d * ASSUMED_BOOKING_RATE * ASSUMED_COMMISSION
    ),
  };
}
