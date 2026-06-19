/**
 * Central detection for which integrations have credentials configured.
 * Every provider consults this so the app runs fully on deterministic mock
 * data when keys are absent, and flips to live data the moment they appear.
 */
export const integrations = {
  get amadeus() {
    return Boolean(process.env.AMADEUS_API_KEY && process.env.AMADEUS_API_SECRET);
  },
  get travelpayouts() {
    return Boolean(process.env.TRAVELPAYOUTS_TOKEN);
  },
  get travelpayoutsAffiliate() {
    return Boolean(process.env.TRAVELPAYOUTS_MARKER);
  },
  get apify() {
    return Boolean(process.env.APIFY_API_TOKEN);
  },
  get supabase() {
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  },
  get supabaseAdmin() {
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  },
  get stripe() {
    return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID_MONTHLY);
  },
  get googleAuth() {
    return Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    );
  },
} as const;

/** Amadeus host — defaults to the free test environment. */
export const AMADEUS_HOST =
  process.env.AMADEUS_HOSTNAME === "production"
    ? "https://api.amadeus.com"
    : "https://test.api.amadeus.com";
