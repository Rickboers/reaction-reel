// Small helpers shared by the pipeline scripts. No packages needed, just Node 20+, yt-dlp and ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

// Load .env.local (and .env) into process.env without overriding what is already set.
for (const f of [".env.local", ".env"]) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

export const env = (k, d) => process.env[k] || d;

export function args() {
  const out = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith("--")) {
      const k = a[i].slice(2);
      out[k] = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : true;
    }
  }
  return out;
}

export const readJson = (p, d = []) => (fs.existsSync(path.join(root, p)) ? JSON.parse(fs.readFileSync(path.join(root, p), "utf8")) : d);
export const writeJson = (p, v) => fs.writeFileSync(path.join(root, p), JSON.stringify(v, null, 2) + "\n");

export function need(cmd) {
  try {
    // ffmpeg only knows "-version", with one dash
    execFileSync(cmd, [cmd === "ffmpeg" ? "-version" : "--version"], { stdio: "ignore" });
  } catch {
    console.error(`Missing "${cmd}". Install it first (see README).`);
    process.exit(1);
  }
}

export function need_key(k, where) {
  if (!process.env[k]) {
    console.error(`Missing ${k} in .env.local. Get one at ${where}`);
    process.exit(1);
  }
  return process.env[k];
}

// ---------- TikHub (TikTok search) ----------
export async function tiktokSearch(keyword, { count = 20, offset = 0, sortType = 1, publishTime = 0 } = {}) {
  const token = need_key("TIKHUB_API_TOKEN", "https://tikhub.io");
  const u = new URL("https://api.tikhub.io/api/v1/tiktok/app/v3/fetch_video_search_result");
  // sort_type: 0 relevance, 1 most liked. publish_time: 0 any, 1 day, 7 week, 30 month, 90, 180
  Object.entries({ keyword, count, offset, sort_type: sortType, publish_time: publishTime }).forEach(([k, v]) => u.searchParams.set(k, String(v)));
  const r = await fetch(u, { headers: { Authorization: `Bearer ${token}`, "User-Agent": "reaction-reel/1.0" } });
  if (!r.ok) throw new Error(`TikHub ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const d = j.data || {};
  const items = (d.search_item_list || []).map((x) => x.aweme_info).concat(d.aweme_list || []).filter(Boolean);
  return items.map((a) => ({
    id: String(a.aweme_id),
    url: `https://www.tiktok.com/@${a.author?.unique_id}/video/${a.aweme_id}`,
    author: a.author?.unique_id || "",
    views: a.statistics?.play_count || 0,
    likes: a.statistics?.digg_count || 0,
    desc: a.desc || "",
    seconds: Math.round((a.video?.duration || 0) / 1000),
    cover: a.video?.cover?.url_list?.[0] || a.video?.origin_cover?.url_list?.[0] || "",
    createdAt: a.create_time ? new Date(a.create_time * 1000).toISOString().slice(0, 10) : undefined,
  }));
}

// ---------- OpenRouter ----------
const OR = "https://openrouter.ai/api/v1";
const orHeaders = () => ({ Authorization: `Bearer ${need_key("OPENROUTER_API_KEY", "https://openrouter.ai/keys")}`, "Content-Type": "application/json" });

export async function describeImage(jpgPath, instruction) {
  const b64 = fs.readFileSync(jpgPath).toString("base64");
  const r = await fetch(`${OR}/chat/completions`, {
    method: "POST",
    headers: orHeaders(),
    body: JSON.stringify({
      model: env("VISION_MODEL", "anthropic/claude-haiku-5.5"),
      messages: [{ role: "user", content: [{ type: "text", text: instruction }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}` } }] }],
      response_format: { type: "json_object" },
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`OpenRouter vision ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  const text = j.choices[0].message.content;
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
}

export async function videoModel(id) {
  const r = await fetch(`${OR}/videos/models`);
  const j = await r.json();
  return (j.data || j).find((m) => m.id === id);
}

// Rough cost from the model's price list (USD).
export function estimateCost(model, { seconds, resolution, inputSeconds = 0 }) {
  const p = model?.pricing_skus || {};
  const per =
    Number(p[`duration_seconds_${resolution}`] || 0) ||
    Number(p[`cents_per_video_output_second_${resolution}`] || 0) / 100 ||
    Number(p[`duration_seconds_with_audio_${resolution}`] || 0) ||
    Number(p.duration_seconds_with_audio || 0) ||
    Number(p.cents_per_second_output || 0) / 100;
  const inPer = Number(p[`input_video_seconds_${resolution}`] || 0);
  return per * seconds + inPer * inputSeconds;
}

export async function generateVideo(body, outPath) {
  const r = await fetch(`${OR}/videos`, { method: "POST", headers: orHeaders(), body: JSON.stringify(body) });
  const job = await r.json();
  if (!r.ok) throw new Error(`OpenRouter video ${r.status}: ${JSON.stringify(job).slice(0, 400)}`);
  process.stdout.write(`  job ${job.id} `);
  for (let i = 0; i < 80; i++) {
    await new Promise((res) => setTimeout(res, 15000));
    const s = await (await fetch(job.polling_url, { headers: orHeaders() })).json();
    process.stdout.write(".");
    if (s.status === "completed") {
      const url = s.unsigned_urls?.[0];
      const v = await fetch(url, { headers: orHeaders() });
      fs.writeFileSync(outPath, Buffer.from(await v.arrayBuffer()));
      console.log(" done");
      return s.usage || {};
    }
    if (["failed", "cancelled", "expired"].includes(s.status)) throw new Error(`Video ${s.status}: ${JSON.stringify(s.error || s).slice(0, 300)}`);
  }
  throw new Error("Video timed out after 20 minutes");
}

export function run(cmd, a) {
  return execFileSync(cmd, a, { stdio: ["ignore", "pipe", "pipe"] }).toString();
}
