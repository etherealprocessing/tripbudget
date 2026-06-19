import { NextResponse } from "next/server";

/**
 * Guard a cron route. Vercel Cron sends `Authorization: Bearer ${CRON_SECRET}`
 * when CRON_SECRET is set. If no secret is configured we allow the call (dev).
 * Returns a NextResponse to short-circuit on failure, or null to proceed.
 */
export function authorizeCron(req: Request): NextResponse | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) return null; // unsecured in dev / when not configured
  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
