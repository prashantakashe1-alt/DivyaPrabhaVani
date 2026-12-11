import type { Metadata } from "next";
import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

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
          <Flame className="w-4 h-4" />
          <span>साँझ की आरती और प्रार्थना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          संध्या दीप
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          संध्या बेला के शांत मनन हेतु दैनिक आरतियाँ तथा शांति एवं सद्-समृद्धि के पावन मंत्र।
        </p>
        <p className="text-xs max-w-xl mx-auto pt-1 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          (नोट: यह विभाजन केवल पठन-सुविधा के लिए है — आप अपनी श्रद्धा व सुविधा से किसी भी समय प्रातः या साँझ की कोई भी आरती, मंत्र या पाठ पढ़ सकते हैं।{" "}
          <Link href="/arunodaya" className="underline underline-offset-2 font-medium" style={{ color: "var(--accent-kumkum)" }}>
            अरुणोदय के स्तोत्र व चालीसा देखें →
          </Link>
          )
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      {/* Evening Aartis */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          साँझ की आरती संग्रह
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {eveningAartis.map((item) => (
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
                <span>आरती पढ़ें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Evening Peace & Prosperity Mantras */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              साँझ के शांत मंत्र, स्तुति एवं प्रार्थना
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
          {eveningMantras.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--accent-brass)" }}>{item.deity || "संध्या मंत्र"}</span>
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
