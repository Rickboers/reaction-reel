import Stripe from "stripe";
import { site } from "@/site.config";

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

let cache: { n: number; at: number } | null = null;

// Counts paid checkouts for this site in Stripe (cached for a minute).
export async function soldCount() {
  const offset = Number(process.env.SOLD_OFFSET || 0);
  if (!stripe) return offset;
  if (cache && Date.now() - cache.at < 60_000) return cache.n + offset;
  let n = 0;
  for await (const s of stripe.checkout.sessions.list({ status: "complete", limit: 100 })) {
    if (s.metadata?.app === "reaction-reel" && s.payment_status === "paid") n++;
  }
  cache = { n, at: Date.now() };
  return n + offset;
}

export function tierFor(sold: number) {
  let left = sold;
  for (let i = 0; i < site.tiers.length; i++) {
    const t = site.tiers[i];
    if (left < t.spots) return { index: i, price: t.price, spotsLeft: t.spots - left, next: site.tiers[i + 1]?.price };
    left -= t.spots;
  }
  const last = site.tiers[site.tiers.length - 1];
  return { index: site.tiers.length - 1, price: last.price, spotsLeft: Infinity, next: undefined };
}

export async function currentTier() {
  return tierFor(await soldCount());
}
