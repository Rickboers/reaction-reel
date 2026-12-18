import { site } from "@/site.config";
import { reactions, viral, fmt, freeIds, people, plural, slug } from "@/lib/data";
import { currentTier, soldCount } from "@/lib/pricing";
import { hasAccess } from "@/lib/access";
import BuyButton from "@/components/BuyButton";
import Clip, { Who } from "@/components/Clip";
import Code from "@/components/Code";
import Formats from "@/components/Formats";
import Icon from "@/components/Icons";
import PriceCurve from "@/components/PriceCurve";
import Remakes from "@/components/Remakes";

export default async function Home() {
  const [tier, owner, sold] = await Promise.all([currentTier(), hasAccess(), soldCount()]);
  const count = reactions.length;
  const [before, after] = site.hero.title.split("{count}");
  const limited = Number.isFinite(tier.spotsLeft);
  const remade = reactions.filter((r) => r.source?.url).slice(0, 6);
  const views = viral.reduce((a, v) => a + v.views, 0);
  const accounts = new Set(viral.map((v) => v.author)).size;
  const value = count * site.valuePerClip;
  const top = site.tiers[site.tiers.length - 1].price;
  const roll = count >= 6; // a small library stands still, so no clip shows up twice
  const strip = reactions.slice(0, 12);
  const prompt = `Use the ${site.name} API at ${site.url.replace(/\/$/, "")} with my key in $REACTIONS_API_KEY.
Pick a surprised reaction, put it in front of demo.mp4 and export a vertical video I can post.`;
  const Cta = ({ big = true }) =>
    owner ? (
      <a className={`btn primary ${big ? "big" : ""}`} href="/reactions">Open your library</a>
    ) : (
      <BuyButton className={`btn primary ${big ? "big" : ""}`} label={`Get every clip · $${tier.price}`} />
    );

  return (
    <main className="home">
      <div className="hero-wrap">
        <section className="hero">
          <h1>{before}{plural(count, "reaction clip")}{after} <span>{site.hero.subtitle}</span></h1>
          <p className="body">{site.hero.body}</p>
          {people.length > 1 && (
            <div className="faces">
              <span>{people.slice(0, 6).map((p) => <i className="avatar" key={p.name}>{p.poster && <img src={p.poster} alt="" />}</i>)}</span>
              Made-up people, real viral reactions
            </div>
          )}
          <div className="ctas">
            <Cta />
            <a className="btn big" href="/reactions">{count === 1 ? "Watch it" : `Watch all ${count.toLocaleString("en-US")}`}</a>
            <a className="btn big wide" href="/examples">See what to post with them <Icon name="arrow" /></a>
          </div>
          {limited && (
            <p className="spots"><i className="dot" /><b>{plural(tier.spotsLeft, "spot")} left at ${tier.price}</b>{tier.next && <span>then ${tier.next}</span>}</p>
          )}
          {sold > 0 && <p className="small"><b>{sold.toLocaleString("en-US")}</b> sold so far</p>}
          <p className="small dim">You pay one time. The price only goes up.</p>
          <PriceCurve now={tier.index} />
        </section>

        {count > 0 && (
          <section className={`strip ${roll ? "roll" : ""}`}>
            <div>
              {(roll ? [...strip, ...strip] : strip).map((r, i) => (
                <a className="strip-card" href={`/reactions/${slug(r.name)}`} key={i} aria-hidden={i >= strip.length}>
                  <div className="shot"><Clip r={r} wm={!owner && !freeIds.has(r.id)} /></div>
                  <Who r={r} />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {site.proof && (
        <section className="sec">
          <h2>{site.proof.title} <span>{site.proof.highlight}</span></h2>
          <blockquote>“{site.proof.quote}”</blockquote>
          <p className="note">{site.proof.by}</p>
        </section>
      )}

      {site.creatorCost && !owner && (
        <section className="sec">
          <h2>Keep the reactions. <span>Skip the monthly bill.</span></h2>
          <div className="versus">
            <div><small>A creator</small><b>{site.creatorCost.price}</b><span>{site.creatorCost.period}</span><p>{site.creatorCost.label}</p></div>
            <div className="on"><small>{site.name}</small><b>${tier.price}</b><span>once</span><p>for every clip here, and every clip added later</p></div>
          </div>
        </section>
      )}

      {site.caseStudies.length > 0 && (
        <section className="sec">
          <h2 className="h-mid">What people got out of it.</h2>
          <div className="cases">
            {site.caseStudies.map((c) => (
              <div className="card" key={c.quote}>
                <b>{c.name}</b> {c.handle && <span className="dim">@{c.handle}</span>}
                <p>{c.quote}</p>
                {c.url && <a className="brand" href={c.url} target="_blank" rel="noreferrer">See the post</a>}
              </div>
            ))}
          </div>
        </section>
      )}

      {remade.length > 0 && (
        <section className="sec">
          <h2>Start from what worked. <span>Post it with a new face.</span></h2>
          <p className="lead">On the left, the post people already watched. On the right, the AI remake you download, with a person who does not exist.</p>
          <Remakes brand={site.name} pairs={remade.map((r) => ({ r, views: r.source?.views ? fmt(r.source.views) : "", person: slug(r.name) }))} />
        </section>
      )}

      {viral.length > 0 && (
        <section className="sec">
          <h2>See what gets watched. <span>Borrow the hook.</span></h2>
          <div className="stats">
            <div><b>{viral.length.toLocaleString("en-US")}</b><span>viral videos saved</span></div>
            <div><b>{accounts.toLocaleString("en-US")}</b><span>accounts behind them</span></div>
            <div><b>{fmt(views)}</b><span>views together</span></div>
          </div>
          <Formats rows={viral.slice(0, 9).map((v) => ({ id: v.id, url: v.url, author: v.author, views: fmt(v.views), hook: v.hook, thumb: v.thumb }))} />
          <p className="note">Public TikTok posts, with the hook and caption of each one. <a href="/discover">Open Discover</a></p>
        </section>
      )}

      <section className="sec">
        <h2>Tell your agent. <span>Get a finished video.</span></h2>
        <p className="lead">Your API key lets Claude Code look through the library, pick a clip and edit it onto your demo.</p>
        <div className="agent"><Code title="Paste into Claude Code">{prompt}</Code></div>
        <p className="note"><a href="/docs">Read the docs</a> or <a href="/examples">copy a ready prompt</a></p>
      </section>

      <section className="sec" id="pricing">
        <h2>Cheapest today. <span>Yours for good.</span></h2>
        <ul className="tiers">
          {site.tiers.map((t, i) => {
            const state = i < tier.index ? "gone" : i === tier.index ? "on" : "";
            return (
              <li key={t.price} className={state}>
                <b>${t.price}</b>
                <span>{!Number.isFinite(t.spots) ? "Final price" : i === 0 ? `First ${t.spots} buyers` : `Next ${t.spots} buyers`}</span>
                <small>{state === "gone" ? "Sold out" : state === "on" ? (limited ? `${tier.spotsLeft} left` : "Now") : i === tier.index + 1 ? "Next" : "Later"}</small>
              </li>
            );
          })}
        </ul>
        <p className="lead">When a group of spots sells out, the price goes to the next step and stays up. The last step is ${top}.</p>
        <div className="offer">
          <small>Lifetime access</small>
          <p className="offer-price"><b>${tier.price}</b> one time</p>
          {limited && <p className="dim">{plural(tier.spotsLeft, "spot")} at this price{tier.next ? `, then $${tier.next}` : ""}.</p>}
          {value > tier.price && (
            <p className="worth">{plural(count, "clip")} from real creators at ${site.valuePerClip} each: <s>${value.toLocaleString("en-US")}</s></p>
          )}
          <ul>
            {[...site.features, ...(site.bonus ? [site.bonus] : [])].map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}
          </ul>
          <Cta big={false} />
        </div>
      </section>

      <section className="sec last">
        <h2>{site.closing.title} <span>{site.closing.highlight}</span></h2>
        <Cta />
      </section>
    </main>
  );
}
