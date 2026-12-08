import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSaintBySlug } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

import { STARTER_SAINTS } from "@/lib/seed/starter-data";

export function generateStaticParams() {
  return STARTER_SAINTS.filter((s) => s.status === "published").map((s) => ({
    slug: s.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) return {};
  return {
    title: getLocalizedText(saint.seo?.metaTitle, "hi") || getLocalizedText(saint.name, "hi"),
    description:
      getLocalizedText(saint.seo?.metaDescription, "hi") ||
      getLocalizedText(saint.summary, "hi"),
  };
}

export default async function SaintDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) notFound();

  return (
    <article className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <Link href="/saints" className="text-xs hover:underline" style={{ color: "var(--accent-kumkum)" }}>
        ← संत एवं गुरु परंपरा
      </Link>

      <header className="text-center space-y-2">
        <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
          {getLocalizedText(saint.era, "hi")}
          {saint.samadhiLocation?.hi ? ` • ${saint.samadhiLocation.hi}` : ""}
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          {getLocalizedText(saint.name, "hi")}
        </h1>
      </header>

      <OrnamentDivider symbol="❖" />

      <section className="rounded-2xl p-6 pothi-card space-y-2">
        <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
          जीवन परिचय
        </h2>
        <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {getLocalizedText(saint.biography, "hi")}
        </p>
      </section>

      {saint.keyTeachings.length > 0 && (
        <section className="rounded-2xl p-6 sandal-surface space-y-3">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            प्रमुख उपदेश एवं विचार
          </h2>
          <ul className="space-y-3">
            {saint.keyTeachings.map((t, i) => (
              <li
                key={i}
                className="text-sm sm:text-base pl-4 border-l-2 leading-relaxed"
                style={{ borderColor: "var(--accent-brass)", color: "var(--ink-secondary)" }}
              >
                {getLocalizedText(t, "hi")}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
