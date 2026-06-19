import { NextResponse } from "next/server";
import { searchInputSchema } from "@/lib/validation";
import { performSearch } from "@/lib/search";
import { getCurrentUser } from "@/lib/auth";
import { renderTripReportPdf } from "@/lib/pdf/TripReport";

export const runtime = "nodejs";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/**
 * GET /api/pdf?origin=...&totalBudget=... — branded top-5 trip report.
 * Gated: Pro subscribers only (server-side check). Stateless: the report is
 * rebuilt from the query params, so no stored search row is required.
 */
export async function GET(req: Request) {
  // ── Subscription gate ──────────────────────────────────────────────
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL("/subscribe", APP_URL));
  }
  if (user.subscriptionTier !== "pro") {
    return NextResponse.redirect(new URL("/subscribe?gate=pdf", APP_URL));
  }

  const { searchParams } = new URL(req.url);
  const parsed = searchInputSchema.safeParse({
    origin: searchParams.get("origin"),
    totalBudget: searchParams.get("totalBudget"),
    nights: searchParams.get("nights"),
    dateRangeStart: searchParams.get("dateRangeStart"),
    dateRangeEnd: searchParams.get("dateRangeEnd"),
    vibe: searchParams.get("vibe"),
    includeRentalCar: searchParams.get("includeRentalCar") === "true",
    travelers: searchParams.get("travelers") ?? 1,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search input" }, { status: 422 });
  }

  try {
    const { options } = await performSearch(parsed.data, { userId: user.id });
    const buffer = await renderTripReportPdf(parsed.data, options.slice(0, 5));
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="tripbudget-report.pdf"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("pdf generation failed", err);
    return NextResponse.json({ error: "Could not generate PDF" }, { status: 500 });
  }
}
