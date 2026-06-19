"use client";

import Link from "next/link";
import type { TripOption } from "@/lib/types";
import { formatUSD, formatUSDPrecise, formatDateRange, cn } from "@/lib/utils";
import { SourceBadge } from "./SourceBadge";
import { trackEvent } from "@/lib/analytics";
import { Plane, Hotel, Utensils, Car, ArrowUpRight } from "lucide-react";

function CostRow({
  icon: Icon,
  label,
  sub,
  amount,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  sub?: string;
  amount: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="flex items-center gap-2.5 text-sm text-ink/80">
        <Icon className="h-4 w-4 shrink-0 text-muted" />
        <span>
          {label}
          {sub && <span className="ml-1 text-xs text-muted">{sub}</span>}
        </span>
      </span>
      <span className="price-num text-sm text-ink">{formatUSDPrecise(amount)}</span>
    </div>
  );
}

export function TripCard({ trip, rank }: { trip: TripOption; rank?: number }) {
  const { destination: d, costs } = trip;
  const usedPct = Math.min(100, Math.round((costs.total / trip.budget) * 100));
  const under = trip.underBudget >= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition-shadow hover:shadow-card-hover">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-line p-5">
        <div>
          <div className="flex items-center gap-2">
            {rank != null && (
              <span className="price-num grid h-6 w-6 place-items-center rounded-full bg-jungle text-xs font-semibold text-white">
                {rank}
              </span>
            )}
            <h3 className="text-2xl leading-none text-brand">
              <span aria-hidden className="mr-1.5">{d.emoji}</span>
              {d.city}
            </h3>
          </div>
          <p className="mt-1 text-sm text-muted">
            {d.country} · {d.region}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl leading-none" aria-hidden>{trip.weather.icon}</div>
          <p className="price-num mt-1 text-xs text-muted">
            {trip.weather.highF}° / {trip.weather.lowF}°
          </p>
          <p className="text-[11px] text-muted">{trip.weather.condition}</p>
        </div>
      </div>

      {/* Hero number */}
      <div className="px-5 pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          All-in · {trip.nights} nights ·{" "}
          {trip.travelers} {trip.travelers === 1 ? "traveler" : "travelers"}
        </p>
        <div className="mt-1 flex items-end justify-between">
          <span className="price-num text-4xl font-semibold text-ink">
            {formatUSD(costs.total)}
          </span>
          <span
            className={cn(
              "price-num rounded-full px-2.5 py-1 text-xs font-semibold",
              under ? "bg-sun/20 text-sun-dark" : "bg-red-50 text-red-600"
            )}
          >
            {under
              ? `${formatUSD(trip.underBudget)} under budget`
              : `${formatUSD(Math.abs(trip.underBudget))} over`}
          </span>
        </div>
        {/* Budget usage bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sand">
          <div
            className={cn("h-full rounded-full", under ? "bg-sun" : "bg-red-400")}
            style={{ width: `${usedPct}%` }}
          />
        </div>
        <p className="mt-1.5 price-num text-[11px] text-muted">
          {usedPct}% of {formatUSD(trip.budget)} budget · {formatDateRange(trip.departDate, trip.returnDate)}
        </p>
      </div>

      {/* Breakdown */}
      <div className="divide-y divide-line/70 px-5 py-3">
        <CostRow
          icon={Plane}
          label="Flights"
          sub={`RT${trip.travelers > 1 ? ` × ${trip.travelers}` : ""} · ${trip.flightCarrier}`}
          amount={costs.flightTotal}
        />
        <CostRow
          icon={Hotel}
          label={trip.hotelName}
          sub={`${formatUSD(costs.hotelNightly)}/night × ${trip.nights}${
            costs.rooms > 1 ? ` × ${costs.rooms} rooms` : ""
          }`}
          amount={costs.hotelTotal}
        />
        <CostRow
          icon={Utensils}
          label="Daily spend"
          sub={`${formatUSD(costs.dailySpend)}/day × ${trip.nights}${
            trip.travelers > 1 ? ` × ${trip.travelers}` : ""
          }`}
          amount={costs.dailySpendTotal}
        />
        {costs.rentalCarTotal > 0 && (
          <CostRow
            icon={Car}
            label="Rental car"
            sub={`${formatUSD(costs.rentalCarDaily)}/day × ${trip.nights}`}
            amount={costs.rentalCarTotal}
          />
        )}
      </div>

      {/* Sources */}
      <div className="flex items-center gap-1.5 px-5 pb-3">
        <SourceBadge source={trip.sources.flights} />
        <SourceBadge source={trip.sources.hotels} />
        <span className="text-[10px] text-muted">pricing</span>
      </div>

      {/* Actions */}
      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-line p-4">
        <a
          href={trip.links.flight}
          target="_blank"
          rel="sponsored nofollow noopener"
          className="btn-primary col-span-2"
          onClick={() =>
            trackEvent("booking_click", {
              type: "flight",
              destination: trip.destination.iata,
              total: costs.total,
              rank,
            })
          }
        >
          Book flights <ArrowUpRight className="h-4 w-4" />
        </a>
        <a
          href={trip.links.hotel}
          target="_blank"
          rel="sponsored nofollow noopener"
          className="btn-ghost"
          onClick={() =>
            trackEvent("booking_click", {
              type: "hotel",
              destination: trip.destination.iata,
              total: costs.total,
            })
          }
        >
          Book hotel
        </a>
        {costs.rentalCarTotal > 0 ? (
          <a
            href={trip.links.car}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="btn-ghost"
            onClick={() =>
              trackEvent("booking_click", {
                type: "car",
                destination: trip.destination.iata,
              })
            }
          >
            Rent a car
          </a>
        ) : (
          <Link href={`/trip/${trip.id}`} className="btn-ghost">
            Trip details
          </Link>
        )}
        {costs.rentalCarTotal > 0 && (
          <Link href={`/trip/${trip.id}`} className="btn-ghost col-span-2">
            Trip details
          </Link>
        )}
      </div>
    </article>
  );
}
