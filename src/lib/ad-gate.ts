/** The download click opens one ad tab per calendar day.
 *
 *  It has to run inside the click handler itself, synchronously and before any
 *  await or fetch, or the browser treats the window as unrequested and blocks
 *  it. Nothing here may throw: a blocked popup, a browser with storage turned
 *  off, or a missing window leaves the download untouched.
 */
const AD_URL =
  "https://motionless-bus.com/bY3.VQ0oP/3-pAvibjm/VrJaZUDS0/3zNDzCcFxvNajxg_5DLFTTcz3LNDzhEv2OOJTqMP";
const AD_KEY = "vidluno_ad_date";

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function openDownloadAd(): void {
  if (typeof window === "undefined") return;
  try {
    const day = today();
    if (window.localStorage.getItem(AD_KEY) === day) return;
    const w = window.open(AD_URL, "_blank");
    if (!w) return; // popup blocked: the download still goes ahead
    try {
      w.blur();
      window.focus();
    } catch {
      /* focusing is a nicety, never a requirement */
    }
    window.localStorage.setItem(AD_KEY, day);
  } catch {
    /* never let the ad break a download */
  }
}
