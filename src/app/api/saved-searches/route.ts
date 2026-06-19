import { NextResponse } from "next/server";
import { searchInputSchema } from "@/lib/validation";
import { performSearch } from "@/lib/search";
import { getCurrentUser } from "@/lib/auth";
import {
  insertSavedSearch,
  countSavedSearches,
  deleteSearch,
} from "@/lib/data/searches";
import { isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";

const FREE_LIMIT = 3;
const PRO_LIMIT = 10;

/** POST /api/saved-searches — save the current search (tier-limited). */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Saving requires Supabase to be configured." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = searchInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search input" }, { status: 422 });
  }

  const isPro = user.subscriptionTier === "pro";
  const limit = isPro ? PRO_LIMIT : FREE_LIMIT;
  const current = await countSavedSearches(user.id);
  if (current >= limit) {
    return NextResponse.json(
      {
        error: isPro
          ? `You've reached the ${PRO_LIMIT}-search limit.`
          : `Free plan saves up to ${FREE_LIMIT}. Upgrade to Pro for ${PRO_LIMIT}.`,
        upgrade: !isPro,
      },
      { status: 403 }
    );
  }

  const { options } = await performSearch(parsed.data, { userId: user.id });
  const row = await insertSavedSearch(parsed.data, options, user.id);
  return NextResponse.json({ id: row?.id, saved: current + 1, limit });
}

/** DELETE /api/saved-searches?id=... — remove a saved search. */
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteSearch(id, user.id);
  return NextResponse.json({ ok: true });
}
