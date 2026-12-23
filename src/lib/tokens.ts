import crypto from "node:crypto";

const secret = () =>
  process.env.DOWNLOAD_TOKEN_SECRET || process.env.NEXTAUTH_SECRET || "vidluno-dev-secret-change-me";

export type DownloadPayload = {
  u: string; // source url
  s: string; // yt-dlp format selector
  f: string; // suggested file name
  e: number; // expiry (unix seconds)
};

const b64u = (buf: Buffer) => buf.toString("base64url");

export function signDownloadToken(payload: DownloadPayload): string {
  const body = b64u(Buffer.from(JSON.stringify(payload)));
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyDownloadToken(token: string): DownloadPayload | null {
  const [body, sig] = (token || "").split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as DownloadPayload;
    if (!payload?.u || !payload?.s || !payload?.e) return null;
    if (payload.e * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function safeFileName(title: string, quality: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[^\w\s.-]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 70) || "vidluno-video";
  return `${base}-${quality}.mp4`;
}

export const ALLOWED_SELECTOR = /^[a-z0-9*+\[\]<=>^._/-]{1,400}$/i;
