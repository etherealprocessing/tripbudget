"use client";

import { useState } from "react";
import Link from "next/link";
import type { SearchRow } from "@/lib/data/searches";
import { vibeMeta } from "@/lib/destinations";
import { airportLabel } from "@/lib/airports";
import { formatDateRange, formatUSD } from "@/lib/utils";
import { Trash2, ArrowRight, Bookmark } from "lucide-react";

function resultsHref(row: SearchRow): string {
  const p = new URLSearchParams({
    origin: row.origin,
    totalBudget: String(row.total_budget),
    nights: String(row.nights),
    dateRangeStart: row.date_range_start,
    dateRangeEnd: row.date_range_end,
    vibe: row.vibe,
    includeRentalCar: String(row.include_rental_car),
    travelers: String(row.travelers ?? 1),
  });
  return `/results?${p.toString()}`;
}

export function SavedSearchList({ initial }: { initial: SearchRow[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(id: string) {
    setBusy(id);
    const res = await fetch(`/api/saved-searches?id=${id}`, { method: "DELETE" });
    if (res.ok) setRows((r) => r.filter((x) => x.id !== id));
    setBusy(null);
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-card/60 p-8 text-center">
        <Bookmark className="mx-auto h-8 w-8 text-muted" />
        <p className="mt-3 text-sm text-muted">
          No saved searches yet. Run a search and tap{" "}
          <span className="font-medium text-ink">Save search</span> to keep it here.
        </p>
        <Link href="/results" className="btn-primary mt-4">
          Start a search
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {rows.map((row) => {
        const vibe = vibeMeta(row.vibe as never);
        const topCount = row.results?.length ?? 0;
        return (
          <li
            key={row.id}
            className="rounded-2xl border border-line bg-card p-5 shadow-card"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {vibe.emoji} {vibe.label} · {row.nights} nights
                </p>
                <h3 className="mt-1 font-display text-lg text-brand">
                  {airportLabel(row.origin)} · {formatUSD(row.total_budget)}
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDateRange(row.date_range_start, row.date_range_end)}
                  {topCount > 0 ? ` · ${topCount} matches saved` : ""}
                </p>
              </div>
              <button
                onClick={() => remove(row.id)}
                disabled={busy === row.id}
                className="rounded-lg p-2 text-muted hover:bg-sand hover:text-red-600"
                aria-label="Delete saved search"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <Link
              href={resultsHref(row)}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              View results <ArrowRight className="h-4 w-4" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
