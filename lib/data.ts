import reactionsJson from "@/data/reactions.json";
import viralJson from "@/data/viral.json";

export type Reaction = {
  id: string;
  name: string; // the AI person's made-up name
  emotion: string; // shock, surprise, laugh, sad, bored, annoyed...
  preview: string; // low-res public preview, e.g. /previews/abc.mp4
  file: string; // full-size file name in media/full/
  poster?: string; // first look before the video loads, e.g. /previews/abc.jpg
  source?: { url: string; views?: number; author?: string; cover?: string }; // the viral post it was remade from
  createdAt?: string;
};

export type Viral = {
  id: string;
  url: string;
  author: string;
  views: number;
  likes?: number;
  hook: string; // first line / on-screen hook
  description: string;
  thumb?: string;
  createdAt?: string;
};

export const reactions = reactionsJson as Reaction[];
export const viral = (viralJson as Viral[]).slice().sort((a, b) => b.views - a.views);

export const freeIds = new Set(
  reactions.slice(0, Number(process.env.FREE_DEMO_COUNT ?? 1)).map((r) => r.id)
);

export function fmt(n: number) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return Math.round(n / 1e3) + "K";
  return String(n);
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// One entry per made-up person, with how many clips they have.
export const people = Array.from(new Set(reactions.map((r) => r.name))).map((name) => {
  const clips = reactions.filter((r) => r.name === name);
  return { name, slug: slug(name), poster: clips[0].poster, clips };
});
