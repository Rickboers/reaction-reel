import crypto from "node:crypto";

// This code is public, so a live site must never run on a guessable secret: anyone could make their own key.
function secret() {
  const s = process.env.ACCESS_SECRET;
  if (s && !s.startsWith("change-me")) return s;
  if (process.env.NODE_ENV === "production") throw new Error("Set ACCESS_SECRET to a long random string: openssl rand -hex 32");
  return "dev-secret";
}

// A buyer's key is "<stripe session id>.<signature>". The same key is the cookie and the API key.
export function sign(id: string) {
  const sig = crypto.createHmac("sha256", secret()).update(id).digest("base64url").slice(0, 32);
  return `${id}.${sig}`;
}

export function verify(token?: string | null) {
  if (!token) return false;
  const i = token.lastIndexOf(".");
  if (i < 1) return false;
  const a = Buffer.from(sign(token.slice(0, i)));
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const COOKIE = "rr_access";
