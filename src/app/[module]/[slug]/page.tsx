import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentBySlug, getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { ReadingExperience } from "@/components/spiritual/ReadingExperience";
import { safeJsonLd } from "@/lib/security/sanitize";
import { resolveMediaUrl } from "@/lib/firebase/media";
import {
  SITE_NAME_FULL,
  absoluteUrl,
  buildBreadcrumbJsonLd,
} from "@/lib/seo/site-config";

import { STARTER_CONTENTS } from "@/lib/seed/starter-data";

export function generateStaticParams() {
  return STARTER_CONTENTS.filter((c) => c.status === "published").map((c) => ({
    module: c.moduleId,
    slug: c.slug,
  }));
}

const RESERVED_TOP_ROUTES = new Set([
  "admin",
  "api",
  "arunodaya",
  "contact",
  "dhyan",
  "disclaimer",
  "library",
  "manohar",
  "saints",
  "sandhya-deep",
  "saved",
  "temples",
]);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string; slug: string }>;
}): Promise<Metadata> {
  const { module: moduleId, slug } = await params;
  if (RESERVED_TOP_ROUTES.has(moduleId)) return {};
  const item = await getContentBySlug(moduleId, slug);
  if (!item) return {};

  const title =
    getLocalizedText(item.seo?.metaTitle, "hi") || getLocalizedText(item.title, "hi");
  const description =
    getLocalizedText(item.seo?.metaDescription, "hi") ||
    getLocalizedText(item.summary, "hi");
  const canonicalPath = `/${moduleId}/${slug}`;
  const heroUrl = resolveMediaUrl(item.heroImage);
  const ogImage = heroUrl ? absoluteUrl(heroUrl) : absoluteUrl("/images/deities/shri-ganesh.jpg");

  return {
    title,
    description,
    keywords: item.seo?.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(canonicalPath),
      type: "article",
      locale: "hi_IN",
      siteName: SITE_NAME_FULL,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: getLocalizedText(item.title, "hi"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SpiritualContentPage({
  params,
}: {
  params: Promise<{ module: string; slug: string }>;
}) {
  const { module: moduleId, slug } = await params;
  if (RESERVED_TOP_ROUTES.has(moduleId)) notFound();

  const item = await getContentBySlug(moduleId, slug);
  if (!item) notFound();

  const related = (await getPublishedContents()).filter(
    (c) => !(c.moduleId === item.moduleId && c.slug === item.slug)
  );

  const canonicalPath = `/${item.moduleId}/${item.slug}`;
  const heroUrl = resolveMediaUrl(item.heroImage);
  const parentSection =
    item.moduleId === "manohar-prasang"
      ? { name: "मनोहर संग्रह", path: "/manohar" }
      : item.ritualSlot?.includes("sandhya") || item.moduleId === "aarti"
        ? { name: "संध्या दीप", path: "/sandhya-deep" }
        : { name: "अरुणोदय पाठ", path: "/arunodaya" };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: getLocalizedText(item.title, "hi"),
      alternativeHeadline: item.title.en,
      description: getLocalizedText(item.summary, "hi"),
      inLanguage: "hi-IN",
      mainEntityOfPage: absoluteUrl(canonicalPath),
      image: heroUrl ? absoluteUrl(heroUrl) : undefined,
      keywords: item.seo?.keywords?.join(", "),
      datePublished: item.publishedAt || item.createdAt,
      dateModified: item.updatedAt,
      author: {
        "@type": "Organization",
        name: SITE_NAME_FULL,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME_FULL,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/icon.svg"),
        },
      },
    },
    buildBreadcrumbJsonLd([
      { name: "मुख्य पृष्ठ", path: "/" },
      parentSection,
      { name: getLocalizedText(item.title, "hi"), path: canonicalPath },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <ReadingExperience item={item} />

      {/* Continue Reading / Related Spiritual Texts for Direct Google Visitors */}
      {related.length > 0 && (
        <section className="max-w-3xl mx-auto px-4 mt-8 space-y-4">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            आगे पढ़ें (Related Path)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.slice(0, 4).map((rel) => (
              <Link
                key={rel.id}
                href={`/${rel.moduleId}/${rel.slug}`}
                className="rounded-2xl p-4 pothi-card hover:shadow-sm transition-shadow space-y-1"
              >
                <p className="text-[11px]" style={{ color: "var(--accent-brass)" }}>
                  {rel.deity || rel.moduleId}
                </p>
                <h3 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(rel.title, "hi")}
                </h3>
                <p className="text-xs line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                  {getLocalizedText(rel.summary, "hi")}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
