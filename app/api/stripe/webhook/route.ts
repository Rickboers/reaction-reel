import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/pricing";
import { supabaseAdmin } from "@/lib/supabase/server";

// Optional: saves every sale in Supabase so buyers can sign in with their email.
// Stripe > Developers > Webhooks > add https://yourdomain.com/api/stripe/webhook with the event checkout.session.completed
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const db = supabaseAdmin();
  if (!stripe || !secret || !db) return NextResponse.json({ error: "Webhook is not set up" }, { status: 501 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  // async_payment_succeeded is for slow payment methods (bank transfers), if you turn those on.
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const email = (s.customer_details?.email ?? s.customer_email)?.toLowerCase();
    if (s.metadata?.app === "reaction-reel" && s.payment_status === "paid" && email) {
      let userId = s.client_reference_id;
      if (!userId) {
        const { data } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
        userId = data?.id ?? null;
      }
      const { error } = await db.from("purchases").upsert(
        { user_id: userId, email, stripe_session_id: s.id, amount: s.amount_total, currency: s.currency, tier: Number(s.metadata.tier ?? 0) },
        { onConflict: "stripe_session_id" }
      );
      // Not saved? Answer with an error so Stripe sends it again.
      if (error) return NextResponse.json({ error: "Could not save the purchase" }, { status: 500 });
      // TODO: send a welcome email, or handle charge.refunded to take access away.
    }
  }
  return NextResponse.json({ received: true });
}
