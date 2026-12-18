import type { Metadata } from "next";
import { reactions, freeIds, people, plural } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import Library from "@/components/Library";
import Offer from "@/components/Offer";

export const metadata: Metadata = { title: "Reactions" };

export default async function ReactionsPage() {
  const owner = await hasAccess();
  return (
    <>
      <h1>Find the face for your next video.</h1>
      <p className="intro">{plural(reactions.length, "reaction")}, each remade from a post that already got views. Put one in front of your app demo and post it.</p>
      {!owner && <Offer title={`Download ${freeIds.size} free. Get all ${reactions.length} with one payment.`} text="Full size, no watermark, and every clip we add later." />}
      {reactions.length === 0 ? (
        <p className="dim">No reactions yet. Run <code>npm run pipeline</code> to make your first ones.</p>
      ) : (
        <Library items={reactions} people={people.map(({ name, slug, poster }) => ({ name, slug, poster }))} unlocked={owner} free={[...freeIds]} />
      )}
    </>
  );
}
