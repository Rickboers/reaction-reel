"use client";
import { useState } from "react";
import type { Reaction } from "@/lib/data";
import Clip, { Who } from "./Clip";
import Icon from "./Icons";

type Person = { name: string; slug: string; poster?: string };

export default function Library({ items, people, person, unlocked, free }: { items: Reaction[]; people: Person[]; person?: string; unlocked: boolean; free: string[] }) {
  const emotions = Array.from(new Set(items.map((r) => r.emotion))).sort();
  const [on, setOn] = useState("");
  const shown = on ? items.filter((r) => r.emotion === on) : items;
  const open = items.filter((r) => unlocked || free.includes(r.id)).length;
  const faces = person ? people.filter((p) => p.slug === person) : people.slice(0, 3);
  return (
    <>
      <div className="filters">
        <label className="select">
          <span className="faces"><span>{faces.map((p) => <i className="avatar" key={p.slug}>{p.poster && <img src={p.poster} alt="" />}</i>)}</span></span>
          <select aria-label="Person" value={person ?? ""} onChange={(e) => { window.location.href = e.target.value ? `/reactions/${e.target.value}` : "/reactions"; }}>
            <option value="">Everyone</option>
            {people.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
          <Icon name="chevron" size={14} />
        </label>
        <label className="select">
          <Icon name="smile" size={18} />
          <select aria-label="Emotion" value={on} onChange={(e) => setOn(e.target.value)}>
            <option value="">Every emotion</option>
            {emotions.map((x) => <option key={x} value={x}>{x.charAt(0).toUpperCase() + x.slice(1)}</option>)}
          </select>
          <Icon name="chevron" size={14} />
        </label>
        <span className="filters-note">{unlocked ? `${shown.length} to download` : `${open} free · ${items.length - open} with full access`}</span>
      </div>
      <div className="grid">
        {shown.map((r) => {
          const can = unlocked || free.includes(r.id);
          return (
            <div className="tile" key={r.id}>
              <div className="shot"><Clip r={r} wm={!can} /></div>
              <Who r={r} />
              {can ? (
                <a className="btn small get" href={`/api/download/${r.id}`}><Icon name="down" size={14} /> {unlocked ? "Download" : "Download free"}</a>
              ) : (
                <a className="btn small" href="/#pricing"><Icon name="lock" size={14} /> Unlock</a>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
