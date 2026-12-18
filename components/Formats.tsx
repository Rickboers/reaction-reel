"use client";
import { useState } from "react";
import Cover from "./Cover";
import Icon from "./Icons";

type Row = { id: string; url: string; author: string; views: string; hook: string; thumb?: string };

// Accounts on the left, the post with its hook on the right.
export default function Formats({ rows }: { rows: Row[] }) {
  const [i, setI] = useState(0);
  const shown = [rows[i], ...rows.filter((_, n) => n !== i)].slice(0, 3);
  return (
    <div className="formats">
      <div className="formats-list">
        {rows.map((r, n) => (
          <button key={r.id} className={n === i ? "on" : ""} onClick={() => setI(n)}>
            <span className="initial">{r.author.replace(/[^a-z0-9]/gi, "").charAt(0).toUpperCase() || "#"}</span>
            <b>@{r.author}</b>
            <span className="num">{r.views}<small> views</small></span>
          </button>
        ))}
      </div>
      <div className="formats-view">
        <p className="formats-title"><b>@{rows[i].author}</b> <span className="brand">{rows[i].views} views</span></p>
        <div className="formats-posts">
          {shown.map((r) => (
            <a key={r.id} className="post" href={r.url} target="_blank" rel="noreferrer">
              <span className="post-hook">{r.hook}</span>
              <Cover src={r.thumb} />
              <span className="views"><Icon name="eye" size={18} /> {r.views}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
