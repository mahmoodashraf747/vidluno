import { spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fetchVimeoInfo, vimeoIds } from "./vimeo";

const CANDIDATES = [
  process.env.YTDLP_PATH,
  path.join(process.cwd(), "bin", "yt-dlp"),
  path.join(process.cwd(), "..", "bin", "yt-dlp"),
  "/opt/render/project/src/bin/yt-dlp",
  "/app/bin/yt-dlp",
].filter(Boolean) as string[];

let cachedBin: string | null | undefined;

export function ytdlpPath(): string | null {
  if (cachedBin !== undefined) return cachedBin;
  cachedBin = CANDIDATES.find((p) => {
    try {
      return existsSync(p);
    } catch {
      return false;
    }
  }) ?? null;
  return cachedBin;
}

export function ffmpegPath(): string | null {
  const candidates = [
    process.env.FFMPEG_PATH,
    path.join(process.cwd(), "bin", "ffmpeg"),
    "/opt/render/project/src/bin/ffmpeg",
    "/usr/bin/ffmpeg",
    "/usr/local/bin/ffmpeg",
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p)) ?? null;
}

const BASE_ARGS = [
  "--no-playlist",
  "--no-warnings",
  "--no-call-home",
  "--no-cache-dir",
  "--socket-timeout",
  "20",
  "--retries",
  "2",
];

export type RunResult = { code: number | null; stdout: string; stderr: string; timedOut: boolean };

/**
 * Per-host extractor arguments. Dailymotion only answers a browser TLS
 * fingerprint, so its extractor needs impersonation; the standalone yt-dlp
 * build bundles curl_cffi for it.
 */
function hostArgs(url: string): string[] {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (/(^|\.)(dailymotion\.com|dai\.ly)$/i.test(host)) return ["--impersonate", "chrome"];
  } catch {}
  return [];
}

export function runYtdlp(args: string[], timeoutMs = 60_000): Promise<RunResult> {
  const bin = ytdlpPath();
  if (!bin) {
    return Promise.resolve({ code: -1, stdout: "", stderr: "EXTRACTOR_MISSING", timedOut: false });
  }
  return new Promise((resolve) => {
    const child = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    child.stdout.on("data", (d) => {
      if (stdout.length < 8_000_000) stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      if (stderr.length < 20_000) stderr += d.toString();
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: String(err), timedOut });
    });
  });
}

export type MediaInfo = {
  title: string;
  author: string | null;
  durationSec: number | null;
  thumbnail: string | null;
  webpageUrl: string;
  extractor: string;
  isLive: boolean;
};

export type FormatOption = {
  id: string;
  label: string;
  quality: string;
  ext: string;
  sizeBytes: number | null;
  selector: string;
  merged: boolean;
};

type RawFormat = {
  format_id?: string;
  ext?: string;
  height?: number | null;
  vcodec?: string;
  acodec?: string;
  filesize?: number | null;
  filesize_approx?: number | null;
  tbr?: number | null;
};

/** Vimeo: read the public player config instead of yt-dlp, which now wants a session. */
async function extractVimeo(
  url: string,
): Promise<{ ok: true; media: MediaInfo; formats: FormatOption[] } | { ok: false; code: string; detail: string }> {
  const result = await fetchVimeoInfo(url);
  if (!result.ok) return result;
  const info = result.info;

  const formats: FormatOption[] = info.progressive.map((p) => ({
    id: `vimeo-${p.height}`,
    label: `${p.height}p`,
    quality: `${p.height}p`,
    ext: "mp4",
    sizeBytes: null,
    selector: `vimeo-${p.height}`,
    merged: false,
  }));

  if (!formats.length && info.hlsUrl) {
    formats.push({
      id: "vimeo-hls",
      label: "Best available",
      quality: "auto",
      ext: "mp4",
      sizeBytes: null,
      selector: "vimeo-hls",
      merged: true,
    });
  }
  if (!formats.length) {
    return info.drm
      ? { ok: false, code: "PROTECTED", detail: "vimeo serves this video with DRM" }
      : { ok: false, code: "NO_FORMATS", detail: "no downloadable stream published" };
  }

  return {
    ok: true,
    media: {
      title: info.title,
      author: null,
      durationSec: info.durationSec,
      thumbnail: info.thumbnail,
      webpageUrl: url,
      extractor: "vimeo",
      isLive: false,
    },
    formats,
  };
}

export async function extractInfo(url: string): Promise<
  { ok: true; media: MediaInfo; formats: FormatOption[] } | { ok: false; code: string; detail: string }
> {
  if (vimeoIds(url)) return extractVimeo(url);
  const res = await runYtdlp(["-J", ...BASE_ARGS, ...hostArgs(url), "--", url], 75_000);
  if (res.stderr === "EXTRACTOR_MISSING") return { ok: false, code: "EXTRACTOR_MISSING", detail: "" };
  if (res.timedOut) return { ok: false, code: "TIMEOUT", detail: "extractor timed out" };
  if (res.code !== 0 || !res.stdout.trim()) {
    return { ok: false, code: classify(res.stderr), detail: firstLine(res.stderr) };
  }
  let info: any;
  try {
    info = JSON.parse(res.stdout);
  } catch {
    return { ok: false, code: "SERVER_ERROR", detail: "unreadable extractor output" };
  }
  if (info._type === "playlist" && Array.isArray(info.entries) && info.entries.length) {
    info = info.entries[0];
  }
  const formats: RawFormat[] = Array.isArray(info.formats) ? info.formats : [];
  const hasVideo = formats.some((f) => f.vcodec && f.vcodec !== "none");
  if (!hasVideo) return { ok: false, code: "NO_FORMATS", detail: "no video stream published" };

  const heights = Array.from(
    new Set(formats.filter((f) => f.vcodec && f.vcodec !== "none" && f.height).map((f) => Number(f.height))),
  ).sort((a, b) => b - a);

  const audioSize = Math.max(
    0,
    ...formats.filter((f) => f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"))
      .map((f) => Number(f.filesize || f.filesize_approx || 0)),
  );

  const optionFor = (height: number): FormatOption => {
    const near = formats
      .filter((f) => f.vcodec && f.vcodec !== "none" && f.height && Number(f.height) <= height)
      .sort((a, b) => Number(b.height) - Number(a.height))[0];
    const videoSize = Number(near?.filesize || near?.filesize_approx || 0);
    return {
      id: `mp4-${height}`,
      label: `${height}p`,
      quality: `${height}p`,
      ext: "mp4",
      sizeBytes: videoSize ? videoSize + audioSize : null,
      // avc1 first: AV1 saves bandwidth but does not play on older phones.
      // The trailing /bv*+ba/b keeps a quality the source does not publish
      // exactly (portrait videos report the long side as height) from failing.
      selector: [
        `bv*[height<=${height}][vcodec^=avc1]+ba[ext=m4a]`,
        `bv*[height<=${height}][vcodec^=avc1]+ba`,
        `bv*[height<=${height}][ext=mp4]+ba[ext=m4a]`,
        `b[height<=${height}][ext=mp4]`,
        `bv*[height<=${height}]+ba`,
        `b[height<=${height}]`,
        `bv*[vcodec^=avc1]+ba`,
        `bv*+ba/b`,
      ].join("/"),
      merged: true,
    };
  };

  const targets = [1080, 720, 480].filter((h) => heights.some((x) => x >= h));
  if (!targets.length && heights.length) targets.push(heights[heights.length - 1]);
  const options: FormatOption[] = targets.map(optionFor);
  const top = heights[0];
  if (top && !targets.includes(top)) {
    options.unshift({ ...optionFor(top), id: "mp4-best", label: `${top}p (best)`, quality: `${top}p` });
  }
  if (!options.length) {
    options.push({
      id: "mp4-best",
      label: "Best available",
      quality: "auto",
      ext: "mp4",
      sizeBytes: null,
      selector: "bv*+ba/b",
      merged: true,
    });
  }

  return {
    ok: true,
    media: {
      title: String(info.title || "Untitled video").slice(0, 300),
      author: info.uploader || info.channel || info.creator || null,
      durationSec: typeof info.duration === "number" ? Math.round(info.duration) : null,
      thumbnail: typeof info.thumbnail === "string" ? info.thumbnail : null,
      webpageUrl: String(info.webpage_url || url),
      extractor: String(info.extractor_key || info.extractor || ""),
      isLive: Boolean(info.is_live),
    },
    formats: options,
  };
}

/** Downloads a single format into a temp file and returns its path + size. */
export async function downloadToTemp(
  url: string,
  selector: string,
  timeoutMs = 300_000,
): Promise<{ ok: true; file: string; size: number; dir: string } | { ok: false; code: string; detail: string }> {
  if (selector.startsWith("vimeo-") && vimeoIds(url)) return downloadVimeo(url, selector, timeoutMs);
  const bin = ytdlpPath();
  if (!bin) return { ok: false, code: "EXTRACTOR_MISSING", detail: "" };
  const dir = path.join(os.tmpdir(), `vidluno-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  mkdirSync(dir, { recursive: true });
  const ffmpeg = ffmpegPath();
  const args = [
    "-f",
    selector,
    ...BASE_ARGS,
    ...hostArgs(url),
    "--no-mtime",
    "-o",
    path.join(dir, "media.%(ext)s"),
  ];
  if (ffmpeg) args.push("--ffmpeg-location", ffmpeg, "--merge-output-format", "mp4");
  args.push("--", url);

  const res = await runYtdlp(args, timeoutMs);
  if (res.timedOut || res.code !== 0) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: res.timedOut ? "TIMEOUT" : classify(res.stderr), detail: firstLine(res.stderr) };
  }
  const file = ["media.mp4", "media.webm", "media.mkv", "media.m4a"]
    .map((n) => path.join(dir, n))
    .find((p) => existsSync(p));
  if (!file) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "SERVER_ERROR", detail: "no output file" };
  }
  return { ok: true, file, size: statSync(file).size, dir };
}

/** Streams a Vimeo progressive rendition (or its HLS playlist through yt-dlp) to a temp file. */
async function downloadVimeo(
  url: string,
  selector: string,
  timeoutMs: number,
): Promise<{ ok: true; file: string; size: number; dir: string } | { ok: false; code: string; detail: string }> {
  const dir = path.join(os.tmpdir(), `vidluno-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  mkdirSync(dir, { recursive: true });

  const result = await fetchVimeoInfo(url);
  if (!result.ok) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: result.code, detail: result.detail };
  }
  const info = result.info;

  if (selector === "vimeo-hls") {
    if (!info.hlsUrl) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "NO_FORMATS", detail: "no playlist published" };
    }
    const ffmpeg = ffmpegPath();
    const args = ["-f", "bv*+ba/b", ...BASE_ARGS, "--no-mtime", "-o", path.join(dir, "media.%(ext)s")];
    if (ffmpeg) args.push("--ffmpeg-location", ffmpeg, "--merge-output-format", "mp4");
    args.push("--", info.hlsUrl);
    const res = await runYtdlp(args, timeoutMs);
    if (res.timedOut || res.code !== 0) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: res.timedOut ? "TIMEOUT" : classify(res.stderr), detail: firstLine(res.stderr) };
    }
    const file = ["media.mp4", "media.webm", "media.mkv"].map((n) => path.join(dir, n)).find((p) => existsSync(p));
    if (!file) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "SERVER_ERROR", detail: "no output file" };
    }
    return { ok: true, file, size: statSync(file).size, dir };
  }

  const height = Number(selector.replace("vimeo-", ""));
  const pick = info.progressive.find((p) => p.height === height) ?? info.progressive[0];
  if (!pick) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "NO_FORMATS", detail: "that quality is gone" };
  }

  const file = path.join(dir, "media.mp4");
  try {
    const res = await fetch(pick.url, {
      headers: { "user-agent": "Mozilla/5.0", referer: "https://player.vimeo.com/" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok || !res.body) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "UNAVAILABLE", detail: `cdn returned ${res.status}` };
    }
    await pipeline(Readable.fromWeb(res.body as any), createWriteStream(file));
  } catch {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "TIMEOUT", detail: "cdn did not finish sending" };
  }
  return { ok: true, file, size: statSync(file).size, dir };
}

function firstLine(s: string): string {
  return (s || "").split("\n").filter(Boolean).slice(-1)[0]?.slice(0, 300) ?? "";
}

export function classify(stderr: string): string {
  const s = (stderr || "").toLowerCase();
  if (/private|login|sign in|authentication|account|members[- ]only/.test(s)) return "PRIVATE_OR_LOGIN";
  if (/not available in your country|geo|region/.test(s)) return "GEO_BLOCKED";
  if (/drm|protected/.test(s)) return "PROTECTED";
  if (/removed|deleted|unavailable|404|not found/.test(s)) return "UNAVAILABLE";
  if (/unsupported url|no suitable extractor/.test(s)) return "UNSUPPORTED_PLATFORM";
  if (/no video formats|requested format is not available/.test(s)) return "NO_FORMATS";
  return "SERVER_ERROR";
}
