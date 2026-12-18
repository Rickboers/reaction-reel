import { NextResponse } from "next/server";
import { site } from "@/site.config";
import { stripe, currentTier } from "@/lib/pricing";
import { getAccount } from "@/lib/access";
import { accessReady } from "@/lib/auth";

// Creates a Stripe Checkout at the current price on the ladder. No Stripe products needed.
export async function POST() {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe is not set up yet: add STRIPE_SECRET_KEY to your env." }, { status: 400 });
  }
  // Never take money before buyers can get their key.
  if (!accessReady()) {
    return NextResponse.json({ error: "Set ACCESS_SECRET in your env before you sell." }, { status: 400 });
  }
  const [tier, { user }] = await Promise.all([currentTier(), getAccount()]);
  const base = site.url.replace(/\/$/, "");
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    // Signed in? Tie the sale to their account.
    ...(user ? { customer_email: user.email, client_reference_id: user.id } : {}),
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: site.currency,
          unit_amount: Math.round(tier.price * 100),
          product_data: { name: `${site.name}: lifetime access` },
        },
      },
    ],
    metadata: { app: "reaction-reel", tier: String(tier.index) },
    success_url: `${base}/api/unlock?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/#pricing`,
  });
  return NextResponse.json({ url: session.url });
}
