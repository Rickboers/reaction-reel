// Step 1: find reaction videos on TikTok that already went viral.
// Usage: npm run find:reactions -- --keyword "shocked reaction" --min-views 300000 --pages 1
// Each TikHub search page costs about $0.001.
import { args, readJson, writeJson, tiktokSearch } from "./lib.mjs";

const a = args();
const keywords = a.keyword ? [a.keyword] : ["shocked reaction", "reaction face omg", "jaw drop reaction", "crying laughing reaction"];
const minViews = Number(a["min-views"] || 300000);
const maxSeconds = Number(a["max-seconds"] || 30);
const pages = Number(a.pages || 1);

const sources = readJson("data/sources.json");
const seen = new Set(sources.map((s) => s.id));
let added = 0;

for (const kw of keywords) {
  for (let p = 0; p < pages; p++) {
    const items = await tiktokSearch(kw, { offset: p * 20 });
    for (const it of items) {
      if (seen.has(it.id) || it.views < minViews || !it.seconds || it.seconds > maxSeconds) continue;
      sources.push({ ...it, keyword: kw, status: "found" });
      seen.add(it.id);
      added++;
    }
    console.log(`"${kw}" page ${p + 1}: ${items.length} results`);
  }
}

sources.sort((x, y) => y.views - x.views);
writeJson("data/sources.json", sources);
console.log(`Added ${added} reactions with ${minViews.toLocaleString()}+ views. ${sources.length} in data/sources.json`);
