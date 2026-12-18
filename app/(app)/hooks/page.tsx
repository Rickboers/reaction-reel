import type { Metadata } from "next";
import { viral, fmt, plural } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import Copy from "@/components/Copy";
import Offer from "@/components/Offer";

export const metadata: Metadata = { title: "Hooks" };
const FREE = 10;

export default async function Hooks() {
  const owner = await hasAccess();
  const all = viral.filter((v) => /[a-z]{3}/i.test(v.hook)); // skip hooks that are only emoji
  const list = owner ? all : all.slice(0, FREE);
  return (
    <>
      <h1>First lines that got watched.</h1>
      <p className="intro">{plural(all.length, "hook")} from public TikTok posts. Take one, make it about your app, put it on a reaction.</p>
      {!owner && all.length > FREE && <Offer title={`${FREE} are free. Get all ${all.length} with the clips.`} text="The same payment opens everything." />}
      <div className="rows">
        {list.map((v) => (
          <div key={v.id}>
            <div><b>{v.hook}</b><small><a href={v.url} target="_blank" rel="noreferrer">{fmt(v.views)} views</a> @{v.author}</small></div>
            <Copy text={v.hook} />
          </div>
        ))}
      </div>
      {all.length === 0 && <p className="dim">Empty. Run <code>npm run find:viral</code> to fill it.</p>}
    </>
  );
}
