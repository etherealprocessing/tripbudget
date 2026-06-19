"use client";

import { useState, useRef, useEffect } from "react";
import { AIRPORTS } from "@/lib/airports";
import { Plane, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  values: string[]; // array of IATA codes
  onChange: (values: string[]) => void;
  max?: number;
  id?: string;
}

/** Multi-airport departure selector. Supports up to `max` chips (default 3). */
export function OriginAutocomplete({ values, onChange, max = 3, id }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const q = query.trim().toLowerCase();
  const matches = (
    q
      ? AIRPORTS.filter(
          (a) =>
            !values.includes(a.iata) &&
            (a.iata.toLowerCase().includes(q) ||
              a.city.toLowerCase().includes(q) ||
              a.name.toLowerCase().includes(q))
        )
      : AIRPORTS.filter((a) => !values.includes(a.iata))
  ).slice(0, 6);

  function add(iata: string) {
    if (!values.includes(iata) && values.length < max) {
      onChange([...values, iata]);
    }
    setQuery("");
    setOpen(false);
    setActive(0);
    inputRef.current?.focus();
  }

  function remove(iata: string) {
    onChange(values.filter((v) => v !== iata));
  }

  const canAdd = values.length < max;

  return (
    <div className="relative" ref={wrapRef}>
      <div
        className="field flex min-h-[46px] cursor-text flex-wrap gap-1.5 px-3 py-2"
        onClick={() => inputRef.current?.focus()}
      >
        {values.map((iata) => (
          <span
            key={iata}
            className="inline-flex items-center gap-1 rounded-full bg-jungle px-2.5 py-0.5 text-xs font-semibold text-white"
          >
            <Plane className="h-3 w-3 opacity-70" />
            {iata}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                remove(iata);
              }}
              aria-label={`Remove ${iata}`}
              className="ml-0.5 rounded-full p-0.5 hover:bg-white/20"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {canAdd ? (
          <input
            ref={inputRef}
            id={id}
            type="text"
            autoComplete="off"
            className="min-w-[120px] flex-1 bg-transparent text-sm uppercase outline-none placeholder:normal-case placeholder:text-muted/60"
            placeholder={values.length === 0 ? "City or airport (e.g. IAH)" : "Add another…"}
            value={query}
            onChange={(e) => {
              const v = e.target.value;
              setQuery(v);
              setOpen(true);
              setActive(0);
              // Auto-select on exact 3-letter match
              if (/^[A-Za-z]{3}$/.test(v.trim())) add(v.trim().toUpperCase());
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !query && values.length > 0) {
                remove(values[values.length - 1]);
                return;
              }
              if (!open) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, matches.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && matches[active]) {
                e.preventDefault();
                add(matches[active].iata);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
          />
        ) : (
          <span className="self-center text-xs text-muted">max {max}</span>
        )}
      </div>

      {open && matches.length > 0 && canAdd && (
        <ul className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-line bg-card shadow-card">
          {matches.map((a, i) => (
            <li key={a.iata}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => add(a.iata)}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm",
                  i === active ? "bg-jungle-50" : "bg-card"
                )}
              >
                <span>
                  <span className="font-medium text-ink">{a.city}</span>
                  <span className="ml-2 text-muted">{a.name}</span>
                </span>
                <span className="price-num rounded bg-sand px-1.5 py-0.5 text-xs font-semibold text-brand">
                  {a.iata}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
