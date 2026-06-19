import Link from "next/link";
import type { SearchInput } from "@/lib/types";
import { performSearch } from "@/lib/search";
import { getCurrentUser } from "@/lib/auth";
import { TripCard } from "./TripCard";
import { AdSlot } from "@/components/ads/AdSlot";
import { SearchX } from "lucide-react";

/**
 * Async server component: runs the budget search and renders ranked cards.
 * Rendered inside a <Suspense> boundary so the page streams a skeleton first.
 */
export async function ResultsList({ input }: { input: SearchInput }) {
  const user = await getCurrentUser();
  const { options } = await performSearch(input, { userId: user?.id });

  if (options.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-card p-10 text-center shadow-card">
        <SearchX className="mx-auto h-10 w-10 text-muted" />
        <h2 className="mt-4 font-display text-2xl text-brand">
          Nothing fit this budget — yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">
          No trips for this vibe came in under{" "}
          <span className="price-num font-semibold">${input.totalBudget.toLocaleString()}</span>.
          Try bumping the budget, shortening the trip, or widening your travel
          window.
        </p>
        <Link href="/" className="btn-primary mt-6">
          Adjust your search
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {options.map((trip, i) => (
          <TripCard key={trip.id} trip={trip} rank={i + 1} />
        ))}
      </div>

      {/* Below-the-fold ad, out of the core flow */}
      <div className="my-10">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULTS} label="Sponsored" />
      </div>

      <p className="text-center text-xs text-muted">
        All figures are all-in estimates (round-trip flights + hotel + daily
        spend{input.includeRentalCar ? " + rental car" : ""}). Final prices are
        set by the booking provider.
      </p>
    </>
  );
}
