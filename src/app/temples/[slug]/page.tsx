import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, ExternalLink, Calendar, Landmark, BookOpen, Sparkles } from "lucide-react";
import { getTempleBySlug } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { isSafeHttpUrl, safeJsonLd } from "@/lib/security/sanitize";
import {
  SITE_NAME_FULL,
  absoluteUrl,
  buildBreadcrumbJsonLd,
} from "@/lib/seo/site-config";

import { STARTER_TEMPLES } from "@/lib/seed/starter-data";

export function generateStaticParams() {
  return STARTER_TEMPLES.filter((t) => t.status === "published").map((t) => ({
    slug: t.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const temple = await getTempleBySlug(slug);
  if (!temple) return {};
  const title =
    getLocalizedText(temple.seo?.metaTitle, "hi") || getLocalizedText(temple.name, "hi");
  const description =
    getLocalizedText(temple.seo?.metaDescription, "hi") ||
    getLocalizedText(temple.summary, "hi");
  const canonicalPath = `/temples/${slug}`;
  return {
    title,
    description,
    keywords: temple.seo?.keywords,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: absoluteUrl(canonicalPath),
      type: "article",
      locale: "hi_IN",
      siteName: SITE_NAME_FULL,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function TempleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const temple = await getTempleBySlug(slug);
  if (!temple) notFound();

  const name = getLocalizedText(temple.name, "hi");
  const canonicalPath = `/temples/${temple.slug}`;
  const heroPhotoUrl = temple.heroImage?.externalUrl || temple.heroImage?.publicPath;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": ["HinduTemple", "TouristAttraction"],
      name,
      alternateName: temple.name.en,
      description: getLocalizedText(temple.summary, "hi"),
      url: absoluteUrl(canonicalPath),
      ...(heroPhotoUrl ? { image: heroPhotoUrl } : {}),
      inLanguage: "hi-IN",
      touristType: "Pilgrims",
      address: {
        "@type": "PostalAddress",
        addressLocality: temple.location.city,
        addressRegion: temple.location.state,
        addressCountry: "IN",
      },
    },
    buildBreadcrumbJsonLd([
      { name: "मुख्य पृष्ठ", path: "/" },
      { name: "तीर्थप्रभा", path: "/temples" },
      { name, path: canonicalPath },
    ]),
  ];

  return (
    <article className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <Link href="/temples" className="text-xs hover:underline" style={{ color: "var(--accent-kumkum)" }}>
        ← तीर्थप्रभा (सभी तीर्थ और मंदिर)
      </Link>

      <header className="space-y-2 text-center">
        <p className="text-xs flex items-center justify-center gap-1" style={{ color: "var(--accent-brass)" }}>
          <MapPin className="w-3.5 h-3.5" />
          <span>
            {temple.location.city}, {temple.location.district}, {temple.location.state}
          </span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          {name}
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          प्रमुख आराध्य: {getLocalizedText(temple.deity, "hi")}
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      {/* Authentic Temple Photograph (Wikimedia Commons CC/PD or Devotee Real Photo) */}
      {heroPhotoUrl && (
        <figure className="rounded-2xl overflow-hidden pothi-card border">
          <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: "var(--bg-surface)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroPhotoUrl}
              alt={temple.heroImage?.alt?.hi || `${name} — वास्तविक मंदिर दर्शन`}
              className="w-full h-full object-cover"
            />
            <span
              className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(250, 246, 238, 0.9)",
                color: "var(--accent-kumkum)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              {temple.heroImage?.isRealPhoto ? "वास्तविक छायाचित्र" : "पावन दर्शन"}
            </span>
          </div>
          {(temple.heroImage?.credit || temple.heroImage?.license) && (
            <figcaption
              className="px-[12px] py-[6px] text-[10px] sm:text-[10.5px] leading-[1.3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-[2px] sm:gap-2 border-t"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-muted)",
              }}
            >
              <span className="truncate">{temple.heroImage?.alt?.hi || name}</span>
              <span className="shrink-0 opacity-90">
                साभार: {temple.heroImage?.credit || "Wikimedia Commons"}
                {temple.heroImage?.license ? ` · ${temple.heroImage.license}` : ""} · Wikimedia Commons
              </span>
            </figcaption>
          )}
        </figure>
      )}

      {/* Documented History — Clearly Separated */}
      <section className="rounded-2xl p-5 sm:p-6 pothi-card space-y-2">
        <h2 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--accent-kumkum)" }}>
          <BookOpen className="w-4 h-4" />
          प्रमाणित इतिहास (Documented History)
        </h2>
        <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {getLocalizedText(temple.documentedHistory, "hi")}
        </p>
      </section>

      {/* Legends & Beliefs — Explicitly Distinguished */}
      <section className="rounded-2xl p-5 sm:p-6 sandal-surface space-y-2">
        <h2 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
          <Sparkles className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
          पौराणिक एवं धार्मिक मान्यताएँ (Traditional Legends & Beliefs)
        </h2>
        <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {getLocalizedText(temple.legendsAndBeliefs, "hi")}
        </p>
      </section>

      {/* Architecture */}
      {temple.architecture?.hi && (
        <section className="rounded-2xl p-5 sm:p-6 pothi-card space-y-2">
          <h2 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
            <Landmark className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
            स्थापत्य एवं परिसर
          </h2>
          <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {getLocalizedText(temple.architecture, "hi")}
          </p>
        </section>
      )}

      {/* Festivals */}
      {temple.festivals.length > 0 && (
        <section className="rounded-2xl p-5 sm:p-6 pothi-card space-y-3">
          <h2 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
            <Calendar className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
            प्रमुख पर्व एवं उत्सव
          </h2>
          <div className="space-y-2.5">
            {temple.festivals.map((fest, i) => (
              <div key={i} className="text-sm">
                <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(fest.name, "hi")}
                </span>
                {fest.timing?.hi && (
                  <span style={{ color: "var(--accent-brass)" }}> — {fest.timing.hi}</span>
                )}
                {fest.significance?.hi && (
                  <p className="text-xs mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                    {fest.significance.hi}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Visitor Information */}
      {temple.visitorInfo && (
        <section className="rounded-2xl p-5 sm:p-6 pothi-card space-y-3 text-sm">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            दर्शन एवं यात्रा जानकारी
          </h2>
          {temple.visitorInfo.timings?.hi && (
            <p style={{ color: "var(--ink-secondary)" }}>
              <strong>दर्शन समय:</strong> {temple.visitorInfo.timings.hi}
            </p>
          )}
          {temple.visitorInfo.howToReach?.hi && (
            <p style={{ color: "var(--ink-secondary)" }}>
              <strong>कैसे पहुँचें:</strong> {temple.visitorInfo.howToReach.hi}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            {isSafeHttpUrl(temple.visitorInfo.officialWebsite) && (
              <a
                href={temple.visitorInfo.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <span>आधिकारिक ट्रस्ट वेबसाइट</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {isSafeHttpUrl(temple.location.googleMapsUrl) && (
              <a
                href={temple.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs border"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-primary)" }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Google Maps पर देखें</span>
              </a>
            )}
          </div>
        </section>
      )}

      {/* Sources */}
      {temple.verification.sources.length > 0 && (
        <section className="rounded-2xl p-5 pothi-card space-y-2 text-xs">
          <h3 className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
            संदर्भ स्रोत (References)
          </h3>
          <ul className="list-disc pl-5 space-y-1" style={{ color: "var(--ink-secondary)" }}>
            {temple.verification.sources.map((src, i) => (
              <li key={i}>
                {isSafeHttpUrl(src.url) ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    {src.title}
                  </a>
                ) : (
                  src.title
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
