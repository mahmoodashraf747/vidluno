import { extractInfo } from "@/lib/ytdlp";

/**
 * Resolving the same link twice in a row is common (a page reload, a second
 * look at the qualities), and every resolve costs a full extractor run.
 * Only successful results are kept, for ten minutes, and only the metadata:
 * no media bytes are stored here and nothing is shared between two different
 * links. A failed resolve is never cached, so a platform that refused once is
 * asked again next time.
 */
const TTL_MS = 10 * 60_000;
const MAX_ENTRIES = 100;

type Value = Awaited<ReturnType<typeof extractInfo>>;
const store = new Map<string, { at: number; value: Value }>();

export async function extractInfoCached(url: string): Promise<Value> {
  const hit = store.get(url);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = await extractInfo(url);
  if (value.ok) {
    store.delete(url);
    store.set(url, { at: Date.now(), value });
    while (store.size > MAX_ENTRIES) {
      const oldest = store.keys().next().value;
      if (oldest === undefined) break;
      store.delete(oldest);
    }
  }
  return value;
}

export function cacheSize(): number {
  return store.size;
}
