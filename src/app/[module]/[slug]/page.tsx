import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentBySlug, getPublishedContents, getPublishedTemples } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { ReadingExperience } from "@/components/spiritual/ReadingExperience";
import { safeJsonLd } from "@/lib/security/sanitize";
import { resolveMediaUrl } from "@/lib/firebase/media";
import {
  SITE_NAME_FULL,
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo/site-config";
import {
  buildBilingualContentMetadata,
  buildContentFaqs,
  findRelatedTempleForContent,
  selectRelatedContents,
} from "@/lib/seo/content-seo-helpers";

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
  "kavach",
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

  const { title, description, keywords } = buildBilingualContentMetadata(item);
  const canonicalPath = `/${moduleId}/${slug}`;
  const heroUrl = resolveMediaUrl(item.heroImage);
  const ogImage = heroUrl ? absoluteUrl(heroUrl) : absoluteUrl("/images/deities/shri-ganesh.jpg");

  return {
    title,
    description,
    keywords,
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

  const [allContents, allTemples] = await Promise.all([
    getPublishedContents(),
    getPublishedTemples(),
  ]);
  const related = selectRelatedContents(item, allContents, 4);
  const relatedTemple = findRelatedTempleForContent(item, allTemples);
  const contentFaqs = buildContentFaqs(item, relatedTemple);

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
    ...(contentFaqs.length > 0 ? [buildFaqJsonLd(contentFaqs)] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <ReadingExperience item={item} />

      {/* Long-Tail Reading Guide & FAQ Section (Powers FAQPage Rich Results) */}
      {contentFaqs.length > 0 && (
        <section
          className="max-w-3xl mx-auto px-4 mt-8 space-y-3"
          aria-label="पाठ विधि एवं सामान्य प्रश्न"
        >
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            पाठ विधि, स्रोत एवं सामान्य प्रश्न (FAQ)
          </h2>
          <div className="space-y-2.5">
            {contentFaqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="rounded-2xl px-4 py-3 pothi-card"
              >
                <summary
                  className="font-semibold text-sm cursor-pointer list-none flex items-center justify-between gap-2"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <span>{faq.question}</span>
                  <span className="text-xs shrink-0" style={{ color: "var(--accent-brass)" }}>
                    ▾
                  </span>
                </summary>
                <p
                  className="text-xs sm:text-sm leading-relaxed mt-2 pt-2 border-t"
                  style={{ color: "var(--ink-secondary)", borderColor: "var(--border-subtle)" }}
                >
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Hub & Spoke: Connected Sacred Temple Card */}
      {relatedTemple && (
        <section className="max-w-3xl mx-auto px-4 mt-8 space-y-3" aria-label="संबंधित पावन तीर्थ">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            संबंधित पावन तीर्थ (Related Temple)
          </h2>
          <Link
            href={`/temples/${relatedTemple.slug}`}
            className="block rounded-2xl p-4 sm:p-5 pothi-card hover:shadow-sm transition-shadow space-y-1.5"
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--accent-brass)" }}>
              तीर्थप्रभा • {relatedTemple.location.city}, {relatedTemple.location.state}
            </p>
            <h3 className="font-pothi text-lg sm:text-xl" style={{ color: "var(--accent-kumkum)" }}>
              {getLocalizedText(relatedTemple.name, "hi")} →
            </h3>
            <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
              {getLocalizedText(relatedTemple.summary, "hi")}
            </p>
          </Link>
        </section>
      )}

      {/* Continue Reading / Smart Deity-Matched Related Spiritual Texts */}
      {related.length > 0 && (
        <section className="max-w-3xl mx-auto px-4 mt-8 space-y-4">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            संबंधित भक्ति पाठ (Related Path)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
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
