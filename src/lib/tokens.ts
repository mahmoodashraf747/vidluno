import crypto from "node:crypto";

/**
 * No fallback. A download token signed with a public default would let anyone
 * mint a link to any URL this server can reach, so a missing secret is a hard
 * error at the moment a token is used instead of a silent weak signature.
 */
const PLACEHOLDERS = new Set(["change-me", "vidkano-dev-secret-change-me"]);

export function tokenSecretConfigured(): boolean {
  const value = process.env.DOWNLOAD_TOKEN_SECRET;
  return Boolean(value && !PLACEHOLDERS.has(value) && value.length >= 16);
}

const secret = () => {
  const value = process.env.DOWNLOAD_TOKEN_SECRET;
  if (!value || PLACEHOLDERS.has(value) || value.length < 16) {
    throw new Error("DOWNLOAD_TOKEN_SECRET is missing or too short; refusing to sign download tokens");
  }
  return value;
};

export type DownloadPayload = {
  u: string; // source url
  s: string; // yt-dlp format selector
  f: string; // suggested file name
  e: number; // expiry (unix seconds)
  d?: string; // the platform's own file URL, when the quality is a single file
  h?: Record<string, string>; // headers that URL needs
  z?: number; // size the extractor reported, for a sanity check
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
    .slice(0, 70) || "vidkano-video";
  return `${base}-${quality}.mp4`;
}

export const ALLOWED_SELECTOR = /^[a-z0-9*+\[\]<=>^._/-]{1,400}$/i;
