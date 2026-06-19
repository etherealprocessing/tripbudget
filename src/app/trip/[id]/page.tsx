import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { computeTripById } from "@/lib/tripBudgetEngine";
import { formatUSD, formatUSDPrecise, formatDateRange, cn } from "@/lib/utils";
import { SourceBadge } from "@/components/trip/SourceBadge";
import { AdSlot } from "@/components/ads/AdSlot";
import {
  Plane,
  Hotel,
  Utensils,
  Car,
  ArrowUpRight,
  ArrowLeft,
  Star,
  CalendarDays,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const trip = await computeTripById(params.id);
  if (!trip) return { title: "Trip not found" };
  return {
    title: `${trip.destination.city} for ${formatUSD(trip.costs.total)} all-in`,
    description: `A ${trip.nights}-night ${trip.destination.city} trip with flights, hotel, and daily spend — all in for about ${formatUSD(
      trip.costs.total
    )}.`,
  };
}

export default async function TripDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const trip = await computeTripById(params.id);
  if (!trip) notFound();

  const { destination: d, costs } = trip;
  const under = trip.underBudget >= 0;

  const lines = [
    { icon: Plane, label: "Round-trip flights", sub: `${trip.flightCarrier} · round trip${trip.travelers > 1 ? ` × ${trip.travelers}` : ""}`, amount: costs.flightTotal, source: trip.sources.flights },
    { icon: Hotel, label: trip.hotelName, sub: `${formatUSD(costs.hotelNightly)}/night × ${trip.nights} nights${costs.rooms > 1 ? ` × ${costs.rooms} rooms` : ""}`, amount: costs.hotelTotal, source: trip.sources.hotels },
    { icon: Utensils, label: "Daily spend", sub: `${formatUSD(costs.dailySpend)}/day × ${trip.nights} days${trip.travelers > 1 ? ` × ${trip.travelers}` : ""}`, amount: costs.dailySpendTotal, source: trip.sources.dailySpend },
  ];
  if (costs.rentalCarTotal > 0) {
    lines.push({ icon: Car, label: "Rental car", sub: `${formatUSD(costs.rentalCarDaily)}/day × ${trip.nights} days`, amount: costs.rentalCarTotal, source: "mock" });
  }

  return (
    <div className="container-page py-10">
      <Link href="/results" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" /> Back to results
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Main */}
        <div>
          <div className="flex items-center gap-2 text-sm text-muted">
            <span aria-hidden className="text-2xl">{d.emoji}</span>
            <span>{d.country} · {d.region}</span>
          </div>
          <h1 className="mt-2 font-display text-4xl text-brand sm:text-5xl">{d.city}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-ink/75">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-muted" />
              {formatDateRange(trip.departDate, trip.returnDate)} · {trip.nights} nights ·{" "}
              {trip.travelers} {trip.travelers === 1 ? "traveler" : "travelers"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden>{trip.weather.icon}</span>
              {trip.weather.condition}, {trip.weather.highF}° / {trip.weather.lowF}°
            </span>
          </div>

          {/* Breakdown */}
          <div className="mt-8 rounded-2xl border border-line bg-card p-6 shadow-card">
            <h2 className="font-display text-xl text-brand">What&apos;s in the estimate</h2>
            <div className="mt-3 divide-y divide-line/70">
              {lines.map((l, i) => (
                <div key={i} className="flex items-center justify-between gap-4 py-3.5">
                  <span className="flex items-start gap-3">
                    <l.icon className="mt-0.5 h-5 w-5 shrink-0 text-muted" />
                    <span>
                      <span className="block text-ink">{l.label}</span>
                      <span className="block text-xs text-muted">{l.sub}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <SourceBadge source={l.source} />
                    <span className="price-num w-24 text-right text-ink">
                      {formatUSDPrecise(l.amount)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
              <span className="font-display text-lg text-brand">All-in total</span>
              <span className="price-num text-2xl font-semibold text-ink">
                {formatUSD(costs.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-1.5 text-sm text-muted">
            {Array.from({ length: trip.hotelStars }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-sun text-sun" />
            ))}
            <span>{trip.hotelStars}-star base hotel · {trip.hotelName}</span>
          </div>

          <div className="mt-8">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DETAIL} label="Sponsored" />
          </div>
        </div>

        {/* Booking panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-card p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              All-in · {trip.nights} nights ·{" "}
              {trip.travelers} {trip.travelers === 1 ? "traveler" : "travelers"}
            </p>
            <div className="mt-1 price-num text-4xl font-semibold text-ink">
              {formatUSD(costs.total)}
            </div>
            <span
              className={cn(
                "mt-2 inline-block price-num rounded-full px-2.5 py-1 text-xs font-semibold",
                under ? "bg-sun/20 text-sun-dark" : "bg-red-50 text-red-600"
              )}
            >
              {under
                ? `${formatUSD(trip.underBudget)} under your ${formatUSD(trip.budget)} budget`
                : `${formatUSD(Math.abs(trip.underBudget))} over budget`}
            </span>

            <div className="mt-5 space-y-2">
              <a href={trip.links.flight} target="_blank" rel="sponsored nofollow noopener" className="btn-primary w-full">
                Book flights <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href={trip.links.hotel} target="_blank" rel="sponsored nofollow noopener" className="btn-ghost w-full">
                Book hotel <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href={trip.links.car} target="_blank" rel="sponsored nofollow noopener" className="btn-ghost w-full">
                Rent a car <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-4 text-center text-[11px] text-muted">
              Booking happens on our partners&apos; sites. We may earn a
              commission — your price is unchanged.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
