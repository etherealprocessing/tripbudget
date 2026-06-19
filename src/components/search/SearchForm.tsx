"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OriginAutocomplete } from "./OriginAutocomplete";
import { VIBES } from "@/lib/destinations";
import { upcomingMonths, monthStartISO, monthEndISO } from "@/lib/dates";
import type { Vibe } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Search, Car, Users, Minus, Plus } from "lucide-react";

const MAX_TRAVELERS = 12;

const MONTHS = upcomingMonths(8);
const NIGHT_PRESETS = [4, 7, 9, 14];
const BUDGET_CHIPS = [1500, 2000, 2500, 3500];

export interface SearchFormDefaults {
  origin?: string;
  totalBudget?: number;
  nights?: number;
  startMonth?: string;
  endMonth?: string;
  vibe?: Vibe;
  includeRentalCar?: boolean;
  travelers?: number;
}

export function SearchForm({
  variant = "hero",
  defaults,
}: {
  variant?: "hero" | "compact";
  defaults?: SearchFormDefaults;
}) {
  const router = useRouter();
  const [origins, setOrigins] = useState<string[]>(
    defaults?.origin
      ? defaults.origin.split(",").map((s) => s.trim()).filter(Boolean)
      : ["IAH"]
  );
  const [budget, setBudget] = useState<number>(defaults?.totalBudget ?? 2200);
  const [nights, setNights] = useState<number>(defaults?.nights ?? 7);
  const [customNights, setCustomNights] = useState(
    !NIGHT_PRESETS.includes(defaults?.nights ?? 7)
  );
  const [vibe, setVibe] = useState<Vibe>(defaults?.vibe ?? "tropical");
  const [startMonth, setStartMonth] = useState(defaults?.startMonth ?? MONTHS[0].value);
  const [endMonth, setEndMonth] = useState(
    defaults?.endMonth ?? MONTHS[Math.min(5, MONTHS.length - 1)].value
  );
  const [includeRentalCar, setIncludeRentalCar] = useState(
    defaults?.includeRentalCar ?? false
  );
  const [travelers, setTravelers] = useState<number>(defaults?.travelers ?? 1);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (
      !origins.length ||
      origins.some((o) => !/^[A-Z]{3}$/.test(o.toUpperCase()))
    ) {
      setError("Select at least one departure airport.");
      return;
    }
    if (!budget || budget < 200) {
      setError("Enter a budget of at least $200.");
      return;
    }
    const start = startMonth <= endMonth ? startMonth : endMonth;
    const end = startMonth <= endMonth ? endMonth : startMonth;

    const params = new URLSearchParams({
      origin: origins.map((o) => o.toUpperCase()).join(","),
      totalBudget: String(budget),
      nights: String(nights),
      dateRangeStart: monthStartISO(start),
      dateRangeEnd: monthEndISO(end),
      vibe,
      includeRentalCar: String(includeRentalCar),
      travelers: String(travelers),
    });
    router.push(`/results?${params.toString()}`);
  }

  const compact = variant === "compact";

  return (
    <form
      onSubmit={submit}
      className={cn(
        "w-full rounded-2xl border border-line bg-card text-left shadow-card",
        compact ? "p-4" : "p-5 sm:p-6"
      )}
    >
      <div className={cn("grid gap-4", compact ? "sm:grid-cols-2" : "md:grid-cols-2")}>
        <div>
          <label htmlFor="origin" className="field-label">
            Flying from
            {origins.length < 3 && (
              <span className="ml-1 font-normal normal-case text-muted/70">
                (up to 3 airports — we pick cheapest)
              </span>
            )}
          </label>
          <OriginAutocomplete id="origin" values={origins} onChange={setOrigins} />
        </div>

        <div>
          <label htmlFor="budget" className="field-label">
            Total budget (all-in)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-muted">
              $
            </span>
            <input
              id="budget"
              type="number"
              inputMode="numeric"
              min={200}
              step={50}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="field pl-8 price-num"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {BUDGET_CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBudget(c)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  budget === c
                    ? "border-jungle bg-jungle text-white"
                    : "border-line bg-card text-muted hover:border-jungle/40"
                )}
              >
                ${c.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="field-label">Trip length</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {NIGHT_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setNights(n);
                  setCustomNights(false);
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  !customNights && nights === n
                    ? "border-jungle bg-jungle text-white"
                    : "border-line bg-card text-ink hover:border-jungle/40"
                )}
              >
                {n} nights
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCustomNights(true)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                customNights
                  ? "border-jungle bg-jungle text-white"
                  : "border-line bg-card text-ink hover:border-jungle/40"
              )}
            >
              Custom
            </button>
            {customNights && (
              <input
                type="number"
                min={2}
                max={30}
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="field w-20 px-3 py-1.5 price-num"
                aria-label="Custom nights"
              />
            )}
          </div>
        </div>

        <div>
          <label className="field-label">Travel window</label>
          <div className="flex items-center gap-2">
            <select
              value={startMonth}
              onChange={(e) => setStartMonth(e.target.value)}
              className="field"
              aria-label="Earliest month"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <span className="text-muted">→</span>
            <select
              value={endMonth}
              onChange={(e) => setEndMonth(e.target.value)}
              className="field"
              aria-label="Latest month"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label className="field-label">Vibe</label>
        <div className="flex flex-wrap gap-2">
          {VIBES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVibe(v.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                vibe === v.id
                  ? "border-jungle bg-jungle text-white"
                  : "border-line bg-card text-ink hover:border-jungle/40"
              )}
              title={v.blurb}
            >
              <span aria-hidden>{v.emoji}</span>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Travelers stepper */}
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5">
            <Users className="h-4 w-4 text-muted" />
            <span className="hidden text-sm font-medium text-ink sm:inline">Travelers</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                disabled={travelers <= 1}
                aria-label="Fewer travelers"
                className="grid h-6 w-6 place-items-center rounded-full border border-line text-ink transition-colors hover:border-jungle/40 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span
                className="price-num w-6 text-center text-sm font-semibold text-ink"
                aria-live="polite"
              >
                {travelers}
              </span>
              <button
                type="button"
                onClick={() => setTravelers((n) => Math.min(MAX_TRAVELERS, n + 1))}
                disabled={travelers >= MAX_TRAVELERS}
                aria-label="More travelers"
                className="grid h-6 w-6 place-items-center rounded-full border border-line text-ink transition-colors hover:border-jungle/40 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Rental car toggle */}
          <button
            type="button"
            onClick={() => setIncludeRentalCar((v) => !v)}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors",
            includeRentalCar
              ? "border-jungle bg-jungle-50 text-brand"
              : "border-line bg-card text-muted hover:border-jungle/40"
          )}
          aria-pressed={includeRentalCar}
        >
          <Car className="h-4 w-4" />
          {includeRentalCar ? "Rental car included (~$45/day)" : "Add a rental car?"}
          <span
            className={cn(
              "ml-1 inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
              includeRentalCar ? "bg-jungle" : "bg-line"
            )}
          >
            <span
              className={cn(
                "h-4 w-4 rounded-full bg-card transition-transform",
                includeRentalCar && "translate-x-4"
              )}
            />
          </span>
          </button>
        </div>

        <button type="submit" className="btn-primary w-full sm:w-auto">
          <Search className="h-4 w-4" />
          Find trips in my budget
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </form>
  );
}
