import Link from "next/link";
import {
  Flame,
  ScrollText,
  Sun,
  Landmark,
  Sparkles,
  Compass,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import {
  getActiveModules,
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
  getTodayDailyFeed,
} from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

export const revalidate = 300; // ISR: 5-minute cache for instant mobile load & minimal Firestore reads

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  flame: Flame,
  scroll: ScrollText,
  sun: Sun,
  landmark: Landmark,
  sparkles: Sparkles,
  compass: Compass,
};

function getModuleHref(slug: string): string {
  if (slug === "temples") return "/temples";
  if (slug === "saints") return "/saints";
  return `/library?module=${slug}`;
}

export default async function HomePage() {
  const [daily, modules, contents, temples, saints] = await Promise.all([
    getTodayDailyFeed(),
    getActiveModules(),
    getPublishedContents(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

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
          आज का पावन श्लोक • तीर्थवाणी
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

      {/* Active Modules Grid (CMS Driven) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              आध्यात्मिक विषय
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              बिना लॉगिन के शुद्ध हिंदी में पढ़ें
            </p>
          </div>
          <Link
            href="/library"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी देखें →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {modules.map((mod) => {
            const Icon = ICON_MAP[mod.icon] || BookOpen;
            return (
              <Link
                key={mod.id}
                href={getModuleHref(mod.slug)}
                className="rounded-2xl p-4 pothi-card hover:shadow-sm transition-shadow flex flex-col gap-2"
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
                <h3 className="font-pothi text-lg leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(mod.title, "hi")}
                </h3>
                <p className="text-xs line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                  {getLocalizedText(mod.description, "hi")}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Devotional Texts */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          प्रमुख दैनिक पाठ
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {contents.map((item) => (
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

      {/* Temples & Saints Heritage */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              पावन तीर्थ एवं संत परंपरा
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
            सभी तीर्थ →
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
                संत परंपरा • {getLocalizedText(saint.era, "hi")}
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
