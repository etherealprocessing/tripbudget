import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { setSubscription, setSubscriptionByCustomerId } from "@/lib/data/users";

export const runtime = "nodejs";

/** Read the period end from a subscription (location varies by API version). */
function subscriptionEndDate(sub: Stripe.Subscription): string | null {
  const top = (sub as unknown as { current_period_end?: number }).current_period_end;
  const item = sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined;
  const epoch = top ?? item?.current_period_end;
  return epoch ? new Date(epoch * 1000).toISOString() : null;
}

/**
 * POST /api/stripe/webhook — keeps Supabase subscription state in sync with
 * Stripe. Configure the endpoint secret as STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig!, secret);
  } catch (err) {
    console.error("webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const email =
          session.metadata?.email ?? session.customer_details?.email ?? undefined;
        const customerId =
          typeof session.customer === "string" ? session.customer : undefined;
        if (email) {
          await setSubscription(email, {
            tier: "pro",
            status: "active",
            stripeCustomerId: customerId,
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === "string" ? sub.customer : "";
        const active = sub.status === "active" || sub.status === "trialing";
        await setSubscriptionByCustomerId(customerId, {
          tier: active ? "pro" : "free",
          status: sub.status,
          endDate: subscriptionEndDate(sub),
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === "string" ? sub.customer : "";
        await setSubscriptionByCustomerId(customerId, {
          tier: "free",
          status: "canceled",
        });
        break;
      }
    }
  } catch (err) {
    console.error("webhook handler error", err);
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
