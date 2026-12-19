// Step 3: remake each downloaded reaction with a new, made-up AI person (OpenRouter video models).
// Usage: npm run remake -- --limit 1
//        npm run remake -- --id 7664356731694222622   (one clip you picked from work/sources/)
//        add --person Leo to choose who plays it (names are in the list below)
//   REMAKE_MODE=fresh (default): an AI describes the viral reaction, then a video model films it again from text.
//   REMAKE_MODE=edit: the source clip goes to the model and the person is swapped (model needs "edit" support).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { args, readJson, writeJson, need, run, root, env, describeImage, videoModel, estimateCost, generateVideo } from "./lib.mjs";

need("ffmpeg");
const a = args();
const limit = Number(a.limit || 1);
const mode = env("REMAKE_MODE", "fresh");
const modelId = env("VIDEO_MODEL", "alibaba/happywan");
const resolution = env("VIDEO_RESOLUTION", "480p");
const seconds = Number(env("VIDEO_DURATION", 5));
const maxSpend = Number(env("MAX_SPEND_USD", 1));

// Made-up people. Add your own: name + how they look.
const people = [
  ["Ava", "a woman in her early 20s with long dark wavy hair and a cream hoodie"],
  ["Maya", "a woman in her mid 20s with a curly brown bob and small gold hoops"],
  ["Lena", "a woman in her early 20s with straight blonde hair in a messy bun and a grey t-shirt"],
  ["Zoe", "a woman in her early 20s with box braids and a black zip-up"],
  ["Nora", "a woman in her late 20s with shoulder-length red hair and a denim jacket"],
  ["Jade", "a woman in her early 20s with a sleek black ponytail and a white tank top"],
  ["Leo", "a man in his early 20s with short curly hair and a navy hoodie"],
  ["Sam", "a man in his mid 20s with a buzz cut, light stubble and a black t-shirt"],
];

const model = await videoModel(modelId);
if (!model) {
  console.error(`Unknown VIDEO_MODEL "${modelId}". See https://openrouter.ai/api/v1/videos/models`);
  process.exit(1);
}
if (mode === "edit" && !(model.supported_tasks || []).includes("edit")) {
  console.error(`${modelId} can't edit videos. Pick one with "edit" in supported_tasks, or use REMAKE_MODE=fresh.`);
  process.exit(1);
}

const sources = readJson("data/sources.json");
const reactions = readJson("data/reactions.json");
fs.mkdirSync(path.join(root, "media/full"), { recursive: true });
fs.mkdirSync(path.join(root, "public/previews"), { recursive: true });
fs.mkdirSync(path.join(root, "public/thumbs"), { recursive: true });

const todo = sources.filter((s) => s.status === "downloaded" && (!a.id || s.id === a.id)).slice(0, limit);
const each = estimateCost(model, { seconds, resolution, inputSeconds: mode === "edit" ? seconds : 0 });
console.log(`${todo.length} to remake with ${modelId} (${mode}, ${resolution}, ${seconds}s). About $${each.toFixed(2)} each, cap $${maxSpend}.`);

let spent = 0;
for (const s of todo) {
  if (spent + each > maxSpend) {
    console.log(`Stopping: next clip would pass MAX_SPEND_USD ($${maxSpend}).`);
    break;
  }
  const [name, look] = people.find(([n]) => n === a.person) || people[Math.floor(Math.random() * people.length)];
  const d = await describeImage(
    path.join(root, s.frame),
    `These are 4 moments, left to right, from the first seconds of a viral TikTok reaction video. Describe the reaction so it can be filmed again with a different person.
Return only JSON: {"emotion": one of "shock","surprise","laugh","sad","bored","annoyed","excited","confused",
"action": what the face, hands and body do over ${seconds} seconds (1-2 sentences, no details about who the person is),
"setting": 1 sentence, "camera": framing and angle in 1 sentence, "lighting": 1 sentence}`
  );

  const body = { model: modelId, resolution, aspect_ratio: "9:16", duration: seconds, generate_audio: false };
  if (mode === "edit") {
    const b64 = fs.readFileSync(path.join(root, s.clip)).toString("base64");
    body.task = "edit";
    body.input_references = [{ type: "video_url", video_url: { url: `data:video/mp4;base64,${b64}` } }];
    body.prompt = `Replace the person with ${look}. Keep the exact same expression, movement, timing, framing, setting and lighting.`;
  } else {
    body.prompt = `Vertical 9:16 handheld selfie video, UGC style, filmed on a phone front camera. ${look}. ${d.action} The ${d.emotion} is big and obvious from the first second, in the eyes, eyebrows and mouth. The person reacts and does not talk. Setting: ${d.setting} Camera: ${d.camera} Lighting: ${d.lighting} Realistic skin and motion, one continuous shot, no text, no captions, no logos.`;
  }

  const id = crypto.randomBytes(4).toString("hex");
  const full = path.join(root, "media/full", `${id}.mp4`);
  console.log(`${name} · ${d.emotion} · from ${s.url}`);
  try {
    const usage = await generateVideo(body, full);
    spent += Number(usage.cost ?? each);
    // small, silent preview for the public pages (the full file stays private)
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", full, "-vf", "scale=270:-2", "-an", "-c:v", "libx264", "-crf", "30", "-movflags", "+faststart", path.join(root, "public/previews", `${id}.mp4`)]);
    run("ffmpeg", ["-y", "-loglevel", "error", "-ss", String(seconds / 2), "-i", full, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", path.join(root, "public/previews", `${id}.jpg`)]);
    // cover of the viral post, shown next to your clip on the landing page
    const cover = `/thumbs/source-${s.id}.jpg`;
    run("ffmpeg", ["-y", "-loglevel", "error", "-ss", "1", "-i", path.join(root, s.clip), "-frames:v", "1", "-q:v", "4", path.join(root, "public", cover)]);
    reactions.push({
      id,
      name,
      emotion: d.emotion,
      preview: `/previews/${id}.mp4`,
      poster: `/previews/${id}.jpg`,
      file: `${id}.mp4`,
      source: { url: s.url, views: s.views, author: s.author, cover },
      createdAt: new Date().toISOString().slice(0, 10),
    });
    s.status = "remade";
    s.reaction = id;
    writeJson("data/reactions.json", reactions);
    writeJson("data/sources.json", sources);
  } catch (e) {
    console.log(`  failed: ${e.message}`);
  }
}
console.log(`Done. Spent about $${spent.toFixed(2)}. ${reactions.length} reactions in data/reactions.json`);
