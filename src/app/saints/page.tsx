import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { getPublishedSaints } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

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
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <Users className="w-4 h-4" />
          <span>भक्ति मार्ग एवं संत वाणी</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          संत एवं गुरु परंपरा
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          संतों का जीवन-चरित्र, भक्ति मार्ग और करुणापूर्ण उपदेश।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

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
