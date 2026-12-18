import type { Metadata } from "next";
import { getKey } from "@/lib/access";
import { site } from "@/site.config";
import Code from "@/components/Code";

export const metadata: Metadata = { title: "API key" };

export default async function Unlock({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  const key = await getKey();
  const { bad } = await searchParams;
  return (
    <div className="docs">
      {key ? (
        <>
          <h1>You’re in.</h1>
          <p className="intro">Every clip on {site.name} is open on this device. Save this key somewhere safe: it lets you in on a new device, and it is the key your agent uses.</p>
          <Code title="Your API key">{key}</Code>
          <p className="btns"><a className="btn primary" href="/reactions">Pick a reaction</a><a className="btn" href="/docs">Use it with Claude Code</a></p>
        </>
      ) : (
        <>
          <h1>Open your library</h1>
          <p className="intro">Paste the API key you got when you bought {site.name}.</p>
          <form className="field" method="post" action="/api/unlock">
            <label htmlFor="key">API key</label>
            <div><input id="key" name="key" required autoComplete="off" placeholder="cs_live_…" /><button className="btn solid big">Open</button></div>
            {bad && <p className="bad" role="alert">That key doesn’t work. Check that you copied all of it.</p>}
          </form>
          <p className="dim">No key yet? <a className="under" href="/#pricing">Get every clip</a></p>
        </>
      )}
    </div>
  );
}
