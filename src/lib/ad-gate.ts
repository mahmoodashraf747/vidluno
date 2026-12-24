/** The download click opens one ad tab, at most three times per visitor per day.
 *
 *  It has to run inside the click handler itself, synchronously and before any
 *  await or fetch, or the browser treats the window as unrequested and blocks
 *  it. Nothing here may throw: a blocked popup, a browser with storage turned
 *  off, or a missing window leaves the download untouched.
 *
 *  The cap is a safety rail for the ad account as much as for the visitor: an
 *  ad network that sees dozens of opens from one person in one session will
 *  close the account.
 */
const AD_URL =
  "https://motionless-bus.com/bY3.VQ0oP/3-pAvibjm/VrJaZUDS0/3zNDzCcFxvNajxg_5DLFTTcz3LNDzhEv2OOJTqMP";
const AD_DAY_KEY = "vidluno_ad_day";
const AD_COUNT_KEY = "vidluno_ad_count";
const MAX_PER_DAY = 3;

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function openDownloadAd(): void {
  if (typeof window === "undefined") return;
  try {
    const day = today();
    if (window.localStorage.getItem(AD_DAY_KEY) !== day) {
      window.localStorage.setItem(AD_DAY_KEY, day);
      window.localStorage.setItem(AD_COUNT_KEY, "0");
    }
    const used = Number(window.localStorage.getItem(AD_COUNT_KEY) || "0");
    if (!Number.isFinite(used) || used >= MAX_PER_DAY) return; // capped: the download still goes ahead
    const w = window.open(AD_URL, "_blank");
    if (!w) return; // popup blocked: the download still goes ahead
    try {
      w.blur();
      window.focus();
    } catch {
      /* focusing is a nicety, never a requirement */
    }
    window.localStorage.setItem(AD_COUNT_KEY, String(used + 1));
  } catch {
    /* never let the ad break a download */
  }
}
