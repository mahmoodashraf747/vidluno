/**
 * Vimeo extraction without a session.
 *
 * yt-dlp's Vimeo extractor now needs a logged-in account ("The web client only
 * works when logged-in"), so we read the public player page ourselves. For a
 * video whose owner allows embedding, the player page carries
 * `window.playerConfig`, which lists the progressive MP4 renditions and, when
 * the video only has adaptive streams, an HLS playlist URL.
 *
 * Videos the player refuses (401/403: unlisted, VOD, members-only) and videos
 * the player marks as DRM are reported as errors. Nothing here uses a cookie,
 * an account, or a DRM license.
 */

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export type VimeoProgressive = {
  quality: string;
  height: number;
  width: number;
  url: string;
  mime: string;
};

export type VimeoInfo = {
  id: string;
  title: string;
  durationSec: number | null;
  thumbnail: string | null;
  progressive: VimeoProgressive[];
  hlsUrl: string | null;
  drm: boolean;
};

export type VimeoResult = { ok: true; info: VimeoInfo } | { ok: false; code: string; detail: string };

/** Returns the numeric id and the unlisted-video hash of a Vimeo URL, or null. */
export function vimeoIds(rawUrl: string): { id: string; hash: string | null } | null {
  let u: URL;
  try {
    u = new URL(rawUrl);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "");
  if (!/(^|\.)vimeo\.com$/i.test(host)) return null;
  const m = u.pathname.match(/\/(?:video\/)?(\d{5,})/);
  if (!m) return null;
  const segments = u.pathname.split("/").filter(Boolean);
  const candidate = u.searchParams.get("h") || (segments.length > 1 && /^[0-9a-z]{6,}$/i.test(segments[1]) ? segments[1] : "");
  return { id: m[1], hash: candidate && !/^\d+$/.test(candidate) ? candidate : null };
}

export async function fetchVimeoInfo(rawUrl: string, timeoutMs = 20_000): Promise<VimeoResult> {
  const ids = vimeoIds(rawUrl);
  if (!ids) return { ok: false, code: "UNSUPPORTED_PLATFORM", detail: "not a Vimeo video URL" };

  const embedUrl = `https://player.vimeo.com/video/${ids.id}${ids.hash ? `?h=${encodeURIComponent(ids.hash)}` : ""}`;
  let res: Response;
  try {
    res = await fetch(embedUrl, {
      headers: { "user-agent": UA, referer: "https://vimeo.com/" },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return { ok: false, code: "TIMEOUT", detail: "vimeo player did not answer" };
  }
  if (res.status === 401 || res.status === 403) {
    return { ok: false, code: "PRIVATE_OR_LOGIN", detail: `vimeo player returned ${res.status}` };
  }
  if (!res.ok) return { ok: false, code: "UNAVAILABLE", detail: `vimeo player returned ${res.status}` };

  const html = await res.text();
  const match = html.match(/window\.playerConfig\s*=\s*(\{[\s\S]*?\});?\s*<\/script>/);
  if (!match) return { ok: false, code: "SERVER_ERROR", detail: "vimeo player config not found" };

  let cfg: any;
  try {
    cfg = JSON.parse(match[1]);
  } catch {
    return { ok: false, code: "SERVER_ERROR", detail: "vimeo player config unreadable" };
  }

  const request = cfg?.request ?? {};
  const files = request.files ?? {};
  const video = cfg?.video ?? {};

  const progressive: VimeoProgressive[] = (Array.isArray(files.progressive) ? files.progressive : [])
    .filter((p: any) => p && typeof p.url === "string" && Number(p.height) > 0)
    .map((p: any) => ({
      quality: String(p.quality ?? `${p.height}p`),
      height: Number(p.height),
      width: Number(p.width) || 0,
      url: String(p.url),
      mime: String(p.mime ?? "video/mp4"),
    }))
    .sort((a: VimeoProgressive, b: VimeoProgressive) => b.height - a.height);

  const hlsUrl = typeof files?.hls?.url === "string" ? files.hls.url : null;
  const drm = Boolean(request.drm && (request.drm.asset || request.drm.cdms));

  return {
    ok: true,
    info: {
      id: ids.id,
      title: String(video.title || `Vimeo ${ids.id}`).slice(0, 300),
      durationSec: typeof video.duration === "number" ? Math.round(video.duration) : null,
      thumbnail: typeof video.thumbnail_url === "string" ? video.thumbnail_url : null,
      progressive,
      hlsUrl,
      drm,
    },
  };
}
