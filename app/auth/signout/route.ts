import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/auth";
import { supabaseOn } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  if (supabaseOn) await (await supabaseServer()).auth.signOut();
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  res.cookies.delete(COOKIE);
  return res;
}
