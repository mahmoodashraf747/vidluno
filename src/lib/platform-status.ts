/**
 * The one place that says what each platform can actually do today.
 * The homepage cards, the platforms page and the API health endpoint all read
 * this, so a platform can never be advertised as working in one place and
 * broken in another. States follow the vocabulary the owner chose:
 * working, limited, unavailable, testing.
 */
export type PlatformState = "working" | "limited" | "unavailable" | "testing";

export type PlatformNote = { en: string; ar: string };

export const PLATFORM_STATUS: Record<string, { state: PlatformState; note: PlatformNote }> = {
  tiktok: {
    state: "working",
    note: { en: "Public videos, every quality the post publishes", ar: "فيديوهات عامة، بكل الجودات اللي البوست بينشرها" },
  },
  instagram: {
    state: "unavailable",
    note: {
      en: "Temporarily unavailable: Instagram is refusing this server's requests, so public reels fail here even though the same links work elsewhere",
      ar: "غير متاحة مؤقتًا: إنستجرام بترفض طلبات السيرفر، فالريلز العامة بتفشل هنا مع إن نفس الروابط شغالة من شبكات تانية",
    },
  },
  facebook: {
    state: "working",
    note: { en: "Public videos, SD and HD", ar: "فيديوهات عامة، SD وHD" },
  },
  youtube: {
    state: "unavailable",
    note: {
      en: "Temporarily unavailable: YouTube is asking this server to prove it is not a bot, so public videos fail here",
      ar: "غير متاحة مؤقتًا: يوتيوب بيطلب من السيرفر إثبات إنه مش بوت، فالفيديوهات العامة بتفشل هنا",
    },
  },
  x: {
    state: "testing",
    note: {
      en: "Being verified with public video posts before we call it working",
      ar: "تحت التحقق بروابط فيديو عامة قبل ما نقول إنها شغالة",
    },
  },
  pinterest: {
    state: "working",
    note: { en: "Video pins", ar: "بينز فيها فيديو" },
  },
  vimeo: {
    state: "limited",
    note: {
      en: "Public videos without DRM or a password. Protected videos are refused.",
      ar: "الفيديوهات العامة اللي من غير DRM أو كلمة سر. المحمي بيترفض.",
    },
  },
  dailymotion: {
    state: "unavailable",
    note: {
      en: "Temporarily unavailable: Dailymotion does not allow automated access without its written approval, so we do not fetch from it",
      ar: "غير متاحة مؤقتًا: ديلي موشن مش بتسمح بالوصول الآلي من غير موافقة مكتوبة، فإحنا مش بنجيب منها",
    },
  },
  reddit: {
    state: "unavailable",
    note: {
      en: "Reddit requires an account for its video API, and VIDLUNO uses none",
      ar: "ريديت بتطلب حساب عشان فيديوهاتها، وVIDLUNO مش بيستخدم حسابات",
    },
  },
};

/** The rule the API enforces. Only "unavailable" is refused; a platform that
 *  is limited, testing or working is still allowed to reach its extractor. */
export function platformAvailable(id: string): boolean {
  return platformStatus(id).state !== "unavailable";
}

/** The body /api/v1/resolve and /api/v1/download return when a platform is
 *  refused, built from the same status record the pages render. */
export function platformRefusal(id: string, name: string) {
  const { state, note } = platformStatus(id);
  return { code: "PLATFORM_UNAVAILABLE" as const, state, platform: { id, name }, note };
}

export function platformStatus(id: string) {
  return PLATFORM_STATUS[id] ?? { state: "testing" as PlatformState, note: { en: "", ar: "" } };
}

/** Platforms VIDLUNO still offers. Only "unavailable" is out. */
export function offeredPlatformCount(): number {
  return Object.values(PLATFORM_STATUS).filter((p) => p.state !== "unavailable").length;
}
