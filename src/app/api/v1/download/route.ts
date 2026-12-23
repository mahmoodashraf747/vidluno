import { createReadStream } from "node:fs";
import { readdir, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ALLOWED_SELECTOR, verifyDownloadToken } from "@/lib/tokens";
import { downloadToTemp, fetchDirectToTemp } from "@/lib/ytdlp";
import { detectPlatform } from "@/lib/platforms";
import { platformAvailable, platformRefusal } from "@/lib/platform-status";
import { errorResponse } from "@/lib/http-errors";
import { acquireSlot, releaseSlot } from "@/lib/concurrency";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`download:${ip}`, 15, 10 * 60_000);
  if (!rl.ok) {
    return errorResponse(req, "RATE_LIMITED", 429);
  }

  const token = new URL(req.url).searchParams.get("t") || "";
  const payload = verifyDownloadToken(token);
  if (!payload) {
    return errorResponse(req, "BAD_TOKEN", 400);
  }
  const platform = detectPlatform(payload.u);
  if (!platform || !ALLOWED_SELECTOR.test(payload.s)) {
    return errorResponse(req, "UNSUPPORTED_PLATFORM", 422);
  }
  // A token minted while a platform was offered must not survive the platform
  // being turned off, so the same rule is applied again here.
  if (!platformAvailable(platform.id)) {
    return NextResponse.json({ ok: false, ...platformRefusal(platform.id, platform.name) }, { status: 422 });
  }

  const maxMb = Number(process.env.MAX_DOWNLOAD_MB || 300);
  // One slot per download: the instance is small and a burst of requests would
  // otherwise start an extractor for each one and slow all of them down.
  if (!(await acquireSlot())) {
    return errorResponse(req, "BUSY", 429);
  }
  // The extractor already handed us the platform's own file URL, so the common
  // case needs no second extraction. A refusal, a short read or a size that
  // does not match falls through to a fresh extraction below.
  let out: Awaited<ReturnType<typeof downloadToTemp>> | null = null;
  if (payload.d) {
    const direct = await fetchDirectToTemp(
      payload.d,
      { ...(payload.h || {}), ...(payload.h && payload.h["User-Agent"] ? {} : { "User-Agent": "Mozilla/5.0" }) },
      maxMb * 1024 * 1024,
      payload.z ?? null,
    );
    if (direct.ok) out = direct;
  }
  try {
    if (!out) out = await downloadToTemp(payload.u, payload.s, 300_000, req.signal);
  } catch (err) {
    releaseSlot();
    throw err;
  }
  if (!out || !out.ok) {
    releaseSlot();
    if (out.code === "ABORTED") return new Response(null, { status: 499 });
    const status = out.code === "TIMEOUT" ? 504 : out.code === "EXTRACTOR_MISSING" ? 503 : 422;
    return errorResponse(req, out.code, status);
  }
  if (out.size > maxMb * 1024 * 1024) {
    releaseSlot();
    await rm(out.dir, { recursive: true, force: true });
    return errorResponse(req, "TOO_LARGE", 413);
  }

  // Temp files are swept on the next download request; this keeps the response stream intact.
  sweepTemp();
  const nodeStream = createReadStream(out.file);
  // The temp directory lives exactly as long as the response: when the stream
  // ends, errors or the client disappears, the slot is freed and the file is
  // removed, instead of waiting for the next request to sweep it.
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    releaseSlot();
    rm(out.dir, { recursive: true, force: true }).catch(() => {});
  };
  nodeStream.on("close", cleanup);
  nodeStream.on("error", cleanup);
  const stream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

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
