import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getPublishedTemples } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";

export const metadata: Metadata = {
  title: "तीर्थप्रभा · तीर्थ और मंदिर इतिहास",
  description:
    "तीर्थप्रभा — भारत के पावन मंदिरों का प्रमाणित इतिहास, पौराणिक मान्यताएँ, स्थापत्य और दर्शन जानकारी हिंदी में।",
};

export default async function TemplesPage() {
  const temples = await getPublishedTemples();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-1.5">
        <p className="text-xs uppercase tracking-widest" style={{ color: "var(--accent-brass)" }}>
          तीर्थ और मंदिर
        </p>
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          तीर्थप्रभा
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          प्रत्येक मंदिर पृष्ठ पर प्रमाणित ऐतिहासिक तथ्य और पारंपरिक लोक मान्यताओं को स्पष्ट रूप से अलग प्रस्तुत किया गया है।
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {temples.map((temple) => (
          <Link
            key={temple.id}
            href={`/temples/${temple.slug}`}
            className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2.5"
          >
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--accent-brass)" }}>
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {temple.location.city}, {temple.location.district}, {temple.location.state}
              </span>
            </div>
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              {getLocalizedText(temple.name, "hi")}
            </h2>
            <p className="text-xs sm:text-sm line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
              {getLocalizedText(temple.summary, "hi")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
