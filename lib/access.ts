import { cache } from "react";
import { cookies, headers } from "next/headers";
import { COOKIE, sign, verify } from "@/lib/auth";
import { supabaseOn } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export type Purchase = { stripe_session_id: string; amount: number | null; currency: string | null; created_at: string };

// The signed-in Supabase user and what they bought. Always empty when Supabase is off.
export const getAccount = cache(async () => {
  if (!supabaseOn) return { user: null, purchases: [] as Purchase[] };
  const db = await supabaseServer();
  const { data } = await db.auth.getUser();
  if (!data.user) return { user: null, purchases: [] as Purchase[] };
  // Row level security only returns this user's own purchases.
  const { data: rows } = await db
    .from("purchases")
    .select("stripe_session_id, amount, currency, created_at")
    .order("created_at", { ascending: false });
  return { user: data.user, purchases: (rows ?? []) as Purchase[] };
});

// The buyer's API key: from the cookie, or worked out from their purchase when they are signed in.
export const getKey = cache(async () => {
  const c = (await cookies()).get(COOKIE)?.value;
  if (verify(c)) return c!;
  const { purchases } = await getAccount();
  return purchases[0] ? sign(purchases[0].stripe_session_id) : null;
  // TODO: want keys people can make and revoke? Store their hash in the api_keys table and check it in hasAccess().
});

// Can this visitor use the full library? Cookie, API key (Authorization: Bearer ...) or a signed-in buyer.
export const hasAccess = cache(async () => {
  const h = (await headers()).get("authorization");
  if (h) return verify(h.replace(/^Bearer\s+/i, ""));
  return Boolean(await getKey());
});
