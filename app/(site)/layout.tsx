import { site } from "@/site.config";
import { supabaseOn } from "@/lib/supabase/env";
import TopNav from "@/components/TopNav";
import MobileBuy from "@/components/MobileBuy";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopNav />
      {children}
      <footer className="footer">
        <span>{site.name}</span>
        <div>
          <a href="/reactions">Reactions</a><a href="/examples">Examples</a><a href="/discover">Discover</a><a href="/docs">API docs</a><a href="/#pricing">Pricing</a>
          <a href={supabaseOn ? "/login" : "/unlock"}>{supabaseOn ? "Sign in" : "Use my key"}</a>
        </div>
      </footer>
      <MobileBuy />
    </>
  );
}
