import { NextResponse } from "next/server";
import { detectPlatform } from "@/lib/platforms";
import { platformAvailable, platformRefusal } from "@/lib/platform-status";
import { ffmpegPath, ytdlpPath } from "@/lib/ytdlp";
import { extractInfoCached } from "@/lib/extract-cache";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { safeFileName, signDownloadToken } from "@/lib/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const TOKEN_TTL = 30 * 60; // seconds

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`resolve:${ip}`, 30, 10 * 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", retryAfter: rl.retryAfter },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_URL" }, { status: 400 });
  }

  const raw = typeof body?.url === "string" ? body.url.trim() : "";
  if (!raw || raw.length > 2048) {
    return NextResponse.json({ ok: false, code: "INVALID_URL" }, { status: 400 });
  }
  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_URL" }, { status: 400 });
  }
  const platform = detectPlatform(url.toString());
  if (!platform) {
    return NextResponse.json({ ok: false, code: "UNSUPPORTED_PLATFORM" }, { status: 422 });
  }
  // Availability is decided here, before the extractor is looked up or run:
  // a platform the site calls unavailable never gets a format list or a URL.
  if (!platformAvailable(platform.id)) {
    return NextResponse.json({ ok: false, ...platformRefusal(platform.id, platform.name) }, { status: 422 });
  }
  if (!ytdlpPath()) {
    return NextResponse.json({ ok: false, code: "EXTRACTOR_MISSING" }, { status: 503 });
  }

  const result = await extractInfoCached(url.toString());
  if (!result.ok) {
    const status = result.code === "TIMEOUT" ? 504 : result.code === "EXTRACTOR_MISSING" ? 503 : 422;
    return NextResponse.json({ ok: false, code: result.code }, { status });
  }

  const now = Math.floor(Date.now() / 1000);
  const formats = result.formats.map((f) => ({
    id: f.id,
    label: f.label,
    quality: f.quality,
    ext: f.ext,
    sizeBytes: f.sizeBytes,
    url: `/api/v1/download?t=${encodeURIComponent(
      signDownloadToken({
        u: url.toString(),
        s: f.selector,
        f: safeFileName(result.media.title, f.quality),
        e: now + TOKEN_TTL,
        d: f.directUrl || undefined,
        h: f.directHeaders || undefined,
        z: f.sizeBytes || undefined,
      }),
    )}`,
  }));

  return NextResponse.json({
    ok: true,
    platform: { id: platform.id, name: platform.name },
    media: result.media,
    formats,
    notices: ffmpegPath() ? [] : ["NO_MERGE"],
  });
}
