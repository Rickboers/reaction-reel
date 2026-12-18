import { site } from "@/site.config";
import { hasAccess } from "@/lib/access";
import { currentTier } from "@/lib/pricing";
import Icon from "./Icons";

// The buy button that stays at the bottom on phones.
export default async function MobileBuy() {
  const [owner, tier] = await Promise.all([hasAccess(), currentTier()]);
  if (owner) return null;
  return <a className="btn primary big mobile-buy" href="/#pricing">Get {site.name} · ${tier.price} <Icon name="arrow" /></a>;
}
