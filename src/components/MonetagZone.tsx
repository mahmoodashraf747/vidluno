"use client";

import Script from "next/script";

/** One Monetag In-Page Push zone, loaded after the page is interactive so it
 *  never blocks the first paint. Each page mounts exactly one zone. */
export function MonetagZone({ zone }: { zone: string }) {
  const attrs = { "data-zone": zone } as Record<string, string>;
  return (
    <Script
      id={`monetag-${zone}`}
      src="https://nap5k.com/tag.min.js"
      strategy="afterInteractive"
      {...attrs}
    />
  );
}
