import { Suspense } from "react";
import type { Metadata } from "next";
import { parseSearchParams } from "@/lib/validation";
import type { SearchInput } from "@/lib/types";
import { airportLabel } from "@/lib/airports";
import { vibeMeta } from "@/lib/destinations";
import { formatDateRange } from "@/lib/utils";
import { SearchForm } from "@/components/search/SearchForm";
import { EditSearchBar } from "@/components/search/EditSearchBar";
import { ResultsList } from "@/components/trip/ResultsList";
import { ResultsSkeleton } from "@/components/trip/ResultsSkeleton";
import { ExportPdfButton } from "@/components/trip/ExportPdfButton";
import { SaveSearchButton } from "@/components/trip/SaveSearchButton";

export const metadata: Metadata = {
  title: "Trip results",
  description: "Ranked, all-in trip options that fit your budget.",
};

type SP = Record<string, string | string[] | undefined>;

function flatten(sp: SP): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(sp)) out[k] = Array.isArray(v) ? v[0] : v;
  return out;
}

export default function ResultsPage({ searchParams }: { searchParams: SP }) {
  const parsed = parseSearchParams(flatten(searchParams));

  // No / invalid params → invite a search.
  if (!parsed.success) {
    return (
      <div className="container-page py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-4xl text-brand">Start your budget search</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink/70">
            Tell us your number and we&apos;ll rank real trips that fit it.
          </p>
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <SearchForm variant="hero" />
        </div>
      </div>
    );
  }

  const input = parsed.data as SearchInput;
  const vibe = vibeMeta(input.vibe);

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {vibe.emoji} {vibe.label} · {input.nights} nights ·{" "}
            {input.travelers} {input.travelers === 1 ? "traveler" : "travelers"}
          </p>
          <h1 className="mt-1 font-display text-3xl text-brand sm:text-4xl">
            From{" "}
            {input.origin
              .split(",")
              .map((o) => airportLabel(o.trim()))
              .join(" or ")}{" "}
            under{" "}
            <span className="price-num">${input.totalBudget.toLocaleString()}</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Travel window {formatDateRange(input.dateRangeStart, input.dateRangeEnd)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SaveSearchButton input={input} />
          <ExportPdfButton input={input} />
        </div>
      </div>

      <div className="mt-6">
        <EditSearchBar input={input} />
        <Suspense key={JSON.stringify(input)} fallback={<ResultsSkeleton />}>
          <ResultsList input={input} />
        </Suspense>
      </div>
    </div>
  );
}
