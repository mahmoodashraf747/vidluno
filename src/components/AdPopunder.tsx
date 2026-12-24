"use client";

import { useEffect } from "react";
import { openDownloadAd } from "@/lib/ad-gate";

/** One popunder per visitor per day, from the first click anywhere on the page.
 *  The gate inside openDownloadAd does the capping, so a click that already
 *  opened an ad today does nothing, and the download button's own call is
 *  simply a second chance on the same gate. */
export function AdPopunder() {
  useEffect(() => {
    const onFirstClick = () => openDownloadAd();
    window.addEventListener("click", onFirstClick, { capture: true, once: true });
    return () => window.removeEventListener("click", onFirstClick, { capture: true });
  }, []);
  return null;
}
