import { NextResponse } from "next/server";
import { authorizeCron } from "@/lib/cron";
import { refreshDailySpendCache } from "@/lib/providers/numbeoRefresh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/refresh-spend — weekly refresh of the daily-spend cache from
 * Numbeo (via Apify), persisted to Supabase. Scheduled in vercel.json.
 */
export async function GET(req: Request) {
  const denied = authorizeCron(req);
  if (denied) return denied;

  const result = await refreshDailySpendCache();
  return NextResponse.json({ ok: true, ...result });
}
