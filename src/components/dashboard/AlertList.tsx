"use client";

import { useState } from "react";
import type { AlertRow } from "@/lib/data/alerts";
import { getDestination } from "@/lib/destinations";
import { formatUSD } from "@/lib/utils";
import { Bell, Trash2 } from "lucide-react";

export function AlertList({ initial }: { initial: AlertRow[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(id: string) {
    setBusy(id);
    const res = await fetch(`/api/alerts?id=${id}`, { method: "DELETE" });
    if (res.ok) setRows((r) => r.filter((x) => x.id !== id));
    setBusy(null);
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-card/60 p-8 text-center">
        <Bell className="mx-auto h-8 w-8 text-muted" />
        <p className="mt-3 text-sm text-muted">
          No price alerts yet. We&apos;ll email you when a saved trip drops below
          your threshold.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {rows.map((row) => {
        const dest = row.destination_iata ? getDestination(row.destination_iata) : null;
        return (
          <li
            key={row.id}
            className="flex items-center justify-between rounded-xl border border-line bg-card px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4 text-brand" />
              <div>
                <p className="text-sm font-medium text-ink">
                  {dest ? `${dest.city}, ${dest.country}` : "Saved trip"}
                </p>
                <p className="text-xs text-muted">
                  Alert under{" "}
                  {row.alert_threshold ? formatUSD(row.alert_threshold) : "—"}
                  {row.last_checked_price
                    ? ` · last seen ${formatUSD(row.last_checked_price)}`
                    : ""}
                </p>
              </div>
            </div>
            <button
              onClick={() => remove(row.id)}
              disabled={busy === row.id}
              className="rounded-lg p-2 text-muted hover:bg-sand hover:text-red-600"
              aria-label="Delete alert"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
