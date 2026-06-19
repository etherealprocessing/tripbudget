import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createAlert, deleteAlert } from "@/lib/data/alerts";
import { isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";

/** POST /api/alerts — create a price-drop alert (Pro feature). */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (user.subscriptionTier !== "pro") {
    return NextResponse.json(
      { error: "Price alerts are a Pro feature.", upgrade: true },
      { status: 403 }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    searchId?: string;
    destinationIata?: string;
    threshold?: number;
    lastPrice?: number;
  };

  const alert = await createAlert({
    userId: user.id,
    searchId: body.searchId ?? null,
    destinationIata: body.destinationIata ?? null,
    threshold: body.threshold ?? null,
    lastPrice: body.lastPrice ?? null,
  });
  return NextResponse.json({ id: alert?.id });
}

/** DELETE /api/alerts?id=... — remove an alert. */
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteAlert(id, user.id);
  return NextResponse.json({ ok: true });
}
