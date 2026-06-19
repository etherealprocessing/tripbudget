import { getServiceSupabase } from "@/lib/supabase";

export interface AppUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  stripe_customer_id: string | null;
  subscription_tier: "free" | "pro";
  subscription_status: string;
  subscription_end_date: string | null;
  created_at: string;
}

/** Create or update a user record on login. No-op (returns null) without Supabase. */
export async function upsertUser(input: {
  email: string;
  name?: string | null;
  avatar_url?: string | null;
}): Promise<AppUser | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("users")
    .upsert(
      {
        email: input.email.toLowerCase(),
        name: input.name ?? null,
        avatar_url: input.avatar_url ?? null,
      },
      { onConflict: "email", ignoreDuplicates: false }
    )
    .select("*")
    .single();
  if (error) return null;
  return data as AppUser;
}

export async function getUserByEmail(email: string): Promise<AppUser | null> {
  const supabase = getServiceSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  return (data as AppUser) ?? null;
}

/** Update subscription fields (called from the Stripe webhook). */
export async function setSubscription(
  email: string,
  fields: {
    tier: "free" | "pro";
    status: string;
    stripeCustomerId?: string;
    endDate?: string | null;
  }
): Promise<void> {
  const supabase = getServiceSupabase();
  if (!supabase) return;
  await supabase
    .from("users")
    .update({
      subscription_tier: fields.tier,
      subscription_status: fields.status,
      ...(fields.stripeCustomerId ? { stripe_customer_id: fields.stripeCustomerId } : {}),
      subscription_end_date: fields.endDate ?? null,
    })
    .eq("email", email.toLowerCase());
}

export async function setSubscriptionByCustomerId(
  stripeCustomerId: string,
  fields: { tier: "free" | "pro"; status: string; endDate?: string | null }
): Promise<void> {
  const supabase = getServiceSupabase();
  if (!supabase) return;
  await supabase
    .from("users")
    .update({
      subscription_tier: fields.tier,
      subscription_status: fields.status,
      subscription_end_date: fields.endDate ?? null,
    })
    .eq("stripe_customer_id", stripeCustomerId);
}
