import type { Metadata } from "next";
import { viral, fmt } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import Copy from "@/components/Copy";
import Cover from "@/components/Cover";
import Icon from "@/components/Icons";

export const metadata: Metadata = { title: "Discover" };
const FREE = 10;

export default async function Discover() {
  const owner = await hasAccess();
  const list = owner ? viral : viral.slice(0, FREE);
  const locked = viral.length - list.length;
  return (
    <>
      <h1>Discover</h1>
      <p className="intro">Videos about apps that got a lot of views. See how they open, copy the caption, and make your own with a reaction in front.</p>
      <div className="filters">
        <span>{locked ? `The top ${list.length} of ${viral.length}.` : `${viral.length} videos, most views first.`}</span>
        {locked > 0 && <a className="btn primary push" href="/#pricing">Open all {viral.length}</a>}
      </div>
      <div className="grid">
        {list.map((v) => (
          <div className="tile" key={v.id}>
            <a className="shot post" href={v.url} target="_blank" rel="noreferrer" aria-label={`Watch the post by @${v.author}`}>
              <span className="post-hook">{v.hook}</span>
              <Cover src={v.thumb} />
              <span className="ext"><Icon name="out" size={14} /></span>
              <span className="views"><Icon name="eye" size={18} /> {fmt(v.views)}</span>
            </a>
            <div className="who"><span className="initial">{v.author.replace(/[^a-z0-9]/gi, "").charAt(0).toUpperCase() || "#"}</span><span><b>@{v.author}</b><small title={v.hook}>{v.hook}</small></span></div>
            <Copy text={v.description || v.hook} label="Copy caption" />
          </div>
        ))}
        {Array.from({ length: Math.min(5, locked) }, (_, i) => (
          <a className="tile locked" key={i} href="/#pricing" aria-label="Open all videos"><div className="shot"><span><Icon name="lock" size={18} /></span></div><div className="who" /></a>
        ))}
      </div>
      {viral.length === 0 && <p className="dim">Empty. Run <code>npm run find:viral</code> to fill it.</p>}
    </>
  );
}
