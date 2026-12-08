"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { DAILY_SHLOKAS } from "@/lib/seed/daily-shlokas";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

/** Returns deterministic 0-based index for today in Indian Standard Time (Asia/Kolkata) */
function getTodayIstShlokaIndex(): number {
  try {
    const now = new Date();
    // Convert to IST (UTC + 5:30)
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
  // Prerenders entry 0 for static SEO HTML, then seamlessly syncs to today's IST shloka on mount
  const [index, setIndex] = useState<number>(0);

  useEffect(() => {
    setIndex(getTodayIstShlokaIndex());
  }, []);

  const entry = DAILY_SHLOKAS[index] || DAILY_SHLOKAS[0];

  const handlePrev = () => {
    setIndex((i) => (i - 1 + DAILY_SHLOKAS.length) % DAILY_SHLOKAS.length);
  };

  const handleNext = () => {
    setIndex((i) => (i + 1) % DAILY_SHLOKAS.length);
  };

  return (
    <section
      className="rounded-3xl p-6 sm:p-9 text-center relative overflow-hidden border"
      style={{
        background:
          "linear-gradient(160deg, var(--bg-elevated) 0%, var(--bg-surface) 100%)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={handlePrev}
          className="p-1.5 rounded-full border cursor-pointer"
          style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
          aria-label="पिछला श्लोक"
          title="पिछला श्लोक"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <p
          className="text-xs tracking-[0.18em] uppercase"
          style={{ color: "var(--accent-brass)" }}
        >
          आज की प्रभा • श्लोक {index + 1}/{DAILY_SHLOKAS.length}
        </p>

        <button
          type="button"
          onClick={handleNext}
          className="p-1.5 rounded-full border cursor-pointer"
          style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
          aria-label="अगला श्लोक"
          title="अगला श्लोक"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <p
        className="verse-text text-xl sm:text-2xl max-w-2xl mx-auto"
        style={{ color: "var(--accent-kumkum)" }}
      >
        {entry.original}
      </p>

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

      <div className="mt-5">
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
      </div>
    </section>
  );
}
