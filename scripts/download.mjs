// Step 2: download the viral reactions with yt-dlp and cut the first few seconds.
// Usage: npm run download -- --limit 5
import fs from "node:fs";
import path from "node:path";
import { args, readJson, writeJson, need, run, root, env } from "./lib.mjs";

need("yt-dlp");
need("ffmpeg");
const a = args();
const limit = Number(a.limit || 5);
const seconds = Number(env("VIDEO_DURATION", 5));
const dir = path.join(root, "work/sources");
fs.mkdirSync(dir, { recursive: true });

const sources = readJson("data/sources.json");
let done = 0;
for (const s of sources.filter((x) => x.status === "found").slice(0, limit)) {
  const raw = path.join(dir, `${s.id}.mp4`);
  const clip = path.join(dir, `${s.id}-clip.mp4`);
  const frame = path.join(dir, `${s.id}.jpg`);
  try {
    if (!fs.existsSync(raw)) run("yt-dlp", ["-q", "-f", "mp4/best", "-o", raw, s.url]);
    // first N seconds, vertical 480x854, no audio
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-t", String(seconds), "-vf", "scale=480:854:force_original_aspect_ratio=increase,crop=480:854", "-an", "-c:v", "libx264", "-crf", "23", clip]);
    // 4 moments side by side, so the AI sees the movement and not just one face
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", clip, "-frames:v", "1", "-vf", `fps=${4 / seconds},tile=4x1`, frame]);
    s.status = "downloaded";
    s.clip = path.relative(root, clip);
    s.frame = path.relative(root, frame);
    done++;
    console.log(`ok  ${s.url}`);
  } catch (e) {
    s.status = "failed";
    console.log(`err ${s.url}: ${String(e.message).split("\n")[0]}`);
  }
}
writeJson("data/sources.json", sources);
console.log(`Downloaded ${done}.`);
