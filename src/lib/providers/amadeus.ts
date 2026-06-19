import { AMADEUS_HOST, integrations } from "./env";

interface TokenCache {
  token: string;
  expiresAt: number;
}
let cached: TokenCache | null = null;

/** Fetch (and cache) an Amadeus OAuth2 access token via client_credentials. */
async function getToken(): Promise<string | null> {
  if (!integrations.amadeus) return null;
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.token;

  try {
    const res = await fetch(`${AMADEUS_HOST}/v1/security/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.AMADEUS_API_KEY!,
        client_secret: process.env.AMADEUS_API_SECRET!,
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token: string; expires_in: number };
    cached = {
      token: json.access_token,
      expiresAt: Date.now() + json.expires_in * 1000,
    };
    return cached.token;
  } catch {
    return null;
  }
}

/** Authenticated GET against the Amadeus API. Returns null on any failure. */
export async function amadeusGet<T = unknown>(
  path: string,
  params: Record<string, string | number | boolean>
): Promise<T | null> {
  const token = await getToken();
  if (!token) return null;

  const url = new URL(`${AMADEUS_HOST}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      // Amadeus offers change slowly; allow Next to cache for 2h per the spec.
      next: { revalidate: 60 * 60 * 2 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
