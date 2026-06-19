# TripBudget — Project State

**Last updated:** 2026-06-19  
**Stack:** Next.js 14 App Router · TypeScript · Tailwind CSS · NextAuth.js v4 · Supabase · Stripe · @react-pdf/renderer

---

## What's built

### Core product
- Budget-first trip search — enter budget, home airport(s), nights, vibe → ranked all-in trip options
- All-in cost math: flights + hotel (per room) + daily spend + optional rental car
- Multiple departure airports (up to 3) — picks cheapest flight per destination
- Traveler count (1–12) with room math (2 travelers/room)
- Dark mode (default) with toggle, localStorage persistence, no-flash script
- Fully functional with zero API keys via deterministic mock fallbacks

### Auth
- Google OAuth via NextAuth.js v4
- User record upserted to Supabase on first sign-in
- JWT session with `id` and `subscriptionTier`
- `AuthButton` in header (sign in / avatar / sign out)

### Dashboard
- Saved searches (free: 3, Pro: 10)
- Price-drop alerts (Pro only)
- Upgrade to Pro banner for free users

### Monetization
- **Primary:** Affiliate commissions via Travelpayouts (Aviasales flights, Hotellook hotels, DiscoverCars)
- UTM + marker on every outbound booking link
- GA4 `booking_click` events on every Book button
- **Secondary:** Stripe subscriptions ($1.99/mo Pro)
- **Building:** Email list capture (homepage + results)
- **Future:** Display ads (AdSense → Mediavine at 50k sessions/mo)

### Admin dashboard (`/admin`)
- Gated by `ADMIN_EMAIL` env var
- Metrics: users, Pro count, MRR, searches (30d / all-time), saved searches, active alerts, email list size
- Estimated affiliate revenue (4% booking rate × $70 avg commission)
- Revenue model table: affiliate / ads / Pro / email at 1k / 5k / 20k searches/mo

### Infrastructure
- Supabase cache: 2h TTL on search results (avoids re-hitting APIs)
- Vercel Cron: weekly Numbeo spend refresh + daily price-alert check
- `integrations` object in `env.ts`: every provider has a live/mock toggle keyed on env vars
- Stateless trip IDs: `base64url({o,d,dep,n,b,c,t})` — `/trip/[id]` rebuilds without DB read
- PDF export via `@react-pdf/renderer` (Pro gate)
- SEO: `sitemap.ts`, `robots.ts`, OG tags, metadata on all pages

### UI
- "Minimal Tropical" design system with CSS variable dark/light tokens
- Responsive header with mobile hamburger nav
- Search form: multi-airport chips, budget chips, vibe pills, night presets, month range, travelers stepper, rental car toggle
- Trip cards with cost breakdown, budget bar, weather, sources badge, booking links
- Blog/guides section with MDX

---

## What needs manual configuration

### Required for auth (Google OAuth)
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXTAUTH_SECRET=<random 32-char string>
NEXTAUTH_URL=https://yourdomain.com
```
**Setup:** Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID  
Authorized redirect URI: `https://yourdomain.com/api/auth/callback/google`  
For local dev: `http://localhost:3000/api/auth/callback/google`

### Required for database (Supabase)
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```
**Setup:** Create project at supabase.com → Settings → API  
Run `supabase/schema.sql` in the SQL editor (safe to re-run, idempotent)

### Required for payments (Stripe)
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```
**Setup:** Create a $1.99/mo recurring product in Stripe → copy Price ID  
Webhook endpoint: `https://yourdomain.com/api/stripe/webhook`  
Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### Required for live flight/hotel prices (Travelpayouts)
```
TRAVELPAYOUTS_TOKEN=...
TRAVELPAYOUTS_MARKER=...   # your affiliate marker (numeric)
```
**Setup:** travelpayouts.com → API → Data API token + affiliate marker

### Optional: live flight prices (Amadeus)
```
AMADEUS_API_KEY=...
AMADEUS_API_SECRET=...
AMADEUS_HOSTNAME=production   # omit for test environment
```

### Optional: live daily spend data (Apify + Numbeo)
```
APIFY_API_TOKEN=...
```

### Required for admin dashboard
```
ADMIN_EMAIL=your@email.com
```

### Required for analytics
```
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

### Required for AdSense
```
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
```

### App URL
```
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## Revenue model (projections)

| Stream | 1k searches/mo | 5k searches/mo | 20k searches/mo |
|---|---|---|---|
| Affiliate (4% × $70) | $2,800 | $14,000 | $56,000 |
| Display ads ($4 RPM) | $8 | $40 | $160 |
| Pro subscriptions (2% × $1.99) | ~$40 | ~$200 | ~$800 |
| **Total** | **~$2,848** | **~$14,240** | **~$56,960** |

**Key levers:**
1. Organic SEO — destination + budget keyword pages (e.g. "cheap tropical trips from Houston under $2000")
2. Email list — capture now, re-engage with weekly deal emails
3. Affiliate CTR — better booking button UX, A/B test placement
4. Exit story: recurring traffic + owned email list + search data + affiliate revenue = acquirable SaaS asset

---

## Deployment (Vercel)

```bash
npm i -g vercel
vercel link
vercel env pull .env.local    # pulls existing env vars from Vercel project
vercel deploy --prod
```

Set all env vars above in Vercel project settings before first deploy.

Add cron jobs in `vercel.json`:
```json
{
  "crons": [
    { "path": "/api/cron/refresh-spend", "schedule": "0 3 * * 1" },
    { "path": "/api/cron/check-alerts", "schedule": "0 8 * * *" }
  ]
}
```

---

## Next best steps

1. **Get live** — add Google OAuth keys + Supabase to Vercel env vars → deploy
2. **SEO pages** — `/destinations/[slug]` static pages for top 20 destinations (keyword traffic)
3. **Email sequences** — integrate Resend or SendGrid; weekly deal digest to captured emails
4. **Nearby airports** — "Also check EWR, LGA" suggestion when user picks JFK
5. **Destination discovery** — "Cheap trips from [your airport]" landing pages
6. **A/B test** booking button placement (above the fold vs current)
7. **Mobile app** — PWA manifest already compatible; add `manifest.json` for installability
8. **Mediavine** — target 50k sessions/mo then apply for premium ad network (~10× RPM vs AdSense)
