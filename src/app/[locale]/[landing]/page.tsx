import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPage } from "@/components/LandingPage";
import { landingBySlug, landings } from "@/lib/landing";
import { socialFor } from "@/lib/seo";
import { site } from "@/lib/site";

/** The Arabic landing pages. They exist in Arabic only: the search they answer
 *  is Arabic, and an English copy would be thin duplicate text. */
export function generateStaticParams() {
  return landings.map((l) => ({ landing: l.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; landing: string }>;
}): Promise<Metadata> {
  const { locale, landing } = await params;
  const page = landingBySlug(landing);
  if (!page || locale !== "ar") return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/ar/${page.slug}` },
    ...socialFor("ar", `/${page.slug}`, page.title, page.description),
    other: { "x-landing-query": page.query },
  };
}

export default async function LandingRoute({
  params,
}: {
  params: Promise<{ locale: string; landing: string }>;
}) {
  const { locale, landing } = await params;
  const page = landingBySlug(landing);
  if (!page || locale !== "ar") notFound();
  return <LandingPage landing={page} />;
}
