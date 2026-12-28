import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { DiyaLampIcon } from "@/components/spiritual/SpiritualIcons";
import { DeityFilteredContentList } from "@/components/spiritual/DeityFilteredContentList";

export const metadata: Metadata = {
  title: "संध्या दीप · साँझ की आरती एवं मंत्र",
  description:
    "साँझ की पावन आरती और शांत-समृद्धि मंत्र संग्रह — श्री गणेश आरती, आरती कीजै हनुमान लला की, ॐ जय जगदीश हरे, कुबेर मंत्र, महालक्ष्मी मंत्र और वैदिक शांति मंत्र।",
  alternates: {
    canonical: "/sandhya-deep",
  },
};

export default async function SandhyaDeepPage() {
  const all = await getPublishedContents();
  const eveningAll = all.filter((c) => c.ritualSlot?.includes("sandhya"));
  const eveningAartis = eveningAll.filter((c) => c.moduleId === "aarti");
  const eveningMantras = eveningAll.filter((c) => c.moduleId !== "aarti");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-kumkum)" }}
        >
          <DiyaLampIcon className="w-4 h-4" active />
          <span>साँझ की आरती और प्रार्थना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          संध्या दीप
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          संध्या बेला के शांत मनन हेतु दैनिक आरतियाँ तथा शांति एवं सद्-समृद्धि के पावन मंत्र।
        </p>
        <p className="text-xs max-w-xl mx-auto pt-1 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          (नोट: यह विभाजन केवल पठन-सुविधा के लिए है — आप अपनी श्रद्धा व सुविधा से किसी भी समय प्रातः या साँझ की कोई भी आरती, मंत्र या पाठ पढ़ सकते हैं।)
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      {/* Deity-Filtered & Ganesh-First Ordered Evening Aartis & Mantras */}
      <DeityFilteredContentList
        sections={[
          {
            id: "evening-aartis",
            heading: "साँझ की आरती संग्रह",
            ctaLabel: "आरती पढ़ें",
            fallbackBadge: "आरती",
            items: eveningAartis.map((item) => ({
              id: item.id,
              slug: item.slug,
              moduleId: item.moduleId,
              deity: item.deity,
              titleHi: getLocalizedText(item.title, "hi"),
              summaryHi: getLocalizedText(item.summary, "hi"),
              readingTimeMin: item.readingTimeMin,
              order: item.order ?? 99,
            })),
          },
          {
            id: "evening-mantras",
            heading: "साँझ के शांत मंत्र, स्तुति एवं प्रार्थना",
            subheading: "शुद्ध संस्कृत पाठ, सरल हिंदी भावार्थ, जप विधि एवं स्रोत संदर्भ सहित",
            viewAllHref: "/library?module=mantra",
            viewAllLabel: "संपूर्ण मंत्र संग्रह →",
            ctaLabel: "मंत्र पढ़ें",
            fallbackBadge: "संध्या मंत्र",
            items: eveningMantras.map((item) => ({
              id: item.id,
              slug: item.slug,
              moduleId: item.moduleId,
              deity: item.deity,
              titleHi: getLocalizedText(item.title, "hi"),
              summaryHi: getLocalizedText(item.summary, "hi"),
              readingTimeMin: item.readingTimeMin,
              order: item.order ?? 99,
            })),
          },
        ]}
      />

      <Link
        href="/dhyan"
        className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
      >
        <div className="space-y-0.5">
          <p className="text-xs font-medium" style={{ color: "var(--accent-brass)" }}>
            मौन ध्यान एवं १०८ जप
          </p>
          <p className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            साँझ की आरती के बाद १० मिनट शांत मौन ध्यान करें
          </p>
        </div>
        <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
      </Link>
    </div>
  );
}
