import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  if (supabase) {
    await supabase
      .from("email_captures")
      .upsert(
        { email: parsed.data.email },
        { onConflict: "email", ignoreDuplicates: true }
      )
      .select();
  }

  // Always return success — don't leak whether Supabase is configured
  return NextResponse.json({ ok: true });
}
