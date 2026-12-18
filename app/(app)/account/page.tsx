import type { Metadata } from "next";
import { getAccount, hasAccess } from "@/lib/access";
import { supabaseOn } from "@/lib/supabase/env";
import { plural, reactions } from "@/lib/data";
import Offer from "@/components/Offer";

export const metadata: Metadata = { title: "Account" };

export default async function Account() {
  const [{ user, purchases }, owner] = await Promise.all([getAccount(), hasAccess()]);
  const money = (cents: number | null, cur: string | null) =>
    cents == null ? "" : new Intl.NumberFormat("en-US", { style: "currency", currency: cur || "usd" }).format(cents / 100);
  return (
    <div className="docs">
      <h1>Account</h1>
      {!user && !owner && (
        <div className="card">
          <b>You’re not signed in</b>
          <p>{supabaseOn ? "Use the email you paid with. We send you a link, so there is no password." : "Paste the API key you got when you bought."}</p>
          <p className="btns"><a className="btn solid" href={supabaseOn ? "/login" : "/unlock"}>{supabaseOn ? "Sign in" : "Use my key"}</a><a className="btn primary" href="/#pricing">Get every clip</a></p>
        </div>
      )}
      {owner && (
        <div className="card">
          <b>Full access</b>
          <p>{plural(reactions.length, "reaction")} to download, and every new one when it comes out.</p>
          <p className="btns"><a className="btn primary" href="/reactions">Pick a reaction</a><a className="btn" href="/unlock">See my API key</a></p>
        </div>
      )}
      {user && !owner && <Offer title="No purchase on this email yet." text="Paid with another email? Sign in with that one." />}
      {purchases.length > 0 && (
        <table>
          <tbody>
            <tr><th>Bought</th><th>Paid</th></tr>
            {purchases.map((p) => <tr key={p.stripe_session_id}><td>{new Date(p.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}</td><td>{money(p.amount, p.currency)}</td></tr>)}
          </tbody>
        </table>
      )}
      {/* TODO: invoices, change email, make and revoke API keys (api_keys table). */}
      {(user || owner) && (
        <form method="post" action="/auth/signout" className="signout">
          {user?.email && <span className="dim">{user.email}</span>}
          <button className="btn small">Sign out on this device</button>
        </form>
      )}
    </div>
  );
}
