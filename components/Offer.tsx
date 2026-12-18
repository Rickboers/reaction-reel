import BuyButton from "./BuyButton";
import { supabaseOn } from "@/lib/supabase/env";
import { currentTier } from "@/lib/pricing";

// The buy bar on top of the library pages.
export default async function Offer({ title, text }: { title: string; text: string }) {
  const tier = await currentTier();
  return (
    <div className="bar">
      <div>
        <b>{title}</b>
        <p><span>{text} </span><a href={supabaseOn ? "/login" : "/unlock"}>Bought it before? {supabaseOn ? "Sign in" : "Use your key"}</a></p>
      </div>
      <BuyButton label={`Get every clip · $${tier.price}`} />
    </div>
  );
}
