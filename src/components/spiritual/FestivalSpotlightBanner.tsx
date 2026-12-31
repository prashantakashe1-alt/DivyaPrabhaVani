"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getActiveFestivalForDate,
  type FestivalSpotlightConfig,
} from "@/lib/seed/festival-spotlight";

/**
 * Date-Aware Homepage Festival / Jayanti Spotlight Banner.
 * Automatically appears ONLY during an active festival's IST date window
 * in `FESTIVAL_SPOTLIGHT_ARCHIVE`, and stays hidden on normal days.
 */
export function FestivalSpotlightBanner() {
  const [festival, setFestival] = useState<FestivalSpotlightConfig | null>(null);

  useEffect(() => {
    setFestival(getActiveFestivalForDate());
  }, []);

  if (!festival) return null;

  return (
    <section
      aria-label={festival.badge}
      className="rounded-2xl overflow-hidden pothi-card border"
      style={{ borderColor: "var(--accent-brass)" }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[260px_1fr] items-center">
        <Link
          href={festival.href}
          className="block w-full h-full flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: "var(--bg-parchment)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={festival.image}
            alt={festival.imageAlt}
            className="w-full h-auto max-h-56 sm:max-h-48 object-contain block"
          />
        </Link>
        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
              }}
            >
              ✦ {festival.badge}
            </span>
            <span className="text-[11px] font-medium" style={{ color: "var(--accent-brass)" }}>
              {festival.dateLabel}
            </span>
          </div>
          <h2 className="font-pothi text-xl sm:text-2xl leading-snug" style={{ color: "var(--ink-primary)" }}>
            {festival.title}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {festival.subtitle}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <Link
              href={festival.href}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
              }}
            >
              <span>{festival.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/mantra-card"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-opacity hover:opacity-95"
              style={{
                backgroundColor: "#16803C",
                color: "#FFFFFF",
              }}
            >
              <span>🎉 अपने नाम से उत्सव कार्ड भेजें</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
