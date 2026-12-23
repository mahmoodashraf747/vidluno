import type { IconKey } from "./icon-paths";

export type PlatformStatus = "live" | "testing";

export type Platform = {
  id: string;
  name: string;
  hosts: RegExp;
  /** Path fragments that identify a single video URL, when the host is shared with other content. */
  requires?: RegExp;
  color: string;
  icon: IconKey;
  status: PlatformStatus;
};

export const PLATFORMS: Platform[] = [
  {
    id: "tiktok",
    name: "TikTok",
    hosts: /(^|\.)(tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)$/i,
    color: "#25F4EE",
    icon: "tiktok",
    status: "live",
  },
  {
    id: "instagram",
    name: "Instagram",
    hosts: /(^|\.)(instagram\.com|instagr\.am|ddinstagram\.com)$/i,
    requires: /\/(reel|reels|p|tv)\//i,
    color: "#E1306C",
    icon: "instagram",
    status: "live",
  },
  {
    id: "facebook",
    name: "Facebook",
    hosts: /(^|\.)(facebook\.com|fb\.watch|fb\.com|m\.facebook\.com)$/i,
    color: "#1877F2",
    icon: "facebook",
    status: "testing",
  },
  {
    id: "youtube",
    name: "YouTube",
    hosts: /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|m\.youtube\.com)$/i,
    color: "#FF0033",
    icon: "youtube",
    status: "live",
  },
  {
    id: "x",
    name: "X",
    hosts: /(^|\.)(x\.com|twitter\.com|t\.co)$/i,
    requires: /\/status(es)?\/\d+/i,
    color: "#E7E9EA",
    icon: "x",
    status: "live",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    hosts: /(^|\.)(pinterest\.[a-z.]+|pin\.it)$/i,
    requires: /\/pin\//i,
    color: "#E60023",
    icon: "pinterest",
    status: "live",
  },
  {
    id: "vimeo",
    name: "Vimeo",
    hosts: /(^|\.)(vimeo\.com|player\.vimeo\.com)$/i,
    color: "#1AB7EA",
    icon: "vimeo",
    status: "testing",
  },
  {
    id: "dailymotion",
    name: "Dailymotion",
    hosts: /(^|\.)(dailymotion\.com|dai\.ly)$/i,
    color: "#00AAFF",
    icon: "dailymotion",
    status: "testing",
  },
  {
    id: "reddit",
    name: "Reddit",
    hosts: /(^|\.)(reddit\.com|redd\.it|v\.redd\.it)$/i,
    color: "#FF4500",
    icon: "reddit",
    status: "testing",
  },
];

export function platformById(id: string): Platform | undefined {
  return PLATFORMS.find((p) => p.id === id);
}

/** Returns the platform for a URL, or undefined when the URL is not one we handle. */
export function detectPlatform(rawUrl: string): Platform | undefined {
  let u: URL;
  try {
    u = new URL(rawUrl);
  } catch {
    return undefined;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return undefined;
  const host = u.hostname.replace(/^www\./, "");
  return PLATFORMS.find(
    (p) => p.hosts.test(host) && (!p.requires || p.requires.test(u.pathname + u.search)),
  );
}
