import { NextResponse } from "next/server";
import { PLATFORMS } from "@/lib/platforms";
import { ffmpegPath, ytdlpPath } from "@/lib/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "vidluno-api",
    version: "1.0.0",
    extractor: Boolean(ytdlpPath()),
    merge: Boolean(ffmpegPath()),
    platforms: PLATFORMS.map((p) => ({ id: p.id, status: p.status, note: p.note.en })),
    time: new Date().toISOString(),
  });
}
