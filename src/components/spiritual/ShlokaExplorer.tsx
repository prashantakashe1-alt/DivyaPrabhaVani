"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DAILY_SHLOKAS } from "@/lib/seed/daily-shlokas";

export function ShlokaExplorer() {
  const [index, setIndex] = useState<number>(0);
  const [showAll, setShowAll] = useState<boolean>(false);

  const entry = DAILY_SHLOKAS[index] || DAILY_SHLOKAS[0];

  return (
    <section id="shloka-sangrah" className="space-y-4 scroll-mt-20">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            आज का मंत्र • पावन श्लोक संग्रह
          </h2>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            उपनिषद, गीता, वेद एवं संतों के {DAILY_SHLOKAS.length} चुनिंदा श्लोक और सरल हिंदी भावार्थ
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="text-xs font-medium underline underline-offset-4 cursor-pointer"
          style={{ color: "var(--accent-kumkum)" }}
        >
          {showAll ? "संक्षिप्त दृश्य" : `सभी ${DAILY_SHLOKAS.length} श्लोक देखें`}
        </button>
      </div>

      {!showAll ? (
        <div className="rounded-2xl p-5 sm:p-6 pothi-card space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--accent-brass)" }}>
              श्लोक {index + 1} / {DAILY_SHLOKAS.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setIndex((i) => (i - 1 + DAILY_SHLOKAS.length) % DAILY_SHLOKAS.length)
                }
                className="p-1.5 rounded-full border cursor-pointer"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="पिछला श्लोक"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % DAILY_SHLOKAS.length)}
                className="p-1.5 rounded-full border cursor-pointer"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="अगला श्लोक"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p
            className="verse-text text-xl sm:text-2xl text-center"
            style={{ color: "var(--accent-kumkum)" }}
          >
            {entry.original}
          </p>
          {entry.pronunciationHint && (
            <p
              className="text-center text-xs sm:text-sm px-3 py-1 rounded-xl mx-auto w-fit"
              style={{
                backgroundColor: "var(--bg-surface)",
                color: "var(--ink-secondary)",
              }}
            >
              <strong style={{ color: "var(--accent-brass)" }}>पठन-सहायता: </strong>
              {entry.pronunciationHint}
            </p>
          )}
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-primary)" }}>
            <strong style={{ color: "var(--accent-brass)" }}>भावार्थ: </strong>
            {entry.meaning}
          </p>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
            {entry.reflection}
          </p>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            — {entry.source}
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {DAILY_SHLOKAS.map((shloka) => (
            <div key={shloka.id} className="rounded-2xl p-5 pothi-card space-y-2.5">
              <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
                श्लोक {shloka.id} • {shloka.source}
              </p>
              <p className="verse-text text-lg" style={{ color: "var(--accent-kumkum)" }}>
                {shloka.original}
              </p>
              {shloka.pronunciationHint && (
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  <strong style={{ color: "var(--accent-brass)" }}>पठन-सहायता: </strong>
                  {shloka.pronunciationHint}
                </p>
              )}
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {shloka.meaning}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
