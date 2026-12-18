// Fills Discover: viral app videos with their hook and caption.
// Usage: npm run find:viral -- --keyword "this app" --min-views 500000 --pages 2
import fs from "node:fs";
import path from "node:path";
import { args, readJson, writeJson, tiktokSearch, root } from "./lib.mjs";

const a = args();
const keywords = a.keyword ? [a.keyword] : ["this app", "app that", "ai app", "apps you need"];
const minViews = Number(a["min-views"] || 500000);
const pages = Number(a.pages || 1);

const viral = readJson("data/viral.json");
const seen = new Set(viral.map((v) => v.id));
fs.mkdirSync(path.join(root, "public/thumbs"), { recursive: true });

// The hook is the caption's first line, without hashtags.
const hookOf = (d) => (d.split("\n")[0].replace(/#\S+/g, "").trim() || d.replace(/#\S+/g, "").trim()).slice(0, 140);

let added = 0;
for (const kw of keywords) {
  for (let p = 0; p < pages; p++) {
    const items = await tiktokSearch(kw, { offset: p * 20 });
    for (const it of items) {
      if (seen.has(it.id) || it.views < minViews) continue;
      let thumb;
      if (it.cover) {
        try {
          const r = await fetch(it.cover);
          if (r.ok) {
            fs.writeFileSync(path.join(root, "public/thumbs", `${it.id}.jpg`), Buffer.from(await r.arrayBuffer()));
            thumb = `/thumbs/${it.id}.jpg`;
          }
        } catch {}
      }
      viral.push({ id: it.id, url: it.url, author: it.author, views: it.views, likes: it.likes, hook: hookOf(it.desc), description: it.desc, thumb, createdAt: it.createdAt });
      seen.add(it.id);
      added++;
    }
    console.log(`"${kw}" page ${p + 1}: ${items.length} results`);
  }
}

viral.sort((x, y) => y.views - x.views);
writeJson("data/viral.json", viral);
console.log(`Added ${added}. ${viral.length} viral videos in data/viral.json`);
