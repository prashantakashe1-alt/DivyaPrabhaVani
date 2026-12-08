import Link from "next/link";
import {
  Sunrise,
  Flame,
  Landmark,
  Sparkles,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import {
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
  getTodayDailyFeed,
} from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

const FOUR_PILLARS = [
  {
    href: "/arunodaya",
    title: "अरुणोदय पाठ",
    subtitle: "प्रातः पाठ",
    desc: "गायत्री व शांति मंत्र, श्री गणपति अथर्वशीर्ष और श्री हनुमान चालीसा।",
    icon: Sunrise,
  },
  {
    href: "/sandhya-deep",
    title: "संध्या दीप",
    subtitle: "साँझ की आरती और प्रार्थना",
    desc: "श्री गणेश आरती, आरती कीजै हनुमान लला की एवं ॐ जय जगदीश हरे।",
    icon: Flame,
  },
  {
    href: "/temples",
    title: "तीर्थप्रभा",
    subtitle: "तीर्थ और मंदिर",
    desc: "पावन मंदिरों का प्रमाणित इतिहास, लोककथाएँ, स्थापत्य और दर्शन जानकारी।",
    icon: Landmark,
  },
  {
    href: "/manohar",
    title: "मनोहर संग्रह एवं संगीत",
    subtitle: "संतों के प्रसंग, वाणी एवं ध्यान",
    desc: "संतों और भक्तों के प्रेरणादायक प्रसंग, संत परंपरा एवं आगामी शांत संगीत।",
    icon: Sparkles,
  },
];

export default async function HomePage() {
  const [daily, contents, temples, saints] = await Promise.all([
    getTodayDailyFeed(),
    getPublishedContents(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

  const devotionalTexts = contents.filter((c) => c.moduleId !== "manohar-prasang");

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-10">
      {/* Daily Shloka / Sacred Hero */}
      <section
        className="rounded-3xl p-6 sm:p-9 text-center relative overflow-hidden border"
        style={{
          background:
            "linear-gradient(160deg, var(--bg-elevated) 0%, var(--bg-surface) 100%)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <p
          className="text-xs tracking-[0.2em] uppercase mb-3"
          style={{ color: "var(--accent-brass)" }}
        >
          आज की प्रभा • तीर्थ प्रभा वाणी
        </p>
        <p
          className="verse-text text-xl sm:text-2xl max-w-2xl mx-auto"
          style={{ color: "var(--accent-kumkum)" }}
        >
          {daily.shloka.original}
        </p>
        <OrnamentDivider symbol="❖" />
        <p
          className="text-sm sm:text-base max-w-xl mx-auto leading-relaxed"
          style={{ color: "var(--ink-primary)" }}
        >
          {getLocalizedText(daily.shloka.meaning, "hi")}
        </p>
        <p
          className="text-xs sm:text-sm max-w-lg mx-auto mt-3"
          style={{ color: "var(--ink-secondary)" }}
        >
          {getLocalizedText(daily.reflection, "hi")}
        </p>
        {daily.featuredContentSlug && daily.featuredModuleId && (
          <div className="mt-6">
            <Link
              href={`/${daily.featuredModuleId}/${daily.featuredContentSlug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>आज का पाठ आरंभ करें</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Four Sacred Pillars */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              दैनिक आध्यात्मिक क्रम
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              प्रातः पाठ, साँझ की आरती, पावन तीर्थ और संत प्रसंग
            </p>
          </div>
          <Link
            href="/library"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी खोजें →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {FOUR_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.href}
                href={pillar.href}
                className="rounded-2xl p-4 sm:p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col gap-2"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent-kumkum)",
                  }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <p className="text-[11px]" style={{ color: "var(--accent-brass)" }}>
                  {pillar.subtitle}
                </p>
                <h3 className="font-pothi text-lg sm:text-xl leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {pillar.title}
                </h3>
                <p className="text-xs line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                  {pillar.desc}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Calm Featured Meditation Strip */}
        <Link
          href="/dhyan"
          className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-brass)" }}>
              प्रातः श्वास • मौन टाइमर • १०८ जप माला
            </p>
            <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              ध्यान एवं श्वास साधना — आज ५ मिनट शांत ध्यान करें
            </h3>
            <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
              बिना किसी लॉगिन के ऑफ़लाइन श्वास अभ्यास, ध्यान टाइमर और डिजिटल जप माला।
            </p>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
        </Link>
      </section>

      {/* Featured Devotional Texts */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          प्रमुख दैनिक पाठ एवं आरतियाँ
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {devotionalTexts.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--accent-brass)" }}>{item.deity || "भक्ति पाठ"}</span>
                <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट पाठ</span>
              </div>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(item.title, "hi")}
              </h3>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(item.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* TirthPrabha & Saints Highlights */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              तीर्थप्रभा एवं संत परंपरा
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              प्रमाणित इतिहास और लोक मान्यताओं का स्पष्ट विवरण
            </p>
          </div>
          <Link
            href="/temples"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी तीर्थप्रभा →
          </Link>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {temples.slice(0, 2).map((temple) => (
            <Link
              key={temple.id}
              href={`/temples/${temple.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-1.5"
            >
              <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
                {temple.location.city}, {temple.location.state}
              </p>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(temple.name, "hi")}
              </h3>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(temple.summary, "hi")}
              </p>
            </Link>
          ))}
          {saints.slice(0, 1).map((saint) => (
            <Link
              key={saint.id}
              href={`/saints/${saint.slug}`}
              className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow space-y-1.5 sm:col-span-2"
            >
              <p className="text-xs" style={{ color: "var(--accent-kumkum)" }}>
                मनोहर संग्रह • {getLocalizedText(saint.era, "hi")}
              </p>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(saint.name, "hi")}
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(saint.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
