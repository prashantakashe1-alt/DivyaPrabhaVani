import type { Metadata } from "next";
import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { SandhyaModeBanner } from "@/components/spiritual/SandhyaModeBanner";

export const metadata: Metadata = {
  title: "संध्या दीप · साँझ की आरती और प्रार्थना",
  description:
    "साँझ की पावन आरती और प्रार्थना संग्रह — श्री गणेश आरती, आरती कीजै हनुमान लला की एवं ॐ जय जगदीश हरे।",
};

export default async function SandhyaDeepPage() {
  const all = await getPublishedContents();
  const eveningTexts = all.filter((c) => c.ritualSlot?.includes("sandhya"));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-kumkum)" }}
        >
          <Flame className="w-4 h-4" />
          <span>साँझ की आरती और प्रार्थना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          संध्या दीप
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          संध्या बेला के शांत मनन और दैनिक आरती हेतु — पारंपरिक आरतियाँ एवं स्तुतियाँ।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      <SandhyaModeBanner />

      <div className="grid gap-4 sm:grid-cols-2">
        {eveningTexts.map((item) => (
          <Link
            key={item.id}
            href={`/${item.moduleId}/${item.slug}`}
            className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--accent-brass)" }}>{item.deity || "आरती"}</span>
                <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट</span>
              </div>
              <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(item.title, "hi")}
              </h2>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(item.summary, "hi")}
              </p>
            </div>
            <span
              className="text-xs font-medium inline-flex items-center gap-1"
              style={{ color: "var(--accent-kumkum)" }}
            >
              <span>आरती पढ़ें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
