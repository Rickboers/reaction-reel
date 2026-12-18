import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseOn, supabaseUrl } from "@/lib/supabase/env";

// Keeps people signed in by refreshing their Supabase session. Does nothing when Supabase is off.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseOn) return response;
  const db = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await db.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|previews|thumbs|api/stripe|icon.svg).*)"],
};
