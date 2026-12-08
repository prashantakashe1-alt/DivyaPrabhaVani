import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentBySlug, getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { ReadingExperience } from "@/components/spiritual/ReadingExperience";
import { safeJsonLd } from "@/lib/security/sanitize";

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

  return {
    title,
    description,
    keywords: item.seo?.keywords,
    openGraph: {
      title,
      description,
      type: "article",
      locale: "hi_IN",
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: getLocalizedText(item.title, "hi"),
    description: getLocalizedText(item.summary, "hi"),
    inLanguage: "hi",
    datePublished: item.publishedAt || item.createdAt,
    dateModified: item.updatedAt,
    publisher: {
      "@type": "Organization",
      name: "TirthPrabhaVani (तीर्थ प्रभा वाणी)",
    },
  };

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
