import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedSaints } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";

export const metadata: Metadata = {
  title: "संत एवं गुरु परंपरा",
  description: "भारत के महान संतों का संक्षिप्त जीवन परिचय और शाश्वत उपदेश हिंदी में।",
  alternates: {
    canonical: "/saints",
  },
};

export default async function SaintsPage() {
  const saints = await getPublishedSaints();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          संत एवं गुरु परंपरा
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          संतों का जीवन-चरित्र, भक्ति मार्ग और करुणापूर्ण उपदेश।
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {saints.map((saint) => (
          <Link
            key={saint.id}
            href={`/saints/${saint.slug}`}
            className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2"
          >
            <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
              {getLocalizedText(saint.era, "hi")}
            </p>
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              {getLocalizedText(saint.name, "hi")}
            </h2>
            <p className="text-xs sm:text-sm line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
              {getLocalizedText(saint.summary, "hi")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
