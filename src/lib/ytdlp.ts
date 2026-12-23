import { spawn } from "node:child_process";
import { closeSync, createWriteStream, existsSync, mkdirSync, openSync, readSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { detectPlatform } from "./platforms";
import { platformAvailable } from "./platform-status";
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

export type RunResult = { code: number | null; stdout: string; stderr: string; timedOut: boolean; aborted?: boolean };

/** The platform id when this URL belongs to a platform the site marks
 *  unavailable, so nothing downstream reaches an extractor for it. */
export function unavailablePlatform(url: string): string | null {
  const platform = detectPlatform(url);
  if (!platform) return null;
  return platformAvailable(platform.id) ? null : platform.id;
}


/** A file only counts as media when it is big enough to hold one and starts
 *  with a container header we can play. A truncated download, a saved error
 *  page or a stub left behind by a failed merge must never reach the user. */
const MIN_MEDIA_BYTES = 1024;

export function mediaProblem(file: string, size: number): string | null {
  if (size < MIN_MEDIA_BYTES) return `file is ${size} bytes`;
  const head = Buffer.alloc(16);
  try {
    const fd = openSync(file, "r");
    readSync(fd, head, 0, 16, 0);
    closeSync(fd);
  } catch {
    return "file could not be read";
  }
  const hex = head.toString("hex");
  const isMp4 = head.subarray(4, 8).toString("latin1") === "ftyp";
  const isMatroska = hex.startsWith("1a45dfa3");
  const isAac = head[0] === 0xff && (head[1] & 0xf6) === 0xf0;
  const isId3 = head.subarray(0, 3).toString("latin1") === "ID3";
  if (isMp4 || isMatroska || isAac || isId3) return null;
  return `unexpected header ${hex.slice(0, 8)}`;
}

export function runYtdlp(args: string[], timeoutMs = 60_000, signal?: AbortSignal): Promise<RunResult> {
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
    // The visitor closed the tab or navigated away: stop the extractor now
    // instead of leaving it to finish work nobody will receive.
    const onAbort = () => child.kill("SIGKILL");
    if (signal) {
      if (signal.aborted) onAbort();
      else signal.addEventListener("abort", onAbort, { once: true });
    }
    child.stdout.on("data", (d) => {
      if (stdout.length < 8_000_000) stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      if (stderr.length < 20_000) stderr += d.toString();
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve({ code, stdout, stderr, timedOut, aborted: Boolean(signal?.aborted) });
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve({ code: -1, stdout, stderr: String(err), timedOut, aborted: Boolean(signal?.aborted) });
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
  /** The platform's own file URL, when this quality is a single file. It lets
   *  the download skip a second extraction; merged qualities have no single
   *  URL and fall back to the extractor. */
  directUrl?: string | null;
  directHeaders?: Record<string, string> | null;
};

type RawFormat = {
  format_id?: string;
  url?: string;
  http_headers?: Record<string, string>;
  ext?: string;
  height?: number | null;
  width?: number | null;
  format_note?: string | null;
  video_ext?: string | null;
  audio_ext?: string | null;
  vcodec?: string;
  acodec?: string;
  filesize?: number | null;
  filesize_approx?: number | null;
  tbr?: number | null;
};

/** A stream carries video if it says so, or if it is a video container without
 *  codec details, which is how Facebook reports its "sd" and "hd" formats. */
function isVideoFormat(f: RawFormat): boolean {
  const vcodec = String(f.vcodec ?? "").toLowerCase();
  if (vcodec && vcodec !== "none") return true;
  const videoExt = String(f.video_ext ?? "").toLowerCase();
  return Boolean(videoExt && videoExt !== "none" && vcodec !== "none");
}

/** The label people expect: the short side, so a 1080x1920 reel is 1080p.
 *  Falls back to the extractor's own naming when it publishes no dimensions. */
function qualityOf(f: RawFormat): { label: string; q: number } {
  const w = Number(f.width) || 0;
  const h = Number(f.height) || 0;
  if (w && h) {
    const q = Math.min(w, h);
    return { label: `${q}p`, q };
  }
  const id = String(f.format_id || "");
  const match = id.match(/(\d{3,4})p/i);
  if (match) return { label: `${match[1]}p`, q: Number(match[1]) };
  if (/^hd$/i.test(id)) return { label: "HD", q: 720 };
  if (/^sd$/i.test(id)) return { label: "SD", q: 480 };
  const note = String(f.format_note || "").trim();
  return { label: note || "Auto", q: 0 };
}

/** h264 first because it plays everywhere, then the larger file, then clean over watermarked. */
function betterFormat(a: RawFormat, b: RawFormat): boolean {
  const score = (f: RawFormat) => {
    const codec = String(f.vcodec ?? "").toLowerCase();
    const compat = codec.startsWith("h264") || codec.startsWith("avc1") ? 2 : codec.startsWith("h265") || codec.startsWith("hev1") ? 1 : 0;
    const clean = /watermark/i.test(String(f.format_note || "")) ? 0 : 1;
    const size = Number(f.filesize || f.filesize_approx || 0);
    return clean * 1_000_000_000 + compat * 100_000_000 + size;
  };
  return score(a) > score(b);
}

/** Best audio-only stream, preferring m4a so the merge needs no re-encode. */
function pickAudio(formats: RawFormat[]): RawFormat | null {
  const audioOnly = formats.filter((f) => {
    const vcodec = String(f.vcodec ?? "").toLowerCase();
    const acodec = String(f.acodec ?? "").toLowerCase();
    return (!vcodec || vcodec === "none") && acodec && acodec !== "none";
  });
  if (!audioOnly.length) return null;
  return audioOnly.sort((a, b) => {
    const m4a = (f: RawFormat) => (String(f.ext).toLowerCase() === "m4a" ? 1 : 0);
    return m4a(b) - m4a(a) || Number(b.tbr || 0) - Number(a.tbr || 0);
  })[0];
}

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
  // The routes refuse first; this keeps any future caller honest too.
  const blocked = unavailablePlatform(url);
  if (blocked) return { ok: false, code: "PLATFORM_UNAVAILABLE", detail: blocked };
  if (vimeoIds(url)) return extractVimeo(url);
  const res = await runYtdlp(["-J", ...BASE_ARGS, "--", url], 75_000);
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
  if (info?._type === "playlist" && Array.isArray(info.entries) && info.entries.length) {
    info = info.entries[0];
  }
  const raw: RawFormat[] = Array.isArray(info.formats) ? info.formats : [];
  const formats = raw.filter(isVideoFormat);
  if (!formats.length) return { ok: false, code: "NO_FORMATS", detail: "no video stream published" };

  // One option per quality the source actually publishes, and each option names
  // the format it will fetch, so the file matches the label the user picked.
  const audio = pickAudio(raw);
  // A watermarked copy is never the best answer when a clean one exists.
  const clean = formats.filter((f) => !/watermark/i.test(String(f.format_note || "")));
  const candidates = clean.length ? clean : formats;
  const byQuality = new Map<string, { format: RawFormat; q: number }>();
  for (const f of candidates) {
    const { label, q } = qualityOf(f);
    const current = byQuality.get(label);
    if (!current || betterFormat(f, current.format)) byQuality.set(label, { format: f, q });
  }

  const entries = Array.from(byQuality.entries());
  const labelled = entries.filter(([, entry]) => entry.q > 0);
  // Drop "Auto" style entries when the source also published real dimensions.
  const ranked = (labelled.length ? labelled : entries)
    .sort((a, b) => b[1].q - a[1].q)
    .slice(0, 5);

  const options: FormatOption[] = ranked.map(([label, entry], index) => {
    const f = entry.format;
    const videoOnly = String(f.acodec ?? "").toLowerCase() === "none";
    const audioId = audio && audio.format_id ? String(audio.format_id) : "ba";
    const exact = videoOnly ? `${f.format_id}+${audioId}` : String(f.format_id);
    const longSide = Math.max(Number(f.height) || 0, Number(f.width) || 0);
    const fallback = longSide ? `bv*[height<=${longSide}]+ba/b` : "bv*+ba/b";
    const videoSize = Number(f.filesize || f.filesize_approx || 0);
    const audioSize = videoOnly && audio ? Number(audio.filesize || audio.filesize_approx || 0) : 0;
    return {
      id: `q-${index}`,
      label,
      quality: label,
      ext: f.ext === "webm" ? "webm" : "mp4",
      sizeBytes: videoSize ? videoSize + audioSize : null,
      selector: `${exact}/${fallback}`,
      merged: videoOnly,
      directUrl: !videoOnly && typeof f.url === "string" ? f.url : null,
      directHeaders: !videoOnly && f.http_headers ? (f.http_headers as Record<string, string>) : null,
    };
  });

  if (!options.length) {
    options.push({
      id: "q-best",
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

/** Every path that hands back a file goes through here, so the media check
 *  cannot be skipped by one extractor and applied by another. */
function finish(
  dir: string,
  file: string,
): { ok: true; file: string; size: number; dir: string } | { ok: false; code: string; detail: string } {
  const size = statSync(file).size;
  const problem = mediaProblem(file, size);
  if (problem) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "INVALID_MEDIA", detail: problem };
  }
  return { ok: true, file, size, dir };
}

/** Downloads the platform's own file URL with the headers it asks for, which
 *  skips a second extraction. Anything unexpected (a refusal, a short read, a
 *  size that does not match what the extractor promised) returns ok:false so
 *  the caller can fall back to a fresh extraction. */
export async function fetchDirectToTemp(
  url: string,
  headers: Record<string, string>,
  maxBytes: number,
  expected: number | null,
  timeoutMs = 180_000,
): Promise<{ ok: true; file: string; size: number; dir: string } | { ok: false; code: string; detail: string }> {
  const dir = path.join(os.tmpdir(), `vidluno-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "media.mp4");
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok || !res.body) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: `HTTP_${res.status}`, detail: `direct url answered ${res.status}` };
    }
    const announced = Number(res.headers.get("content-length") || 0);
    if (announced && announced > maxBytes) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "TOO_LARGE", detail: `${announced} bytes` };
    }
    await pipeline(Readable.fromWeb(res.body as any), createWriteStream(file));
    const size = statSync(file).size;
    if (announced && size !== announced) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "SHORT_READ", detail: `${size} of ${announced} bytes` };
    }
    if (expected && Math.abs(size - expected) > Math.max(64 * 1024, expected * 0.05)) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "SIZE_MISMATCH", detail: `${size} vs ${expected}` };
    }
    if (size > maxBytes) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "TOO_LARGE", detail: `${size} bytes` };
    }
    return finish(dir, file);
  } catch (err) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "FETCH_FAILED", detail: String(err).slice(0, 120) };
  }
}

export async function downloadToTemp(
  url: string,
  selector: string,
  timeoutMs = 300_000,
  signal?: AbortSignal,
): Promise<{ ok: true; file: string; size: number; dir: string } | { ok: false; code: string; detail: string }> {
  const blocked = unavailablePlatform(url);
  if (blocked) return { ok: false, code: "PLATFORM_UNAVAILABLE", detail: blocked };
  if (signal?.aborted) return { ok: false, code: "ABORTED", detail: "client went away" };
  if (selector.startsWith("vimeo-") && vimeoIds(url)) return downloadVimeo(url, selector, timeoutMs, signal);
  const bin = ytdlpPath();
  if (!bin) return { ok: false, code: "EXTRACTOR_MISSING", detail: "" };
  const dir = path.join(os.tmpdir(), `vidluno-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  mkdirSync(dir, { recursive: true });
  const ffmpeg = ffmpegPath();
  const args = [
    "-f",
    selector,
    ...BASE_ARGS,
    "--no-mtime",
    "-o",
    path.join(dir, "media.%(ext)s"),
  ];
  if (ffmpeg) args.push("--ffmpeg-location", ffmpeg, "--merge-output-format", "mp4");
  args.push("--", url);

  const res = await runYtdlp(args, timeoutMs, signal);
  if (res.aborted) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, code: "ABORTED", detail: "client went away" };
  }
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
  return finish(dir, file);
}

/** Streams a Vimeo progressive rendition (or its HLS playlist through yt-dlp) to a temp file. */
async function downloadVimeo(
  url: string,
  selector: string,
  timeoutMs: number,
  signal?: AbortSignal,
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
    const res = await runYtdlp(args, timeoutMs, signal);
    if (res.aborted) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "ABORTED", detail: "client went away" };
    }
    if (res.timedOut || res.code !== 0) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: res.timedOut ? "TIMEOUT" : classify(res.stderr), detail: firstLine(res.stderr) };
    }
    const file = ["media.mp4", "media.webm", "media.mkv"].map((n) => path.join(dir, n)).find((p) => existsSync(p));
    if (!file) {
      rmSync(dir, { recursive: true, force: true });
      return { ok: false, code: "SERVER_ERROR", detail: "no output file" };
    }
    return finish(dir, file);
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
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs),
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
  // The progressive rendition is a plain CDN download, so it needs the same
  // check as everything else: a truncated or replaced body is not a video.
  return finish(dir, file);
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
