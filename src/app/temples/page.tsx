import type { Metadata } from "next";
import { getPublishedTemples } from "@/lib/data/repository";
import { TempleStateExplorer } from "@/components/spiritual/TempleStateExplorer";
import { IndianTempleIcon } from "@/components/spiritual/SpiritualIcons";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

export const metadata: Metadata = {
  title: "तीर्थप्रभा · भारत के राज्यवार पावन तीर्थ और मंदिर",
  description:
    "तीर्थप्रभा — संपूर्ण भारत के राज्यवार पावन मंदिरों का प्रमाणित इतिहास, पौराणिक मान्यताएँ, स्थापत्य और दर्शन जानकारी हिंदी में।",
  alternates: {
    canonical: "/temples",
  },
};

export default async function TemplesPage() {
  const temples = await getPublishedTemples();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <IndianTempleIcon className="w-4 h-4" active />
          <span>अखिल भारतीय तीर्थ एवं मंदिर</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          तीर्थप्रभा
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          भारत के सभी राज्यों के पावन मंदिर — प्रत्येक पृष्ठ पर प्रमाणित ऐतिहासिक तथ्य और पारंपरिक लोक मान्यताएँ स्पष्ट रूप से अलग प्रस्तुत हैं।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      <TempleStateExplorer temples={temples} />
    </div>
  );
}
