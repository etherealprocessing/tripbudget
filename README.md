# TripBudget

**Budget-first travel planning.** Tell TripBudget your all-in budget, home airport,
trip length, travel window, and a vibe — it ranks real trips (round-trip flights +
hotel + daily spend + optional rental car) that actually fit your number.

Unlike search-first tools (Google Flights, Kayak, Skyscanner), TripBudget is
**constraint-first**: the budget is the input, the trips are the output.

---

## Key idea: it runs with zero API keys

Every external integration sits behind a provider abstraction with a deterministic
**mock fallback**. With no keys configured, the whole app runs and demos end-to-end
on realistic estimated data. Add a key and that provider flips to live data — no code
changes. Each price is labeled **Live** or **Est.** in the UI.

| Integration | Live with… | Without keys |
| --- | --- | --- |
| Flights | `AMADEUS_*` (then Travelpayouts fallback) | Deterministic estimate |
| Hotels | `AMADEUS_*` | Deterministic estimate |
| Daily spend | Apify + Supabase cache | Static seed (`src/data/dailySpend.ts`) |
| Rental cars | — (affiliate-only) | Region-based estimate |
| Weather | — | Latitude/season climate model |
| Auth | `GOOGLE_*` + `NEXTAUTH_SECRET` | Sign-in hidden |
| Persistence | `SUPABASE_*` | Search works; saves/alerts no-op |
| Payments | `STRIPE_*` | Upgrade button reports "not configured" |
| Ads / Analytics | `NEXT_PUBLIC_ADSENSE_*`, `NEXT_PUBLIC_GA_ID` | Dev placeholders / nothing |

---

## Quick start

```bash
npm install
cp .env.local.example .env.local   # optional — app runs without it
npm run dev                        # http://localhost:3000
```

Try a search from the homepage, or jump straight to results:

```
/results?origin=IAH&totalBudget=1500&nights=7&vibe=tropical&dateRangeStart=2026-07-01&dateRangeEnd=2026-12-31&includeRentalCar=false
```

---

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** (custom "Minimal Tropical" design system)
- **NextAuth** (Google OAuth) · **Supabase** (Postgres) · **Stripe** (subscriptions)
- **@react-pdf/renderer** (branded PDF reports) · **react-markdown** (MDX-style blog)
- Deployed on **Vercel** (incl. Cron)

---

## Architecture

```
src/
  app/                       # routes (App Router)
    page.tsx                 # landing + budget search form
    results/                 # SSR ranked results (Suspense streaming)
    trip/[id]/               # stateless trip detail (id encodes the inputs)
    subscribe/               # pricing + Stripe checkout
    dashboard/               # saved searches + price alerts (auth)
    admin/                   # owner metrics (email-gated)
    blog/                    # SEO guides from content/blog/*.md
    api/
      search/                # POST/GET search
      auth/[...nextauth]/    # NextAuth
      stripe/{checkout,webhook}/
      pdf/                   # gated PDF report (Pro)
      saved-searches/        # save/delete (tier-limited)
      alerts/                # price alerts (Pro)
      cron/{refresh-spend,check-alerts}/
  lib/
    tripBudgetEngine.ts      # the ranking engine (vibe → priced, sorted trips)
    search.ts                # engine + 2h Supabase result cache
    providers/               # flights, hotels, cars, dailySpend, weather, env
    data/                    # users, searches, alerts, metrics
    affiliate.ts             # Travelpayouts marker + UTM wrapping
    auth.ts, supabase.ts, stripe.ts, validation.ts, blog.ts
  data/dailySpend.ts         # static Numbeo seed (offline fallback)
content/blog/*.md            # 10 SEO posts
supabase/schema.sql          # database schema (run in Supabase)
```

### The engine (`lib/tripBudgetEngine.ts`)

1. Resolve the vibe to candidate destinations (de-duped, origin excluded).
2. Price each: cheapest flight window + cheapest 3★+ hotel + daily spend + optional car.
3. Compute the **all-in total**.
4. Keep only options `≤ budget`.
5. Rank by **value score** = `(budget − total) / total` (best headroom-for-money first).
6. Return the top 8.

Trip IDs are a base64url encoding of the inputs, so `/trip/[id]` and the PDF route
rebuild any option statelessly — no DB read required.

---

## Setting up the integrations

### Supabase
1. Create a project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL editor.
3. Copy the URL, anon key, and service-role key into `.env.local`.

### Google OAuth (NextAuth)
1. Create an OAuth client (Web application) in Google Cloud Console.
2. Redirect URI: `http://localhost:3000/api/auth/callback/google` (and your prod URL).
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.

### Amadeus
1. Sign up at developers.amadeus.com, create a **Self-Service** app.
2. Set `AMADEUS_API_KEY` / `AMADEUS_API_SECRET` (test env by default).

### Stripe
1. Create a **recurring $1.99/mo price**; put its ID in `STRIPE_PRICE_ID_MONTHLY`.
2. Add `STRIPE_SECRET_KEY`. Create a webhook to `/api/stripe/webhook` for
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`; set `STRIPE_WEBHOOK_SECRET`.
3. Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

### Travelpayouts (affiliate)
Set `TRAVELPAYOUTS_MARKER` so every "Book" link carries your affiliate marker, and
`TRAVELPAYOUTS_TOKEN` to enable the flight-price fallback.

### Cron (Vercel)
[`vercel.json`](./vercel.json) schedules a weekly daily-spend refresh and a daily
alert check. Set `CRON_SECRET` and Vercel will send it as a bearer token.

---

## Scripts

```bash
npm run dev     # dev server
npm run build   # production build
npm start       # serve the build
npm run lint    # eslint
```

## Deploy

Push to GitHub and import into Vercel. Add the env vars from `.env.local.example`
in the Vercel project settings. Set `NEXT_PUBLIC_APP_URL` and `NEXTAUTH_URL` to your
production domain. The build needs no keys, so previews work immediately.

---

## Monetization (built in)

1. **Affiliate commissions** — every Book link routes through Travelpayouts with your
   marker + UTM attribution (primary, zero user friction).
2. **Pro subscription ($1.99/mo)** — PDF export, 10 saved searches, price alerts.
3. **AdSense** — below-the-fold slots only, never in the core search flow.

See `/admin` (owner-only) for MRR, users, search volume, and an affiliate revenue
projection.
