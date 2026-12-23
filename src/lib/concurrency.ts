/**
 * A download holds an extractor process and a temp file for its whole life,
 * so a handful of simultaneous requests can exhaust a small instance and slow
 * everyone down. This caps how many run at once; the rest wait briefly and are
 * told to try again instead of piling up.
 */
const LIMIT = Math.max(1, Number(process.env.MAX_CONCURRENT_DOWNLOADS || 3));

let active = 0;
const waiters: Array<() => void> = [];

export async function acquireSlot(waitMs = 20_000): Promise<boolean> {
  if (active < LIMIT) {
    active += 1;
    return true;
  }
  const got = await new Promise<boolean>((resolve) => {
    const timer = setTimeout(() => resolve(false), waitMs);
    waiters.push(() => {
      clearTimeout(timer);
      resolve(true);
    });
  });
  if (got) active += 1;
  return got;
}

export function releaseSlot(): void {
  const next = waiters.shift();
  if (next) next();
  else active = Math.max(0, active - 1);
}

export function activeSlots(): number {
  return active;
}
