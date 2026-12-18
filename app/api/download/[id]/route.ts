import { NextResponse, type NextRequest } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { reactions, freeIds } from "@/lib/data";
import { hasAccess } from "@/lib/access";

// Full-size files live in media/full (not public). Free demo clips and buyers can download them.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = reactions.find((x) => x.id === id);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!freeIds.has(id) && !(await hasAccess())) {
    return NextResponse.json({ error: "Buy access to download this one" }, { status: 401 });
  }
  // A full URL (e.g. Vercel Blob, R2) works too for big libraries.
  if (/^https?:\/\//.test(r.file)) return NextResponse.redirect(r.file);
  const file = path.join(process.cwd(), "media", "full", path.basename(r.file));
  if (!fs.existsSync(file)) return NextResponse.json({ error: "File missing" }, { status: 404 });
  const buf = fs.readFileSync(file);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": `attachment; filename="${r.name}-${r.emotion}-${r.id}.mp4"`,
    },
  });
}
