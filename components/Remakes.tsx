"use client";
import { useState } from "react";
import type { Reaction } from "@/lib/data";
import Cover from "./Cover";

type Pair = { r: Reaction; views: string; person: string };

// The viral post on the left, the clip you download on the right.
export default function Remakes({ pairs, brand }: { pairs: Pair[]; brand: string }) {
  const [i, setI] = useState(0);
  const { r, views, person } = pairs[i];
  return (
    <>
      <div className="pair" key={r.id}>
        <figure>
          <a className="frame" href={r.source!.url} target="_blank" rel="noreferrer">
            <span className="frame-empty"><b>{views} views</b>@{r.source!.author}<u>Watch it on TikTok</u></span>
            <Cover src={r.source!.cover} />
            <span className="badge"><b>The viral post</b>{views && ` · ${views} views`}</span>
          </a>
          <figcaption>Posted by @{r.source!.author}. <a href={r.source!.url} target="_blank" rel="noreferrer">Watch it</a></figcaption>
        </figure>
        <figure>
          <div className="frame mine">
            <video src={r.preview} poster={r.poster} autoPlay muted loop playsInline />
            <span className="badge"><i className="dot" /><b>{brand}</b></span>
          </div>
          <figcaption>{r.name} is made with AI. <a href={`/reactions/${person}`}>Open this clip</a></figcaption>
        </figure>
      </div>
      {pairs.length > 1 && (
        <div className="picker">
          {pairs.map((p, n) => (
            <button key={p.r.id} className={n === i ? "on" : ""} onClick={() => setI(n)} aria-label={`Show ${p.r.name}, ${p.r.emotion}`}>
              {p.r.poster && <img src={p.r.poster} alt="" />}
              <span>{p.views}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
