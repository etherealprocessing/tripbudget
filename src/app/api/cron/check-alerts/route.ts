import { NextResponse } from "next/server";
import { authorizeCron } from "@/lib/cron";
import { listActiveAlerts, updateAlertPrice } from "@/lib/data/alerts";
import { getSearchById } from "@/lib/data/searches";
import { performSearch } from "@/lib/search";
import type { SearchInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/check-alerts — re-prices each active alert's saved search and
 * records the latest price (and which alerts crossed their threshold). Email
 * delivery is a TODO hook; wire an email provider to notify on `triggered`.
 */
export async function GET(req: Request) {
  const denied = authorizeCron(req);
  if (denied) return denied;

  const alerts = await listActiveAlerts();
  let checked = 0;
  const triggered: string[] = [];

  for (const alert of alerts) {
    if (!alert.search_id || !alert.destination_iata) continue;
    const row = await getSearchById(alert.search_id);
    if (!row) continue;

    const input: SearchInput = {
      origin: row.origin,
      totalBudget: row.total_budget,
      nights: row.nights,
      dateRangeStart: row.date_range_start,
      dateRangeEnd: row.date_range_end,
      vibe: row.vibe as SearchInput["vibe"],
      includeRentalCar: row.include_rental_car,
      travelers: row.travelers ?? 1,
    };

    const { options } = await performSearch(input, { skipCache: true });
    const match = options.find((o) => o.destination.iata === alert.destination_iata);
    if (!match) continue;

    await updateAlertPrice(alert.id, match.costs.total);
    checked++;
    if (alert.alert_threshold != null && match.costs.total <= alert.alert_threshold) {
      triggered.push(alert.id);
    }
  }

  return NextResponse.json({ ok: true, checked, triggered });
}
