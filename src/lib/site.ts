export const site = {
  name: "Vidkano",
  legalName: "Vidkano",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  apiBase: (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  tagline: {
    en: "Your Links. Your Media.",
    ar: "روابطك. ملفاتك.",
  },
};

export const apiBase = () => site.apiBase || "";
