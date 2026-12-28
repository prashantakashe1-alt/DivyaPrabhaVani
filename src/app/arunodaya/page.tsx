import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { SunriseVedicIcon } from "@/components/spiritual/SpiritualIcons";
import { ShlokaExplorer } from "@/components/spiritual/ShlokaExplorer";
import { DeityFilteredContentList } from "@/components/spiritual/DeityFilteredContentList";

export const metadata: Metadata = {
  title: "अरुणोदय पाठ · प्रातः पाठ एवं मंत्र",
  description:
    "प्रातःकालीन शुद्ध पाठ एवं मंत्र संग्रह — श्री हनुमान चालीसा, श्री गणपति अथर्वशीर्ष, गायत्री मंत्र, महामृत्युंजय मंत्र, गणेश मंत्र और सूर्य मंत्र।",
  alternates: {
    canonical: "/arunodaya",
  },
};

export default async function ArunodayaPage() {
  const all = await getPublishedContents();
  const morningAll = all.filter((c) => c.ritualSlot?.includes("arunodaya"));
  const morningPaths = morningAll.filter((c) => c.moduleId !== "mantra");
  const morningMantras = morningAll.filter((c) => c.moduleId === "mantra");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <SunriseVedicIcon className="w-4 h-4" active />
          <span>प्रातःकालीन साधना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          अरुणोदय पाठ
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          दिन की पावन शुरुआत के लिए प्रातःकालीन स्तोत्र, चालीसा और चुनिंदा वैदिक मंत्र।
        </p>
        <p className="text-xs max-w-xl mx-auto pt-1 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          (नोट: यह विभाजन केवल पठन-सुविधा के लिए है — आप अपनी श्रद्धा व सुविधा से किसी भी समय प्रातः या साँझ की कोई भी आरती, मंत्र या पाठ पढ़ सकते हैं।)
        </p>
      </header>

      <OrnamentDivider symbol="☀" />

      {/* Deity-Filtered & Ganesh-First Ordered Morning Chalisas, Stotras & Mantras */}
      <DeityFilteredContentList
        sections={[
          {
            id: "morning-paths",
            heading: "प्रातःकालीन चालीसा एवं स्तोत्र",
            ctaLabel: "पाठ आरंभ करें",
            fallbackBadge: "प्रातः पाठ",
            items: morningPaths.map((item) => ({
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
            id: "morning-mantras",
            heading: "प्रातःकालीन प्रमुख मंत्र",
            subheading: "शुद्ध संस्कृत पाठ, सरल हिंदी भावार्थ, जप विधि एवं स्रोत संदर्भ सहित",
            viewAllHref: "/library?module=mantra",
            viewAllLabel: "संपूर्ण मंत्र संग्रह →",
            ctaLabel: "मंत्र पढ़ें",
            fallbackBadge: "प्रातः मंत्र",
            items: morningMantras.map((item) => ({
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

      {/* Browsable 31-Shloka Collection Subsection */}
      <ShlokaExplorer />

      <Link
        href="/dhyan"
        className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
      >
        <div className="space-y-0.5">
          <p className="text-xs font-medium" style={{ color: "var(--accent-brass)" }}>
            ध्यान एवं श्वास साधना
          </p>
          <p className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            प्रातः पाठ के बाद ५ मिनट श्वास साधना करें
          </p>
        </div>
        <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
      </Link>
    </div>
  );
}
