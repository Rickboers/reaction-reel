import { site } from "@/site.config";
import { hasAccess } from "@/lib/access";
import { supabaseOn } from "@/lib/supabase/env";
import Logo from "./Logo";

export default async function TopNav() {
  const owner = await hasAccess();
  return (
    <header className="top">
      <div className="pill">
        <Logo />
        <div className="right">
          {owner ? (
            <><a className="link" href="/account">Account</a><a className="btn primary" href="/reactions">Open library</a></>
          ) : (
            <>
              {supabaseOn && <a className="link" href="/login">Sign in</a>}
              <a className="btn" href="/reactions">Watch clips</a>
              <a className="btn primary" href="/#pricing">Get {site.name}</a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
