import type { Metadata } from "next";
import Link from "next/link";
import { Sunrise, ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { ShlokaExplorer } from "@/components/spiritual/ShlokaExplorer";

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
          <Sunrise className="w-4 h-4" />
          <span>प्रातःकालीन साधना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          अरुणोदय पाठ
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          दिन की पावन शुरुआत के लिए प्रातःकालीन स्तोत्र, चालीसा और चुनिंदा वैदिक मंत्र।
        </p>
        <p className="text-xs max-w-xl mx-auto pt-1 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          (नोट: यह विभाजन केवल पठन-सुविधा के लिए है — आप अपनी श्रद्धा व सुविधा से किसी भी समय प्रातः या साँझ की कोई भी आरती, मंत्र या पाठ पढ़ सकते हैं।{" "}
          <Link href="/sandhya-deep" className="underline underline-offset-2 font-medium" style={{ color: "var(--accent-kumkum)" }}>
            संध्या दीप की आरतियाँ देखें →
          </Link>
          )
        </p>
      </header>

      <OrnamentDivider symbol="☀" />

      {/* Morning Chalisas & Stotras */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          प्रातःकालीन चालीसा एवं स्तोत्र
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {morningPaths.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--accent-brass)" }}>{item.deity || "प्रातः पाठ"}</span>
                  <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट पाठ</span>
                </div>
                <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(item.title, "hi")}
                </h3>
                <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                  {getLocalizedText(item.summary, "hi")}
                </p>
              </div>
              <span
                className="text-xs font-medium inline-flex items-center gap-1"
                style={{ color: "var(--accent-kumkum)" }}
              >
                <span>पाठ आरंभ करें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Morning Mantras */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              प्रातःकालीन प्रमुख मंत्र
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              शुद्ध संस्कृत पाठ, सरल हिंदी भावार्थ, जप विधि एवं स्रोत संदर्भ सहित
            </p>
          </div>
          <Link
            href="/library?module=mantra"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            संपूर्ण मंत्र संग्रह →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {morningMantras.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--accent-brass)" }}>{item.deity || "प्रातः मंत्र"}</span>
                  <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट</span>
                </div>
                <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(item.title, "hi")}
                </h3>
                <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                  {getLocalizedText(item.summary, "hi")}
                </p>
              </div>
              <span
                className="text-xs font-medium inline-flex items-center gap-1"
                style={{ color: "var(--accent-kumkum)" }}
              >
                <span>मंत्र पढ़ें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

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
