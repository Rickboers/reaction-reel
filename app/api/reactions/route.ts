import { NextResponse, type NextRequest } from "next/server";
import { reactions } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import { site } from "@/site.config";

// Agent-friendly list of reactions. Needs the buyer's API key (Authorization: Bearer ...).
export async function GET(req: NextRequest) {
  if (!(await hasAccess())) return NextResponse.json({ error: "Missing or wrong API key" }, { status: 401 });
  const emotion = req.nextUrl.searchParams.get("emotion");
  const limit = Number(req.nextUrl.searchParams.get("limit") || 1000);
  const base = site.url.replace(/\/$/, "");
  const list = reactions
    .filter((r) => !emotion || r.emotion === emotion)
    .slice(0, limit)
    .map((r) => ({
      id: r.id,
      name: r.name,
      emotion: r.emotion,
      preview: base + r.preview,
      download: `${base}/api/download/${r.id}`,
      source: r.source ? { url: r.source.url, views: r.source.views, author: r.source.author } : null,
    }));
  return NextResponse.json(list);
}
