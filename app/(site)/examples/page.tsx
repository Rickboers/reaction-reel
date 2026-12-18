import type { Metadata } from "next";
import { site } from "@/site.config";
import { reactions, plural } from "@/lib/data";
import Clip from "@/components/Clip";
import Copy from "@/components/Copy";

export const metadata: Metadata = { title: "Examples" };

export default function Examples() {
  const base = site.url.replace(/\/$/, "");
  // Match each hook to a clip with that emotion. No clip for it yet? Then the hook waits.
  const posts = site.examples.flatMap((e, i) => {
    const nth = site.examples.slice(0, i).filter((x) => x.emotion === e.emotion).length;
    const r = reactions.filter((x) => x.emotion === e.emotion)[nth];
    return r ? [{ ...e, r }] : [];
  });
  return (
    <main className="home">
      <section className="sec first">
        <h1>Posts you can make now. <span>Copy, paste, done.</span></h1>
        <p className="lead">{plural(posts.length, "idea")} to start with: a clip, a line to put on it, and the prompt that has Claude Code make the video.</p>
        <div className="examples">
          {posts.map(({ r, hook }) => {
            const prompt = `My ${site.name} key is in $REACTIONS_API_KEY. Do not print it.
Download this reaction:
curl -sL -H "Authorization: Bearer $REACTIONS_API_KEY" -o reaction.mp4 ${base}/api/download/${r.id}
Show it for 3 seconds with this text in the middle, bold and white with a black edge: "${hook}"
Then cut to demo.mp4, the screen recording of my app.
Use ffmpeg and save one 1080x1920 mp4.`;
            return (
              <div className="example" key={hook}>
                <div className="shot"><Clip r={r} /></div>
                <div>
                  <small>{r.name} · {r.emotion}</small>
                  <b>“{hook}”</b>
                  <pre>{prompt}</pre>
                  <Copy text={prompt} label="Copy prompt" />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
