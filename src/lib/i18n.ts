export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

const en = {
  meta: {
    home: {
      title: "Vidkano — Download Videos Easily and Quickly",
      description:
        "Paste a link from TikTok, Facebook, X, Instagram or Pinterest and download the public video in original quality. No account, no app.",
    },
    platforms: {
      title: "Platform status — Vidkano",
      description: "The platforms Vidkano knows, what works on each one today, and the rules we follow.",
    },
    about: { title: "About Vidkano", description: "Who builds Vidkano and the principles it runs on." },
    contact: { title: "Contact Vidkano", description: "Report a broken link, ask a question, or send feedback." },
    faq: { title: "FAQ — Vidkano", description: "Answers about supported platforms, quality, privacy and copyright." },
    privacy: { title: "Privacy Policy — Vidkano", description: "What Vidkano does and does not collect." },
    terms: { title: "Terms of Service — Vidkano", description: "The rules for using Vidkano." },
  },
  nav: {
    home: "Home",
    platforms: "Platforms",
    how: "How it works",
    faq: "FAQ",
    about: "About",
    contact: "Contact",
    cta: "Download",
  },
  hero: {
    eyebrow: "Every platform · One input",
    titleLead: "Download Videos",
    titleAccent: "Easily and Quickly",
    sub: "Paste a link from TikTok, Facebook, X, Instagram or Pinterest. Vidkano finds the public video and hands you the file — no account, no app, no clutter.",
    placeholder: "Paste a video link…",
    button: "Download",
    buttonBusy: "Reading the link…",
    hint: "Public videos only. No logins, no private posts, no DRM.",
  },
  result: {
    by: "by",
    duration: "Duration",
    formats: "Available quality",
    download: "Download",
    preparing: "Preparing the file…",
    preparingNote: "reading the link and the available qualities",
    startOver: "Another link",
    qualityBest: "Best",
    errors: {
      INVALID_URL: "That does not look like a link. Paste the full video URL.",
      UNSUPPORTED_PLATFORM: "That site is not supported. Supported: TikTok, Facebook, X, Instagram and Pinterest.",
      PLATFORM_UNAVAILABLE: "That platform is not supported on Vidkano right now. Supported: TikTok, Facebook, X, Instagram and Pinterest.",
      PRIVATE_OR_LOGIN: "This video needs a logged-in session. Vidkano only reads public videos.",
      GEO_BLOCKED: "The platform blocks this video in our region.",
      PROTECTED: "This video is DRM protected, so it cannot be downloaded.",
      UNAVAILABLE: "The video was removed or is not public.",
      NO_FORMATS: "No downloadable video stream was published for this link.",
      INVALID_MEDIA: "The platform returned a file that is not a playable video, so nothing was sent. Try another quality or another link.",
      BUSY: "A few downloads are running at the same time. Give it a few seconds and press download again.",
      TIMEOUT: "The platform took too long to answer. Try again in a moment.",
      EXTRACTOR_MISSING: "The download engine is not installed on this deployment.",
      RATE_LIMITED: "Too many requests. Give it a minute.",
      TOO_LARGE: "That file is larger than the limit for this deployment.",
      SERVER_ERROR: "Something broke on our side. Try again.",
      NETWORK: "Could not reach Vidkano. Check your connection and try again.",
    },
  },
  platforms: {
    eyebrow: "Platforms",
    title: "Every platform, one input",
    sub: "Every card below is a platform Vidkano knows. The badge shows the state of its integration on this deployment.",
    live: "Working",
    testing: "Testing",
    cta: "See what works on each",
  },
  features: {
    eyebrow: "Why Vidkano",
    title: "Built to be quick, and to stay out of your way",
    sub: "No accounts, no fake buttons, and an ad when you download, capped at three a day. Paste a link and get the file.",
    items: [
      {
        title: "One box for every platform",
        body: "TikTok, Facebook, X, Instagram and Pinterest work today. Every link goes through the same field.",
      },
      {
        title: "No account, ever",
        body: "No sign-up, no login, no history page. Open the site, paste, download, close the tab.",
      },
      {
        title: "Original quality",
        body: "Pick 1080p, 720p or whatever the source publishes, and the file comes as the platform encoded it.",
      },
      {
        title: "Nothing kept on our side",
        body: "The file is prepared in full, then sent to you. We do not build a library of other people's videos.",
      },
      {
        title: "Public videos only",
        body: "If a link needs a session, a purchase or a DRM key, Vidkano refuses it instead of working around it.",
      },
      {
        title: "Ready for the apps",
        body: "The website runs on a versioned REST API, so the Android and iOS apps can use the same backend.",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "Three steps, about ten seconds",
    sub: "The whole flow lives on the homepage.",
    steps: [
      { title: "Paste the link", body: "Copy the video URL from the platform's share button and drop it in the field." },
      { title: "We read the public video", body: "Vidkano identifies the platform, checks the link and lists the qualities the source publishes." },
      { title: "Choose and download", body: "Pick a quality and the file goes straight to your device." },
    ],
  },
  faqPreview: { eyebrow: "FAQ", title: "Questions people ask first", sub: "The short answers. The full list is on the FAQ page.", more: "Read all questions" },
  faqItems: [
    {
      q: "Is Vidkano free?",
      a: "Yes. There is no account, no subscription and no paywall on the download itself.",
    },
    {
      q: "Which platforms are supported?",
      a: "TikTok, Facebook, X, Instagram and Pinterest work today. A link from any other site is refused with a clear message instead of waiting. The platforms page shows the live state of each integration.",
    },
    {
      q: "Do I need to install anything?",
      a: "No. Everything runs in the browser. The same backend is being prepared for the Android and iOS apps.",
    },
    {
      q: "What quality do I get?",
      a: "The highest public stream the platform publishes, up to the resolutions listed for that link. Vidkano never upscales or re-encodes.",
    },
    {
      q: "Can I download a private or paid video?",
      a: "No. If a link needs a logged-in session, a purchase, or a DRM key, the site returns a clear error instead of working around the protection.",
    },
    {
      q: "Is downloading videos legal?",
      a: "It depends on the video and where you live. Download only content you own, that is licensed for reuse, or that the rights holder allows you to save. Vidkano does not host any video and does not grant you rights to one.",
    },
    {
      q: "Do you keep the files?",
      a: "No. Files are prepared in full on request and sent to you, then removed from the server.",
    },
    {
      q: "Why did my link fail?",
      a: "The usual reasons are a private account, a removed post, a region block, or DRM. The error message names which one it was.",
    },
    {
      q: "Does it work on a phone?",
      a: "Yes. The site is built for phones first and works on desktop, laptop and tablet.",
    },
    {
      q: "Do you track me?",
      a: "No accounts, no advertising cookies on our pages. The browser keeps the date and a count of the ads opened, so no more than three ads open per day. We keep short-lived technical logs to stop abuse and keep the service up.",
    },
  ],
  cta: { title: "Ready when your link is", sub: "Paste it above and take the file with you.", button: "Download a video" },
  footer: {
    about: "Vidkano turns a public video link into a file. Built for speed, designed to stay out of the way.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    rights: "All rights reserved.",
    note: "Vidkano does not host videos and does not grant rights to any content.",
  },
  pages: {
    platforms: {
      title: "What works, platform by platform",
      sub: "Every card below is a platform Vidkano knows. The badge tells you the state of that integration on this deployment.",
      rulesTitle: "The rules we hold to",
      rules: [
        "Public videos only. No logins, no cookies from an account, no private posts.",
        "No DRM. Protected streams are refused, not broken.",
        "No paywalls. Paid or members-only content returns an error.",
        "Nothing is stored. Files are prepared in full and sent on request.",
      ],
      tablePlatform: "Platform",
      tableState: "State",
      tableNote: "Notes",
    },
    about: {
      title: "A downloader that does one thing well",
      intro: "Vidkano exists because the usual downloader sites are a wall of ads, fake buttons and five-step redirects. Ours is one field, one result, one file.",
      blocks: [
        {
          h: "What it does",
          p: "You paste a public video link from one of the supported platforms. Vidkano identifies the platform, reads the video's public metadata, lists the qualities the source publishes, and sends the file you choose straight to your device.",
        },
        {
          h: "What it refuses",
          p: "Private accounts, paid content, geo-blocked streams and DRM-protected video. Those are not limitations to be worked around later; they are the line the service is built on.",
        },
        {
          h: "How it is built",
          p: "A modern web front end in Arabic and English on top of a versioned REST API. The API is the product: the website is its first client, and the Android and iOS apps will be the next ones.",
        },
      ],
    },
    contact: {
      title: "Talk to us",
      sub: "A link that will not download, a platform we should add, or something that looks wrong — send it over.",
      name: "Your name",
      email: "Your email",
      message: "Message",
      send: "Open in mail app",
      note: "This opens your mail app with the message ready to send. No form data is stored on our side.",
      pending: "The contact address is not published yet. It will appear here as soon as it is set up.",
      opened: "Your mail app should be open with the message ready.",
      direct: "Or write to",
    },
    faq: { title: "Frequently asked questions", sub: "Short, direct answers about how Vidkano behaves." },
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: 23 December 2026",
      sections: [
        {
          h: "What we collect",
          p: [
            "Vidkano does not have accounts, so there is no profile, no email list and no password to protect. We keep short-lived technical logs — the request time, the platform a link belongs to, and a coarse IP-based counter used for rate limiting and abuse prevention. Those logs are kept for a short period and are not used for advertising or profiling.",
          ],
        },
        {
          h: "Links you submit",
          p: [
            "A link you paste is used for one purpose: to fetch the public video it points to. It is not published, indexed, shared or added to a public library.",
          ],
        },
        {
          h: "Files",
          p: [
            "Files are prepared in full on request and sent to you. Vidkano does not keep a copy after the transfer ends, and there is no archive of downloaded videos.",
          ],
        },
        {
          h: "Cookies",
          p: [
            "The site stores two preferences in your browser: the chosen language and the chosen theme. It also stores the date and count of the ads opened, so at most three ads open per day. Our own pages set no advertising cookies and load no third-party trackers; the ad itself opens on the advertiser's site, where their cookies apply.",
          ],
        },
        {
          h: "Third parties",
          p: [
            "When you submit a link, our server contacts the platform that hosts the video. That platform may see the request as it would see any visitor. The ad opens on the advertiser's own site, where the advertiser's cookies and terms apply, not ours.",
          ],
        },
        {
          h: "Your rights",
          p: [
            "Because we do not build user profiles, there is usually nothing to export or delete. If you believe we hold something about you, write to us and we will look.",
          ],
        },
        {
          h: "Changes",
          p: ["If this policy changes, the date at the top of this page changes with it."],
        },
      ],
    },
    terms: {
      title: "Terms of Service",
      updated: "Last updated: 23 December 2026",
      sections: [
        {
          h: "The service",
          p: [
            "Vidkano helps you save a public video from a supported platform to your own device. The service is provided as-is, free of charge, and may change or stop at any time.",
          ],
        },
        {
          h: "Acceptable use",
          p: [
            "You may use Vidkano for personal, lawful purposes. You may not use it to infringe copyright, to harass anyone, to redistribute content you do not own, to build a competing database of videos, or to overload the service with automated traffic.",
          ],
        },
        {
          h: "Copyright",
          p: [
            "You are responsible for what you download and what you do with it. Downloading a video does not give you rights to it. If you are not the rights holder, or you do not have permission, do not download it.",
          ],
        },
        {
          h: "Protected content",
          p: [
            "Vidkano does not bypass logins, paywalls, private accounts or DRM. Requests for such content fail by design.",
          ],
        },
        {
          h: "Platform terms",
          p: [
            "The platforms Vidkano reads have their own terms of use. Using a third-party tool to save their video may conflict with those terms, and that is your decision and your responsibility.",
          ],
        },
        {
          h: "Availability",
          p: [
            "Platforms change their pages and their protections often. A platform can stop working without notice, and no uptime or permanent support is promised.",
          ],
        },
        {
          h: "Liability",
          p: [
            "The service is provided without warranties. To the extent the law allows, Vidkano is not liable for any loss arising from its use, including lost data or a broken download.",
          ],
        },
        {
          h: "Changes",
          p: ["Continuing to use the site after these terms change means you accept the new version."],
        },
      ],
    },
  },
  common: { theme: "Theme", language: "Language", backHome: "Back to home", menu: "Menu", close: "Close" },
};

const ar: typeof en = {
  meta: {
    home: {
      title: "Vidkano — حمّل الفيديوهات بسهولة وسرعة",
      description:
        "الصق رابط من تيك توك أو فيسبوك أو X أو إنستجرام أو بينترست، ونزّل الفيديو العام بجودته الأصلية. بدون حساب وبدون تطبيق.",
    },
    platforms: {
      title: "حالة المنصات — Vidkano",
      description: "المنصات التي يعرفها Vidkano، وما يعمل على كل واحدة اليوم، والضوابط التي نلتزم بها.",
    },
    about: { title: "عن Vidkano", description: "من يبني Vidkano وعلى أي مبادئ يعمل." },
    contact: { title: "تواصل مع Vidkano", description: "بلّغ عن رابط لا يعمل، أو اسأل، أو ابعت ملاحظة." },
    faq: { title: "الأسئلة الشائعة — Vidkano", description: "أجوبة عن المنصات والجودة والخصوصية وحقوق النشر." },
    privacy: { title: "سياسة الخصوصية — Vidkano", description: "ما يجمعه Vidkano وما لا يجمعه." },
    terms: { title: "شروط الاستخدام — Vidkano", description: "قواعد استخدام Vidkano." },
  },
  nav: {
    home: "الرئيسية",
    platforms: "المنصات",
    how: "كيف يعمل",
    faq: "الأسئلة",
    about: "عن الموقع",
    contact: "تواصل",
    cta: "تحميل",
  },
  hero: {
    eyebrow: "كل المنصات · خانة واحدة",
    titleLead: "حمّل الفيديوهات",
    titleAccent: "بسهولة وسرعة",
    sub: "الصق رابط من تيك توك أو فيسبوك أو X أو إنستجرام أو بينترست. Vidkano يجيب الفيديو العام ويسلّمك الملف — بدون حساب، بدون تطبيق، وبدون زحمة.",
    placeholder: "الصق رابط الفيديو…",
    button: "تحميل",
    buttonBusy: "بيقرأ الرابط…",
    hint: "فيديوهات عامة فقط. بدون تسجيل دخول، بدون محتوى خاص، وبدون DRM.",
  },
  result: {
    by: "بواسطة",
    duration: "المدة",
    formats: "الجودات المتاحة",
    download: "تنزيل",
    preparing: "بيجهّز الملف…",
    preparingNote: "بيقرا الرابط والجودات المتاحة",
    startOver: "رابط تاني",
    qualityBest: "الأعلى",
    errors: {
      INVALID_URL: "ده مش رابط. الصق رابط الفيديو كامل.",
      UNSUPPORTED_PLATFORM: "الموقع ده مش مدعوم. المدعوم: تيك توك، فيسبوك، X، إنستجرام، وبينترست.",
      PLATFORM_UNAVAILABLE: "المنصة دي مش مدعومة على Vidkano دلوقتي. المنصات المدعومة: تيك توك، فيسبوك، X، إنستجرام، وبينترست.",
      PRIVATE_OR_LOGIN: "الفيديو ده محتاج تسجيل دخول. Vidkano بيقرأ الفيديوهات العامة فقط.",
      GEO_BLOCKED: "المنصة حاجبة الفيديو ده في منطقتنا.",
      PROTECTED: "الفيديو ده محمي بـ DRM، فمينفعش يتنزّل.",
      UNAVAILABLE: "الفيديو اتشال أو مش عام.",
      NO_FORMATS: "مفيش نسخة قابلة للتحميل منشورة للرابط ده.",
      INVALID_MEDIA: "المنصة رجّعت ملف مش فيديو صالح، فمفيش حاجة اتبعتت. جرّب جودة تانية أو رابط تاني.",
      BUSY: "فيه كام تحميل شغالين في نفس الوقت. استنى ثواني واضغط تحميل تاني.",
      TIMEOUT: "المنصة اتأخرت في الرد. جرّب تاني بعد لحظة.",
      EXTRACTOR_MISSING: "محرّك التحميل مش متثبت على النسخة دي من الموقع.",
      RATE_LIMITED: "طلبات كتير. استنى دقيقة.",
      TOO_LARGE: "الملف أكبر من الحد المسموح على النسخة دي.",
      SERVER_ERROR: "حصلت مشكلة عندنا. جرّب تاني.",
      NETWORK: "مش قادر أوصل لـ Vidkano. اتأكد من النت وجرّب تاني.",
    },
  },
  platforms: {
    eyebrow: "المنصات",
    title: "كل المنصات بخانة واحدة",
    sub: "كل كارت هنا منصة Vidkano عارفها. العلامة بتوضح حالة التكامل على النسخة المنشورة.",
    live: "شغّال",
    testing: "تحت التجربة",
    cta: "شوف اللي بيعمل إيه في كل منصة",
  },
  features: {
    eyebrow: "ليه Vidkano",
    title: "سريع، وبيخلص من غير ما يشغلك",
    sub: "بدون حسابات، وبدون أزرار وهمية، وإعلان وقت التنزيل بحد أقصى ٣ في اليوم. الصق الرابط وخد الملف.",
    items: [
      {
        title: "كل المنصات في خانة واحدة",
        body: "تيك توك وفيسبوك وX وإنستجرام وبينترست شغالين دلوقتي. وكل رابط من نفس الخانة.",
      },
      { title: "بدون حساب", body: "لا تسجيل، لا دخول، ولا صفحة سجل. افتح، الصق، نزّل، واقفل." },
      {
        title: "الجودة الأصلية",
        body: "اختار 1080p أو 720p أو أي جودة المنصة بتنشرها، والملف بيوصلك زي ما المنصة عملته بالظبط.",
      },
      {
        title: "مفيش نسخ عندنا",
        body: "الملف بيتجهّز كامل وبعدين بيتبعتلك، ومش بنخزّن مكتبة من فيديوهات الناس.",
      },
      {
        title: "فيديوهات عامة فقط",
        body: "لو الرابط محتاج تسجيل دخول أو دفع أو مفتاح DRM، الموقع بيرفضه بدل ما يلف حوله.",
      },
      {
        title: "جاهز للتطبيقات",
        body: "الموقع شغّال على REST API مرقّم، فتطبيقات أندرويد وiOS هتستخدم نفس الباك اند.",
      },
    ],
  },
  how: {
    eyebrow: "كيف يعمل",
    title: "ثلاث خطوات، حوالي عشر ثواني",
    sub: "كل العملية في الصفحة الرئيسية.",
    steps: [
      { title: "الصق الرابط", body: "انسخ رابط الفيديو من زر المشاركة في المنصة وحطه في الخانة." },
      { title: "بنقرأ الفيديو العام", body: "Vidkano بيتعرّف على المنصة، بيتأكد من الرابط، وبيعرض الجودات المنشورة." },
      { title: "اختار ونزّل", body: "اختار الجودة والملف يوصلك على جهازك." },
    ],
  },
  faqPreview: { eyebrow: "الأسئلة", title: "أسئلة بتتكرر", sub: "إجابات قصيرة، والقائمة الكاملة في صفحة الأسئلة.", more: "اقرأ كل الأسئلة" },
  faqItems: [
    { q: "هل Vidkano مجاني؟", a: "أيوه. مفيش حساب ولا اشتراك ولا دفع على التحميل نفسه." },
    {
      q: "إيه المنصات المدعومة؟",
      a: "تيك توك وفيسبوك وX وإنستجرام وبينترست شغالين دلوقتي. أي رابط من موقع تاني بيترفض برسالة واضحة بدل ما يستنى. صفحة المنصات بتوضح حالة كل واحد.",
    },
    { q: "محتاج أثبّت حاجة؟", a: "لأ. كل حاجة في المتصفح، ونفس الباك اند بيتجهّز لتطبيقات أندرويد وiOS." },
    {
      q: "هاخد جودة إيه؟",
      a: "أعلى نسخة عامة المنصة بتنشرها، وبالحدود المعروضة لكل رابط. Vidkano مش بيرفع الجودة ولا بيعيد ترميز الفيديو.",
    },
    {
      q: "أقدر أنزّل فيديو خاص أو مدفوع؟",
      a: "لأ. لو الرابط محتاج تسجيل دخول أو دفع أو مفتاح DRM، الموقع بيرجّع رسالة واضحة بدل ما يلف حول الحماية.",
    },
    {
      q: "هل التحميل قانوني؟",
      a: "بيعتمد على الفيديو وعلى بلدك. نزّل بس المحتوى اللي تملكه أو المرخّص لإعادة الاستخدام أو اللي صاحب الحق بيسمح بحفظه. Vidkano مش بيستضيف أي فيديو ومش بيمنحك حقوق عليه.",
    },
    { q: "بتخزّنوا الملفات؟", a: "لأ. الملف بيتجهّز عند الطلب ويتبعت لك، وبعدها بيتشال من السيرفر." },
    {
      q: "ليه الرابط فشل؟",
      a: "الأسباب المعتادة: حساب خاص، بوست اتشال، حجب جغرافي، أو DRM. رسالة الخطأ بتقول السبب.",
    },
    { q: "بيشتغل على الموبايل؟", a: "أيوه. الموقع معمول للموبايل الأول وبيشتغل على الديسكتوب واللابتوب والتابلت." },
    { q: "بتتبعوني؟", a: "مفيش حسابات ولا كوكيز إعلانات على صفحاتنا. المتصفح بيحتفظ بتاريخ اليوم وعدد الإعلانات اللي اتفتحت، عشان ما يتفتحش أكتر من ٣ إعلانات في اليوم. وفيه سجلات تقنية قصيرة الأجل لمنع إساءة الاستخدام." },
  ],
  cta: { title: "جاهز لما رابطك يبقى جاهز", sub: "الصقه فوق وخد الملف معاك.", button: "حمّل فيديو" },
  footer: {
    about: "Vidkano بيحوّل رابط فيديو عام إلى ملف. معمول للسرعة، ومصمّم إنه ما يشغلكش.",
    product: "الموقع",
    company: "الشركة",
    legal: "قانوني",
    rights: "كل الحقوق محفوظة.",
    note: "Vidkano مش بيستضيف فيديوهات ومش بيمنح حقوق على أي محتوى.",
  },
  pages: {
    platforms: {
      title: "اللي شغّال، منصة منصة",
      sub: "كل كارت هنا منصة Vidkano عارفها. العلامة بتقول حالة التكامل على النسخة المنشورة.",
      rulesTitle: "الضوابط اللي بنلتزم بيها",
      rules: [
        "فيديوهات عامة فقط. بدون تسجيل دخول، بدون كوكيز حساب، وبدون بوستات خاصة.",
        "بدون DRM. البث المحمي بيترفض، مش بيتكسر.",
        "بدون دفع. المحتوى المدفوع أو للأعضاء بيرجّع خطأ.",
        "مفيش تخزين. الملفات بتتجهّز وتتبعت عند الطلب.",
      ],
      tablePlatform: "المنصة",
      tableState: "الحالة",
      tableNote: "ملاحظات",
    },
    about: {
      title: "أداة تحميل بتعمل حاجة واحدة صح",
      intro: "Vidkano اتعمل لأن مواقع التحميل المعتادة بقت حيطة إعلانات وأزرار وهمية وخمس تحويلات. عندنا: خانة، نتيجة، ملف.",
      blocks: [
        {
          h: "بيعمل إيه",
          p: "بتلصق رابط فيديو عام من واحدة من المنصات المدعومة. Vidkano بيتعرّف على المنصة، بيقرأ بيانات الفيديو العامة، بيعرض الجودات المنشورة، وبيبعث الملف اللي تختاره على جهازك.",
        },
        {
          h: "بيرفض إيه",
          p: "الحسابات الخاصة، المحتوى المدفوع، البث المحجوب جغرافياً، والفيديو المحمي بـ DRM. دي مش عوائق هنلف حولها بعدين؛ دي الخط اللي الخدمة مبنية عليه.",
        },
        {
          h: "مبني إزاي",
          p: "واجهة ويب حديثة بالعربي والإنجليزي فوق REST API مرقّم. الـ API هو المنتج، والموقع أول عميل له، وتطبيقات أندرويد وiOS هي العملاء الجايين.",
        },
      ],
    },
    contact: {
      title: "كلّمنا",
      sub: "رابط مش راضي ينزّل، منصة محتاجين نضيفها، أو حاجة شكلها غلط — ابعت.",
      name: "اسمك",
      email: "إيميلك",
      message: "الرسالة",
      send: "افتح في تطبيق البريد",
      note: "ده بيفتح تطبيق البريد عندك والرسالة جاهزة للإرسال. مفيش بيانات بتتخزن عندنا.",
      pending: "عنوان التواصل لسه مش منشور. هيظهر هنا أول ما يتظبط.",
      opened: "المفروض تطبيق البريد اتفتح والرسالة جاهزة.",
      direct: "أو ابعت على",
    },
    faq: { title: "الأسئلة الشائعة", sub: "أجوبة قصيرة ومباشرة عن طريقة عمل Vidkano." },
    privacy: {
      title: "سياسة الخصوصية",
      updated: "آخر تحديث: ٢٣ ديسمبر ٢٠٢٦",
      sections: [
        {
          h: "بنجمع إيه",
          p: [
            "Vidkano مفيش فيه حسابات، فمفيش بروفايل ولا قائمة إيميلات ولا باسورد تحميه. بنحتفظ بسجلات تقنية قصيرة الأجل — وقت الطلب، والمنصة اللي الرابط تابع لها، وعدّاد تقريبي بالـ IP لمنع إساءة الاستخدام. السجلات دي بتتحفظ فترة قصيرة ومش بتستخدم للإعلانات ولا للتصنيف.",
          ],
        },
        { h: "الروابط اللي بتبعت", p: ["الرابط اللي بتلصقه بيستخدم لغرض واحد: جلب الفيديو العام اللي بيشاور عليه. مش بينشر ولا بيتفهرس ولا بيتضاف لمكتبة عامة."] },
        { h: "الملفات", p: ["الملفات بتتجهّز عند الطلب وبتتبعت لك. Vidkano مش بيحتفظ بنسخة بعد ما النقل يخلص، ومفيش أرشيف لفيديوهات اتنزّلت."] },
        { h: "الكوكيز", p: ["الموقع بيخزّن تفضيلين في متصفحك: اللغة والثيم، وكمان تاريخ آخر إعلان وعدده، عشان ما يتفتحش أكتر من ٣ إعلانات في اليوم. صفحاتنا نفسها مفيش عليها كوكيز إعلانات ولا أدوات تتبع خارجية، إنما الإعلان نفسه بيفتح على موقع المعلن، وكوكيز المعلن هي اللي بتنطبق هناك."] },
        {
          h: "أطراف تانية",
          p: ["لما تبعت رابط، السيرفر بتاعنا بيتواصل مع المنصة اللي مستضيفة الفيديو. المنصة ممكن تشوف الطلب زي أي زائر. والإعلان بيفتح على موقع المعلن نفسه، وكوكيز المعلن وشروطه هي اللي بتنطبق هناك، مش بتاعتنا. شروط الخصوصية بتاعتهم بتنطبق على التعامل ده."],
        },
        { h: "حقوقك", p: ["بما إننا مش بنبني بروفايلات، عادة مفيش حاجة تتصدّر أو تتمسح. لو شايف إن عندنا حاجة عنك، اكتب لنا وهنشوف."] },
        { h: "التغييرات", p: ["لو السياسة اتغيرت، تاريخ أعلى الصفحة بيتغير معاها."] },
      ],
    },
    terms: {
      title: "شروط الاستخدام",
      updated: "آخر تحديث: ٢٣ ديسمبر ٢٠٢٦",
      sections: [
        { h: "الخدمة", p: ["Vidkano بيساعدك تحفظ فيديو عام من منصة مدعومة على جهازك. الخدمة مقدّمة كما هي، مجاناً، وممكن تتغير أو تتوقف في أي وقت."] },
        {
          h: "الاستخدام المقبول",
          p: ["تستخدم Vidkano لأغراض شخصية وقانونية. ممنوع استخدامه في انتهاك حقوق النشر، أو مضايقة حد، أو إعادة نشر محتوى مش بتاعك، أو بناء قاعدة بيانات منافسة، أو تحميل الخدمة بترافيك آلي."],
        },
        { h: "حقوق النشر", p: ["إنت مسؤول عن اللي بتنزّله وعن اللي بتعمله بيه. تنزيل فيديو مش بيديك حقوق عليه. لو مش صاحب الحق أو مش معاك إذن، متنزّلوش."] },
        { h: "المحتوى المحمي", p: ["Vidkano مش بيتخطى تسجيل الدخول ولا الدفع ولا الحسابات الخاصة ولا DRM. الطلبات على المحتوى ده بترجع خطأ بالتصميم."] },
        {
          h: "شروط المنصات",
          p: ["المنصات اللي Vidkano بيقراها ليها شروط استخدام خاصة بها. استخدام أداة خارجية لحفظ الفيديو ممكن يتعارض مع الشروط دي، وده قرارك ومسؤوليتك."],
        },
        { h: "التوفر", p: ["المنصات بتغيّر صفحاتها وحماياتها باستمرار. منصة ممكن تتوقف من غير إشعار، ومفيش وعد بتوفر دائم أو دعم مستمر."] },
        { h: "المسؤولية", p: ["الخدمة مقدّمة بدون ضمانات. وبالقدر اللي يسمح به القانون، Vidkano مش مسؤول عن أي خسارة ناتجة عن استخدامه، بما في ذلك فقدان بيانات أو تحميل فاشل."] },
        { h: "التغييرات", p: ["استمرارك في استخدام الموقع بعد تغيير الشروط يعني موافقتك على النسخة الجديدة."] },
      ],
    },
  },
  common: { theme: "الثيم", language: "اللغة", backHome: "رجوع للرئيسية", menu: "القائمة", close: "إغلاق" },
};

export const dictionaries = { en, ar };
export type Dict = typeof en;

export function getDict(locale: string): Dict {
  return isLocale(locale) ? dictionaries[locale] : dictionaries[defaultLocale];
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}
