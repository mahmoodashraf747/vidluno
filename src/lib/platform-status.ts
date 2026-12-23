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
    state: "working",
    note: { en: "Public reels and video posts", ar: "ريلز وبوستات فيديو عامة" },
  },
  facebook: {
    state: "working",
    note: { en: "Public videos, SD and HD", ar: "فيديوهات عامة، SD وHD" },
  },
  youtube: {
    state: "working",
    note: { en: "Public videos", ar: "فيديوهات عامة" },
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
    state: "limited",
    note: {
      en: "Works, but Dailymotion sometimes answers with only the lower qualities",
      ar: "شغّالة، بس ديلي موشن أحيانًا بترجّع الجودات الأقل بس",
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

export function platformStatus(id: string) {
  return PLATFORM_STATUS[id] ?? { state: "testing" as PlatformState, note: { en: "", ar: "" } };
}

/** Platforms VIDLUNO still offers. Only "unavailable" is out. */
export function offeredPlatformCount(): number {
  return Object.values(PLATFORM_STATUS).filter((p) => p.state !== "unavailable").length;
}
