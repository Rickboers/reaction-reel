import { NextResponse, type NextRequest } from "next/server";
import { supabaseOn } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

// The link in the sign-in email lands here.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (supabaseOn && code) {
    const { error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/account", req.url));
  }
  return NextResponse.redirect(new URL("/login?bad=1", req.url));
}
