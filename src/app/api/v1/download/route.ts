import { createReadStream } from "node:fs";
import { readdir, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ALLOWED_SELECTOR, verifyDownloadToken } from "@/lib/tokens";
import { downloadToTemp } from "@/lib/ytdlp";
import { detectPlatform } from "@/lib/platforms";
import { platformAvailable, platformRefusal } from "@/lib/platform-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`download:${ip}`, 15, 10 * 60_000);
  if (!rl.ok) {
    return NextResponse.json({ ok: false, code: "RATE_LIMITED" }, { status: 429 });
  }

  const token = new URL(req.url).searchParams.get("t") || "";
  const payload = verifyDownloadToken(token);
  if (!payload) {
    return NextResponse.json({ ok: false, code: "BAD_TOKEN" }, { status: 400 });
  }
  const platform = detectPlatform(payload.u);
  if (!platform || !ALLOWED_SELECTOR.test(payload.s)) {
    return NextResponse.json({ ok: false, code: "UNSUPPORTED_PLATFORM" }, { status: 422 });
  }
  // A token minted while a platform was offered must not survive the platform
  // being turned off, so the same rule is applied again here.
  if (!platformAvailable(platform.id)) {
    return NextResponse.json({ ok: false, ...platformRefusal(platform.id, platform.name) }, { status: 422 });
  }

  const maxMb = Number(process.env.MAX_DOWNLOAD_MB || 300);
  const out = await downloadToTemp(payload.u, payload.s);
  if (!out.ok) {
    const status = out.code === "TIMEOUT" ? 504 : out.code === "EXTRACTOR_MISSING" ? 503 : 422;
    return NextResponse.json({ ok: false, code: out.code }, { status });
  }
  if (out.size > maxMb * 1024 * 1024) {
    await rm(out.dir, { recursive: true, force: true });
    return NextResponse.json({ ok: false, code: "TOO_LARGE" }, { status: 413 });
  }

  // Temp files are swept on the next download request; this keeps the response stream intact.
  sweepTemp();
  const stream = Readable.toWeb(createReadStream(out.file)) as ReadableStream<Uint8Array>;

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(out.size),
      "Content-Disposition": `attachment; filename="${payload.f.replace(/["\\]/g, "")}"`,
      "Cache-Control": "no-store",
    },
  });
}

/** Removes leftover temp directories from earlier downloads (best effort). */
async function sweepTemp() {
  const root = os.tmpdir();
  try {
    const entries = await readdir(root);
    const cutoff = Date.now() - 15 * 60_000;
    await Promise.all(
      entries
        .filter((n) => n.startsWith("vidluno-"))
        .map(async (n) => {
          const full = path.join(root, n);
          try {
            const st = await stat(full);
            if (st.mtimeMs < cutoff) await rm(full, { recursive: true, force: true });
          } catch {}
        }),
    );
  } catch {}
}
