import { NextResponse, type NextRequest } from "next/server";
import { stripe } from "@/lib/pricing";
import { sign, verify, COOKIE } from "@/lib/auth";

const YEAR = 60 * 60 * 24 * 365;

function withCookie(req: NextRequest, token: string, status = 307) {
  const res = NextResponse.redirect(new URL("/unlock", req.url), status);
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.nextUrl.protocol === "https:",
    maxAge: 10 * YEAR,
    path: "/",
  });
  return res;
}

// Stripe sends buyers here after paying. We check the payment, then give them their key as a cookie.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("session_id");
  if (!id || !stripe) return NextResponse.redirect(new URL("/#pricing", req.url));
  const s = await stripe.checkout.sessions.retrieve(id);
  if (s.payment_status !== "paid" || s.metadata?.app !== "reaction-reel") {
    return NextResponse.redirect(new URL("/#pricing", req.url));
  }
  return withCookie(req, sign(id));
}

// Restore access on a new device by pasting the API key.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const key = String(form.get("key") || "").trim();
  if (!verify(key)) return NextResponse.redirect(new URL("/unlock?bad=1", req.url), 303);
  return withCookie(req, key, 303);
}
