import { NextResponse } from "next/server";
import { getStripe, PRICE_MONTHLY } from "@/lib/stripe";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/** POST /api/stripe/checkout — start a Stripe Checkout subscription session. */
export async function POST() {
  const stripe = getStripe();
  if (!stripe || !PRICE_MONTHLY) {
    return NextResponse.json(
      { error: "Billing is not configured yet." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: PRICE_MONTHLY, quantity: 1 }],
      customer_email: user.email,
      client_reference_id: user.id,
      metadata: { email: user.email },
      subscription_data: { metadata: { email: user.email } },
      allow_promotion_codes: true,
      success_url: `${APP_URL}/dashboard?upgraded=1`,
      cancel_url: `${APP_URL}/subscribe?canceled=1`,
    });
    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    console.error("checkout error", err);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
