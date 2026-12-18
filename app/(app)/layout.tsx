import { site } from "@/site.config";
import { freeIds, plural } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import { supabaseOn } from "@/lib/supabase/env";
import Logo from "@/components/Logo";
import SideNav from "@/components/SideNav";
import MobileBuy from "@/components/MobileBuy";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const owner = await hasAccess();
  return (
    <div className="app">
      <aside className="side">
        <Logo />
        <SideNav />
        <div className="side-card">
          {owner ? (
            <><b>Full access</b><p>Every clip is yours to download.</p><a className="btn" href="/examples">Get a ready prompt</a></>
          ) : (
            <>
              <b>Free preview</b><p>{plural(freeIds.size, "clip")} to download for free.</p>
              <a className="btn primary" href="/#pricing">Get {site.name}</a>
              <a className="dim center" href={supabaseOn ? "/login" : "/unlock"}>Bought it before? {supabaseOn ? "Sign in" : "Use your key"}</a>
            </>
          )}
        </div>
      </aside>
      <main className="app-main">{children}</main>
      <MobileBuy />
    </div>
  );
}
