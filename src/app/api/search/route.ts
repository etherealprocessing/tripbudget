import { NextResponse } from "next/server";
import { searchInputSchema } from "@/lib/validation";
import { performSearch } from "@/lib/search";

export const runtime = "nodejs";

/** POST /api/search — body: SearchInput JSON. Returns a SearchResult. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = searchInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search input", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  try {
    const result = await performSearch(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("search failed", err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}

/** GET /api/search?origin=IAH&totalBudget=1800&... — convenience for widgets. */
export async function GET(req: Request) {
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
    return NextResponse.json(
      { error: "Invalid search input", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }
  const result = await performSearch(parsed.data);
  return NextResponse.json(result);
}
