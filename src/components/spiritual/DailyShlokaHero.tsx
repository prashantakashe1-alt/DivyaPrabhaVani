"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { DAILY_SHLOKAS } from "@/lib/seed/daily-shlokas";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** Returns deterministic 0-based index for today in Indian Standard Time (Asia/Kolkata) */
function getTodayIstShlokaIndex(): number {
  try {
    const now = new Date();
    const istMs = now.getTime() + (now.getTimezoneOffset() + 330) * 60_000;
    const istDate = new Date(istMs);
    const startOfYear = new Date(istDate.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((istDate.getTime() - startOfYear.getTime()) / 86_400_000);
    return ((dayOfYear % DAILY_SHLOKAS.length) + DAILY_SHLOKAS.length) % DAILY_SHLOKAS.length;
  } catch {
    return 0;
  }
}

export function DailyShlokaHero() {
  // Prerenders entry 0 for static SEO HTML, then silently auto-rotates daily (IST)
  const [index, setIndex] = useState<number>(0);
  const { t } = useLanguage();

  useEffect(() => {
    setIndex(getTodayIstShlokaIndex());
  }, []);

  const entry = DAILY_SHLOKAS[index] || DAILY_SHLOKAS[0];

  return (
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
        {t("todayMantraHeader")}
      </p>

      <p
        className="verse-text text-xl sm:text-2xl max-w-2xl mx-auto"
        style={{ color: "var(--accent-kumkum)" }}
      >
        {entry.original}
      </p>

      {entry.pronunciationHint && (
        <p
          className="text-xs sm:text-sm mt-2.5 inline-block px-3 py-1 rounded-full border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
            color: "var(--ink-secondary)",
          }}
        >
          <strong style={{ color: "var(--accent-brass)" }}>पठन-सहायता: </strong>
          {entry.pronunciationHint}
        </p>
      )}

      <OrnamentDivider symbol="❖" />

      <p
        className="text-sm sm:text-base max-w-xl mx-auto leading-relaxed"
        style={{ color: "var(--ink-primary)" }}
      >
        {entry.meaning}
      </p>
      <p
        className="text-xs sm:text-sm max-w-lg mx-auto mt-2.5"
        style={{ color: "var(--ink-secondary)" }}
      >
        {entry.reflection}
      </p>
      <p className="text-[11px] mt-2" style={{ color: "var(--ink-muted)" }}>
        — {entry.source}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={entry.featuredHref || "/arunodaya"}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "var(--accent-kumkum)",
            color: "#FAF6EE",
          }}
        >
          <BookOpen className="w-4 h-4" />
          <span>{entry.featuredLabel || "आज का पाठ आरंभ करें"}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/arunodaya#shloka-sangrah"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition-opacity hover:opacity-85"
          style={{
            borderColor: "var(--accent-brass)",
            color: "var(--accent-kumkum)",
            backgroundColor: "var(--bg-elevated)",
          }}
        >
          <span>सभी {DAILY_SHLOKAS.length} मंत्र देखें</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
