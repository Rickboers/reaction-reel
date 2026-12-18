import { notFound } from "next/navigation";
import { cap, freeIds, people, plural, reactions } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import Library from "@/components/Library";
import Offer from "@/components/Offer";

type Props = { params: Promise<{ person: string }> };

export async function generateMetadata({ params }: Props) {
  const { person } = await params;
  return { title: people.find((p) => p.slug === person)?.name ?? "Not found" };
}

export default async function PersonPage({ params }: Props) {
  const { person } = await params;
  const p = people.find((x) => x.slug === person);
  if (!p) notFound();
  const owner = await hasAccess();
  const emotions = Array.from(new Set(p.clips.map((r) => cap(r.emotion)))).join(", ");
  return (
    <>
      <h1>{p.name}</h1>
      <p className="intro">{plural(p.clips.length, "reaction")}: {emotions}. Post the same person on one account and people start to recognize it.</p>
      {!owner && <Offer title={`Get all ${reactions.length} with one payment.`} text="Full size, no watermark, and every clip we add later." />}
      <Library items={p.clips} people={people.map(({ name, slug, poster }) => ({ name, slug, poster }))} person={p.slug} unlocked={owner} free={[...freeIds]} />
    </>
  );
}
