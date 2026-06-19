"use client";

import { useState } from "react";
import { SearchForm } from "./SearchForm";
import type { SearchInput } from "@/lib/types";
import { SlidersHorizontal, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Collapsible "edit your search" panel shown above results. */
export function EditSearchBar({ input }: { input: SearchInput }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen((v) => !v)}
        className="btn-ghost"
        aria-expanded={open}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Edit search
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-3 animate-fade-up">
          <SearchForm
            variant="compact"
            defaults={{
              origin: input.origin,
              totalBudget: input.totalBudget,
              nights: input.nights,
              startMonth: input.dateRangeStart.slice(0, 7),
              endMonth: input.dateRangeEnd.slice(0, 7),
              vibe: input.vibe,
              includeRentalCar: input.includeRentalCar,
              travelers: input.travelers,
            }}
          />
        </div>
      )}
    </div>
  );
}
