import { spawn } from "node:child_process";
import { ffmpegPath, mediaProblemHead, ytdlpPath } from "@/lib/ytdlp";

/**
 * Starts the file moving before it has finished downloading.
 *
 * The extractor writes the media to stdout, so the browser gets the first
 * bytes as soon as they exist instead of waiting for the whole file. The
 * first 2 KB are held back long enough to check that this really is a video
 * (a container header we can play), so an error page or a stub is still
 * refused before anything reaches the user. What it cannot promise any more
 * is that the *whole* file is intact: a transfer that breaks halfway will
 * look like a finished download to the browser.
 *
 * If the extractor fails before it produces any media, the caller falls back
 * to the full download-and-check path, so nothing that works today stops
 * working.
 */
const HEAD_BYTES = 2048;

export type StreamStart =
  | { ok: true; stream: ReadableStream<Uint8Array>; kill: () => void }
  | { ok: false; code: string; detail: string };

export function startStream(url: string, selector: string, signal?: AbortSignal, maxBytes = Infinity): Promise<StreamStart> {
  const bin = ytdlpPath();
  if (!bin) return Promise.resolve({ ok: false, code: "EXTRACTOR_MISSING", detail: "" });

  const args = ["-f", selector, "--no-playlist", "--no-warnings", "--no-cache-dir",
    "--socket-timeout", "20", "--retries", "2", "--no-part", "-o", "-"];
  const ffmpeg = ffmpegPath();
  if (ffmpeg) args.push("--ffmpeg-location", ffmpeg);
  args.push("--", url);

  const child = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (d) => {
    if (stderr.length < 8000) stderr += d.toString();
  });

  const kill = () => {
    try {
      child.kill("SIGKILL");
    } catch {}
  };
  if (signal) {
    if (signal.aborted) kill();
    else signal.addEventListener("abort", kill, { once: true });
  }

  return new Promise<StreamStart>((resolve) => {
    const head: Buffer[] = [];
    let headLen = 0;
    let settled = false;
    let ended = false;

    const finishWithError = (code: string, detail: string) => {
      if (settled) return;
      settled = true;
      kill();
      resolve({ ok: false, code, detail });
    };

    const onData = (chunk: Buffer) => {
      if (settled) return;
      head.push(chunk);
      headLen += chunk.length;
      if (headLen < HEAD_BYTES) return;
      settled = true;
      child.stdout.off("data", onData);
      const buffered = Buffer.concat(head);
      const problem = mediaProblemHead(buffered, buffered.length);
      if (problem) {
        kill();
        resolve({ ok: false, code: "INVALID_MEDIA", detail: problem });
        return;
      }
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(buffered));
          let sent = buffered.length;
          child.stdout.on("data", (c: Buffer) => {
            sent += c.length;
            if (sent > maxBytes) {
              kill();
              try {
                controller.error(new Error("TOO_LARGE"));
              } catch {}
              return;
            }
            try {
              controller.enqueue(new Uint8Array(c));
            } catch {
              kill();
            }
          });
          child.on("close", () => {
            ended = true;
            try {
              controller.close();
            } catch {}
          });
          child.on("error", () => {
            try {
              controller.error(new Error("extractor failed"));
            } catch {}
          });
        },
        cancel() {
          kill();
        },
      });
      resolve({ ok: true, stream, kill });
    };

    child.stdout.on("data", onData);
    child.on("close", (code) => {
      if (settled) return;
      if (!ended && headLen === 0) {
        finishWithError(code === 0 ? "SERVER_ERROR" : "EXTRACTOR_FAILED", stderr.trim().split("\n").pop() || "");
      } else if (!settled) {
        // The file ended before we had 2 KB: too small to be a video.
        finishWithError("INVALID_MEDIA", `only ${headLen} bytes`);
      }
    });
    child.on("error", () => finishWithError("SERVER_ERROR", "extractor could not start"));
  });
}
