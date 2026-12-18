// Everything a seller would want to change lives here (copy, prices, features).
// Secrets and keys go in .env.local, never here.

export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "ReactionReel",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "usd",

  hero: {
    // {count} is the real number of reactions in data/reactions.json
    title: "{count} ready to post",
    subtitle: "so more people see your app",
    body:
      "Put one in front of your app demo and you have a hook. Every clip is an AI remake of a reaction that already got the views, so you skip the filming, the guessing and the creator bill.",
  },

  // "You vs a creator" block. Put in the price you were really quoted, or set to null to hide the block.
  creatorCost: { price: "$900", period: "a month", label: "roughly what one UGC creator costs" } as
    | { price: string; period: string; label: string }
    | null,

  // What one clip from a real creator would cost. The landing page adds it up (clips x this),
  // and only shows the total once it is higher than your price.
  valuePerClip: 12,
  // One extra line in the offer, e.g. "Bonus: a 20-minute hook review with me". Empty = hidden.
  bonus: "",

  // Price ladder: each tier has a set number of spots. When they sell out the price moves up and never comes back down.
  tiers: [
    { price: 49, spots: 10 },
    { price: 69, spots: 10 },
    { price: 99, spots: 90 },
    { price: 149, spots: 30 },
    { price: 199, spots: 30 },
    { price: 249, spots: 30 },
    { price: 299, spots: 30 },
    { price: 399, spots: 30 },
    { price: 499, spots: Infinity },
  ],

  features: [
    "Download every clip, full size, no watermark",
    "New clips land in your library at no extra cost",
    "Viral app videos with the hook and caption to learn from",
    "Your own API key, so Claude Code can pick and edit for you",
    "Pay one time, use it on all your devices",
  ],

  // Your own story and results. Only fill these with things you can prove. Empty = the section is hidden.
  proof: null as null | { title: string; highlight: string; quote: string; by: string },
  caseStudies: [] as { name: string; handle?: string; quote: string; url?: string }[],

  // /examples: a hook line for each emotion. Every one becomes a ready-made prompt.
  examples: [
    { emotion: "surprise", hook: "hold on, my phone can do this now?" },
    { emotion: "surprise", hook: "I just deleted 3 other apps" },
    { emotion: "shock", hook: "I did this by hand for 3 years" },
    { emotion: "confused", hook: "so nobody was going to tell me about this app" },
    { emotion: "laugh", hook: "me showing this app to everyone I know" },
    { emotion: "annoyed", hook: "all the hours I could have saved" },
    { emotion: "excited", hook: "ok this one stays on my home screen" },
  ],

  closing: { title: "Post your first hook", highlight: "today." },
};

export type Tier = { price: number; spots: number };
