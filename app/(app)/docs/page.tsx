import type { Metadata } from "next";
import { site } from "@/site.config";
import Code from "@/components/Code";

export const metadata: Metadata = { title: "API docs" };

export default function Docs() {
  const base = site.url.replace(/\/$/, "");
  const parts = [["start", "Quick start"], ["key", "Your key"], ["list", "Find reactions"], ["download", "Download one"], ["errors", "Errors"], ["claude", "With Claude Code"]];
  return (
    <div className="docs">
      <h1>API docs</h1>
      <p className="intro">Two calls: find a reaction, download it. Give your key to Claude Code or any script and it can do both without you.</p>
      <div className="chips">{parts.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</div>

      <h2 id="start">Quick start</h2>
      <p>1. Copy your key from the <a href="/unlock">API key page</a>. You have one as soon as you buy.</p>
      <p>2. Save it in your terminal, so it stays out of your code and your chats.</p>
      <Code title="Terminal">{`export REACTIONS_API_KEY="your key"`}</Code>
      <p>3. Ask for a few reactions.</p>
      <Code title="curl">{`curl -H "Authorization: Bearer $REACTIONS_API_KEY" \\
  "${base}/api/reactions?emotion=surprise&limit=5"`}</Code>

      <h2 id="key">Your key</h2>
      <p>Send it with every call as <code>Authorization: Bearer YOUR_KEY</code>. It opens the whole library, so treat it like a password.</p>

      <h2 id="list">Find reactions</h2>
      <p><code>GET /api/reactions</code></p>
      <table>
        <tbody>
          <tr><th>Option</th><th>What it does</th></tr>
          <tr><td><code>emotion</code></td><td>Only this emotion: shock, surprise, laugh, sad, bored, annoyed, excited or confused</td></tr>
          <tr><td><code>limit</code></td><td>How many you get back</td></tr>
        </tbody>
      </table>
      <Code title="Answer">{`[
  {
    "id": "d0a478f4",
    "name": "Jade",
    "emotion": "surprise",
    "preview": "${base}/previews/d0a478f4.mp4",
    "download": "${base}/api/download/d0a478f4",
    "source": { "url": "https://www.tiktok.com/...", "views": 24047612, "author": "..." }
  }
]`}</Code>

      <h2 id="download">Download one</h2>
      <p><code>GET /api/download/ID</code> gives you the full-size mp4.</p>
      <Code title="curl">{`curl -L -H "Authorization: Bearer $REACTIONS_API_KEY" \\
  -o reaction.mp4 "${base}/api/download/d0a478f4"`}</Code>

      <h2 id="errors">Errors</h2>
      <table>
        <tbody>
          <tr><th>Code</th><th>What to do</th></tr>
          <tr><td><code>401</code></td><td>The key is missing or wrong. Copy it again from the API key page.</td></tr>
          <tr><td><code>404</code></td><td>There is no clip with that id. List the reactions to see which exist.</td></tr>
        </tbody>
      </table>

      <h2 id="claude">With Claude Code</h2>
      <p>Put a screen recording of your app in a folder as <code>demo.mp4</code>, open Claude Code there and paste this.</p>
      <Code title="Prompt">{`Use the ${site.name} API at ${base} with the key in $REACTIONS_API_KEY.
Pick 3 surprised reactions, download them, and put each one in front of
demo.mp4 as a 2-second hook with ffmpeg. Save 3 vertical 1080x1920 videos
I can post.`}</Code>
    </div>
  );
}
