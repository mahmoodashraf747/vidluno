"use client";

import { useEffect, useRef, useState } from "react";
import { DownloadIcon, LinkIcon } from "./Icons";
import type { Dict, Locale } from "@/lib/i18n";
import { openDownloadAd } from "@/lib/ad-gate";
import { AdcashBanner } from "./AdcashBanner";

type Format = { id: string; label: string; quality: string; ext: string; sizeBytes: number | null; url: string };
type ResolveOk = {
  ok: true;
  platform: { id: string; name: string };
  media: { title: string; author: string | null; durationSec: number | null; thumbnail: string | null; webpageUrl: string };
  formats: Format[];
  notices: string[];
};
type ResolveErr = {
  ok: false;
  code: string;
  retryAfter?: number;
  /** Present when the platform is switched off: the same note the cards show. */
  note?: { en: string; ar: string };
  platform?: { id: string; name: string };
};

const fmtSize = (bytes: number | null) => {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
};

const fmtDuration = (sec: number | null) => {
  if (!sec) return "";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};

/** The platform is the one thing we know the instant the link is pasted, so
 *  the waiting card can name it instead of showing a bare skeleton. */
function platformOf(link: string): string | null {
  const l = link.toLowerCase();
  if (l.includes("tiktok")) return "TikTok";
  if (l.includes("facebook") || l.includes("fb.watch")) return "Facebook";
  if (l.includes("instagram")) return "Instagram";
  if (l.includes("youtube") || l.includes("youtu.be")) return "YouTube";
  if (l.includes("x.com") || l.includes("twitter")) return "X";
  if (l.includes("pinterest")) return "Pinterest";
  if (l.includes("vimeo")) return "Vimeo";
  if (l.includes("dailymotion")) return "Dailymotion";
  if (l.includes("reddit")) return "Reddit";
  return null;
}

export function Downloader({ dict, locale }: { dict: Dict; locale: Locale }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ResolveOk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resetTimer = useRef<number | null>(null);

  // Coming back to the tab means the browser has taken the download, so the
  // button goes back to its normal state instead of staying on preparing.
  useEffect(() => {
    const clear = () => setDownloading(null);
    window.addEventListener("focus", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("focus", clear);
      document.removeEventListener("visibilitychange", clear);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  // Something has to move on screen while the extractor works, so the visitor
  // sees the link being read instead of a blank card.
  useEffect(() => {
    if (!busy) {
      setElapsed(0);
      return;
    }
    const id = window.setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [busy]);

  const message = (code: string) =>
    (dict.result.errors as Record<string, string>)[code] || dict.result.errors.SERVER_ERROR;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    // Synchronous, before any await: the resolve is the first half of a
    // download, so it opens the same capped ad tab the file button does.
    openDownloadAd();
    setBusy(true);
    setError(null);
    setResult(null);
    setDownloading(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || ""}/api/v1/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = (await res.json()) as ResolveOk | ResolveErr;
      if (data.ok) {
        setResult(data);
      } else {
        // An unavailable platform gets its own note, not a generic failure.
        setError(data.note?.[locale] || message(data.code));
      }
    } catch {
      setError(message("NETWORK"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="downloader" id="download">
      <form onSubmit={submit} className="urlbar">
        <span className="lead" aria-hidden="true">
          <LinkIcon size={20} />
        </span>
        <label htmlFor="video-url" className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          Video URL
        </label>
        <input
          id="video-url"
          ref={inputRef}
          type="url"
          inputMode="url"
          dir="ltr"
          autoComplete="off"
          spellCheck={false}
          placeholder={dict.hero.placeholder}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-describedby="url-hint"
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !url.trim()}>
          {busy ? (
            <>
              <span className="spinner" aria-hidden="true" />
              {dict.hero.buttonBusy}
            </>
          ) : (
            <>
              <DownloadIcon size={18} />
              {dict.hero.button}
            </>
          )}
        </button>
      </form>
      <p className="hint-row" id="url-hint">
        {dict.hero.hint}
      </p>

      <div className="result" aria-live="polite">
        {error && (
          <div className="alert alert-error" role="alert">
            <span aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        )}

        {busy && !result && (
          <div className="glass result-card" role="status" aria-live="polite">
            <div className="result-media">
              <div className="skeleton result-thumb" />
              <div style={{ flex: 1, display: "grid", gap: 10 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {platformOf(url) ? `${platformOf(url)} — ` : ""}
                  {dict.result.preparing}
                </div>
                <div style={{ fontSize: 13.5, color: "var(--muted)" }}>
                  {elapsed}s · {dict.result.preparingNote}
                </div>
                <div className="skeleton" style={{ height: 14, width: "60%" }} />
              </div>
            </div>
            <div className="skeleton" style={{ height: 48 }} />
          </div>
        )}

        {result && (
          <div className="glass result-card">
            <div className="result-media">
              {result.media.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="result-thumb" src={result.media.thumbnail} alt="" loading="lazy" />
              ) : (
                <div className="result-thumb" />
              )}
              <div className="result-meta">
                <h3>{result.media.title}</h3>
                <div className="sub">
                  <span>{result.platform.name}</span>
                  {result.media.author && (
                    <>
                      <span className="sep" />
                      <span>
                        {dict.result.by} {result.media.author}
                      </span>
                    </>
                  )}
                  {result.media.durationSec ? (
                    <>
                      <span className="sep" />
                      <span>{fmtDuration(result.media.durationSec)}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            <AdcashBanner zoneId="12596278" width={300} height={100} />

            <div className="formats">
              {result.formats.map((f) => (
                <div className="format-row" key={f.id}>
                  <span className="tag">{f.ext}</span>
                  <span className="label">{f.label}</span>
                  <span className="size">{fmtSize(f.sizeBytes)}</span>
                  <a
                    className="btn btn-primary btn-sm"
                    href={`${process.env.NEXT_PUBLIC_API_BASE || ""}${f.url}`}
                    download
                    onClick={() => {
                      // Synchronous, before any state work: the browser only
                      // allows the window while the click is still the gesture.
                      openDownloadAd();
                      setDownloading(f.id);
                      // The download is a browser navigation, so this page never
                      // hears that it finished. Keep the label only for as long
                      // as the server is actually preparing the file, then give
                      // the button back instead of spinning for a minute and a half.
                      if (resetTimer.current) window.clearTimeout(resetTimer.current);
                      resetTimer.current = window.setTimeout(() => setDownloading(null), 20_000);
                    }}
                  >
                    {downloading === f.id ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        {dict.result.preparing}
                      </>
                    ) : (
                      <>
                        <DownloadIcon size={16} />
                        {dict.result.download}
                      </>
                    )}
                  </a>
                </div>
              ))}
            </div>
            {result.notices?.includes("NO_MERGE") && (
              <div className="alert alert-info">
                <span aria-hidden="true">i</span>
                <span>{locale === "ar" ? "الجودة الأعلى قد تتطلب دمج الصوت مع الصورة، وهي غير متاحة على هذه النسخة." : "The highest quality needs audio and video merged, which is not enabled on this deployment."}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
