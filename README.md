# ReactionReel

Sell a library of AI UGC reaction clips to app founders, with a price that goes up every few sales.

This is a simple, working starter:

- **Landing page** with your clips, the viral post next to its AI remake, and a price ladder ($49 for the first 10 buyers, then $69, $99 … up to $499; the price never comes back down)
- **Reactions library** with filters, a page per person, a free demo clip and watermarked previews for the rest
- **Discover and Hooks**: viral app videos with their first line and caption
- **Examples**: ready prompts that have Claude Code make a post from a clip
- **API + docs**: buyers get an API key so Claude Code (or any agent) can pull reactions
- **Stripe Checkout**: no products to set up, the current price is worked out from your sales
- **Accounts (optional)**: email sign-in and saved purchases with Supabase
- **A pipeline** that finds viral reactions on TikTok, downloads them, and remakes each one with a new, made-up AI person through OpenRouter

![The landing page](docs/landing.jpg)

Everything you'd want to change is in two files: `.env.local` (keys) and `site.config.ts` (name, copy, prices, features).

---

## 1. What you need

| Thing | Why | Cost |
|---|---|---|
| [Node.js 20+](https://nodejs.org) | runs the site and scripts | free |
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) + [ffmpeg](https://ffmpeg.org) | download and cut the clips | free |
| [TikHub](https://tikhub.io) API token | searches TikTok for viral reactions and app videos | about $0.001 per search |
| [OpenRouter](https://openrouter.ai/keys) API key | describes each reaction and makes the new AI clip | about $0.25 to $1 per clip |
| [Stripe](https://dashboard.stripe.com/apikeys) secret key | takes the payments | 2.9% + 30¢ per sale |
| [Vercel](https://vercel.com) account | hosts the site | [their plans](https://vercel.com/pricing) |

Mac: `brew install node yt-dlp ffmpeg`

## 2. Run it on your computer

```bash
git clone https://github.com/Rickboers/reaction-reel.git
cd reaction-reel
npm install
cp .env.example .env.local      # then fill in your keys
npm run dev                     # open http://localhost:3000
```

No Stripe key yet? The site runs in demo mode. Open http://localhost:3000/api/demo-unlock to see the site as a buyer.

## 3. Make your library

```bash
# 1. find reactions with 300K+ views on TikTok
npm run find:reactions -- --keyword "shocked reaction" --min-views 300000

# 2. download them and cut the first 5 seconds
npm run download -- --limit 5

# 3. look through work/sources/ and pick the good ones: one person, face to the camera
#    remake one by its TikTok id, or the next 5 (stops at MAX_SPEND_USD)
npm run remake -- --id 7664356731694222622
npm run remake -- --limit 5
#    choose who plays it with --person (names are at the top of scripts/remake.mjs)
npm run remake -- --id 7664356731694222622 --person Leo

# fill Discover with viral app videos + hooks
npm run find:viral -- --keyword "this app" --min-views 500000
```

What happens in step 3:

- **fresh** (default, `REMAKE_MODE=fresh`): an AI looks at the viral reaction and writes down the expression, movement, setting and framing. A video model then films it again from that description with a made-up person. No footage from the original post is reused.
- **edit** (`REMAKE_MODE=edit`): the source clip goes to the video model and only the person is swapped. Needs a model with `edit` in its `supported_tasks` (for example `alibaba/happywan` or `google/gemini-omni-1.2-flash`). Only use this on clips you have the right to use.

Pick any model from https://openrouter.ai/api/v1/videos/models with `VIDEO_MODEL`. `alibaba/happywan` at 480p costs about $0.05 per second.

Cheaper option: [fal](https://fal.ai/models/alibaba/happy-wan/text-to-video) sells the same model at half price until 14 January 2027, so about $0.13 for a 5-second 480p clip instead of $0.25 (checked 19 December 2026). [H3 Max Turbo](https://fal.ai/models/minimax/h3-max-turbo/text-to-video) costs about $0.13 too, with no end date. The scripts only call OpenRouter for now, so `scripts/remake.mjs` needs a small change first. Not tested yet.

Results land in:

- `media/full/` full-size files (private, only buyers can download)
- `public/previews/` small silent previews and first frames for the site
- `public/thumbs/` covers of the viral posts
- `data/reactions.json` and `data/viral.json` (you can edit these by hand). `data/sources.json` is the script's own to-do list and stays on your computer.

Add your own made-up people at the top of `scripts/remake.mjs`.

## 4. Take payments

1. In Stripe, copy your secret key (`sk_live_…`, or `sk_test_…` to try it first) into `STRIPE_SECRET_KEY`.
2. Set `NEXT_PUBLIC_SITE_URL` to your real address, like `https://yourdomain.com`.
3. Set `ACCESS_SECRET` to a long random string: `openssl rand -hex 32`. Never change it after launch, or buyer keys stop working.

Buyers pay on Stripe and come back to `/unlock`, where they get their API key. The same key restores access on a new device.

Change the price ladder in `site.config.ts` → `tiers`. `SOLD_OFFSET` lets you start further up the ladder.

### Optional: accounts with Supabase

Without this, buyers get back in with their API key. With it, they can also sign in with their email.

1. Make a project at [supabase.com](https://supabase.com), open **SQL Editor**, paste `supabase/schema.sql` and run it.
2. Under **Authentication > URL Configuration**, set the site URL to your address and add `https://yourdomain.com/auth/callback` as a redirect URL (and `http://localhost:3000/auth/callback` for testing). Keep **Confirm email** on.
3. Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. The last one is secret.
4. In Stripe, add a webhook to `https://yourdomain.com/api/stripe/webhook` with the event `checkout.session.completed`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.

"Sign in" shows up in the menu once the first two are set. This part is a starting point and has not been tested against a live project: search for `TODO` to see where to build on.

## 5. Put it online with Vercel

```bash
npm i -g vercel
vercel          # first deploy, answer the questions
```

Then in the Vercel dashboard → your project → Settings → Environment Variables, add everything from `.env.local` **except** `TIKHUB_API_TOKEN` and `OPENROUTER_API_KEY` (the site doesn't need them, only the scripts do). Run `vercel --prod`. Add your domain under Settings → Domains.

Every time you add reactions: run the pipeline, commit, and deploy again.

Big library (over about 200 MB of clips)? Upload the full files to Vercel Blob or Cloudflare R2 and put the full URL in each reaction's `file` field. The download route redirects buyers to it.

## 6. Let buyers use it with an agent

Buyers find this on `/docs`:

```bash
curl "https://yourdomain.com/api/reactions?emotion=shock" -H "Authorization: Bearer THEIR_KEY"
```

They can hand Claude Code their key and say: "Pick 3 shock reactions, put each in front of my app demo as a 2-second hook, export vertical 1080x1920."

## Good to know

- The demo clips in this repo are AI people. Covers of other people's TikTok posts are not included, so you see their numbers instead. Your own runs of the pipeline save them.
- Set your own numbers for `creatorCost` and `valuePerClip` in `site.config.ts`, or turn them off.
- Reactions are AI people, but the formats come from other creators' posts. Use `fresh` mode, and don't sell clips of real people.
- Only show results you can prove in `caseStudies`.
- TikTok links and covers expire, so `find:viral` saves the covers in `public/thumbs/`.

MIT license. Do what you want with it.
