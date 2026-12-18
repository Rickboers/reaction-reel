import { NextResponse, type NextRequest } from "next/server";
import { accessReady, sign, COOKIE } from "@/lib/auth";

// Local testing only: gives you buyer access without paying. Disabled once Stripe is set up or on a real domain.
export async function GET(req: NextRequest) {
  const local = ["localhost", "127.0.0.1"].includes(req.nextUrl.hostname);
  if (!local || process.env.STRIPE_SECRET_KEY) return new NextResponse("Not available", { status: 404 });
  if (!accessReady()) return new NextResponse("Set ACCESS_SECRET in .env.local first", { status: 400 });
  const res = NextResponse.redirect(new URL("/unlock", req.url));
  res.cookies.set(COOKIE, sign("demo_" + Date.now()), { httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}
