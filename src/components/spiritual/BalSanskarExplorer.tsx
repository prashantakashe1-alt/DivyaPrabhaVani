"use client";

import { useMemo, useState } from "react";
import { BookOpen, Sparkles, Heart, Sun, Award, Search, ChevronDown, ChevronUp } from "lucide-react";
import { BalSanskarQuiz } from "@/components/spiritual/BalSanskarQuiz";
import {
  BAL_SANSKAR_ITEMS,
  BAL_SANSKAR_SUBSECTIONS,
  type BalSanskarItem,
  type BalSanskarSubSectionId,
} from "@/lib/seed/bal-sanskar-data";

type ActiveTabId = BalSanskarSubSectionId | "quiz" | "all";

const SECTION_ICONS: Record<BalSanskarSubSectionId, typeof BookOpen> = {
  shlokas: BookOpen,
  sadgun: Heart,
  katha: Sparkles,
  parva: Sun,
};

export function BalSanskarExplorer() {
  const [activeSub, setActiveSub] = useState<ActiveTabId>("all");
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "bs-shloka-1": true,
  });
  const [expandAll, setExpandAll] = useState(false);

  const normalizedQuery = query.replace(/[\u200C\u200D]/g, "").trim().toLowerCase();

  const filteredBySub = useMemo(() => {
    const clean = (s?: string) => (s ?? "").replace(/[\u200C\u200D]/g, "").toLowerCase();
    const matches = (item: BalSanskarItem) => {
      if (!normalizedQuery) return true;
      return (
        clean(item.title).includes(normalizedQuery) ||
        clean(item.summary).includes(normalizedQuery) ||
        clean(item.body).includes(normalizedQuery) ||
        clean(item.practiceOrLesson).includes(normalizedQuery) ||
        clean(item.sanskrit).includes(normalizedQuery)
      );
    };

    return BAL_SANSKAR_SUBSECTIONS.filter(
      (sub) => activeSub === "all" || sub.id === activeSub
    )
      .map((sub) => ({
        meta: sub,
        items: BAL_SANSKAR_ITEMS.filter((it) => it.subSection === sub.id && matches(it)),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeSub, normalizedQuery]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    const updated: Record<string, boolean> = {};
    for (const item of BAL_SANSKAR_ITEMS) {
      updated[item.id] = next;
    }
    setExpandedIds(updated);
  };

  return (
    <div className="space-y-6">
      {/* 5 Sub-section Quick Cards (4 Lesson Pillars + 1 Interactive Quiz Game) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" role="tablist" aria-label="बाल संस्कार उप-विभाग">
        {BAL_SANSKAR_SUBSECTIONS.map((sub) => {
          const Icon = SECTION_ICONS[sub.id];
          const isSelected = activeSub === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveSub(isSelected ? "all" : sub.id)}
              className="rounded-2xl p-3.5 text-left transition-all border cursor-pointer flex flex-col justify-between gap-2"
              style={{
                backgroundColor: isSelected ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                borderColor: isSelected ? "var(--accent-kumkum)" : "var(--border-subtle)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: isSelected ? "var(--accent-kumkum)" : "var(--accent-brass)",
                  }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-medium" style={{ color: "var(--accent-brass)" }}>
                  १० पाठ
                </span>
              </div>
              <div>
                <p className="font-pothi text-base leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {sub.shortTitle}
                </p>
                <p className="text-[11px] mt-0.5 line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                  {sub.badge}
                </p>
              </div>
            </button>
          );
        })}

        {/* 5th Sub-section Card: Quiz Game */}
        <button
          type="button"
          role="tab"
          aria-selected={activeSub === "quiz"}
          onClick={() => setActiveSub(activeSub === "quiz" ? "all" : "quiz")}
          className="col-span-2 lg:col-span-1 rounded-2xl p-3.5 text-left transition-all border cursor-pointer flex flex-col justify-between gap-2"
          style={{
            backgroundColor: activeSub === "quiz" ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
            borderColor: activeSub === "quiz" ? "var(--accent-kumkum)" : "var(--border-subtle)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--bg-surface)",
                color: activeSub === "quiz" ? "var(--accent-kumkum)" : "var(--accent-brass)",
              }}
            >
              <Award className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-medium" style={{ color: "var(--accent-kumkum)" }}>
              ३० प्रश्न · खेल
            </span>
          </div>
          <div>
            <p className="font-pothi text-base leading-snug" style={{ color: "var(--ink-primary)" }}>
              प्रश्नोत्तरी खेल
            </p>
            <p className="text-[11px] mt-0.5 line-clamp-2" style={{ color: "var(--ink-muted)" }}>
              उप-विभाग ५ · क्विज़ गेम
            </p>
          </div>
        </button>
      </div>

      {/* Filter + Search + Expand All Controls (shown when viewing lesson pillars) */}
      {activeSub !== "quiz" ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--ink-muted)" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="श्लोक, आदत, कथा या पर्व खोजें (उदा. ध्रुव, दीपावली, भोजन, सत्य)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-primary)",
              }}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeSub !== "all" && (
              <button
                type="button"
                onClick={() => setActiveSub("all")}
                className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--accent-kumkum)",
                }}
              >
                सभी ४० पाठ + क्विज़ देखें
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleAll}
              className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{expandAll ? "संक्षिप्त करें" : "सभी विस्तार से पढ़ें"}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setActiveSub("all")}
            className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-kumkum)",
            }}
          >
            सभी ४० पाठ व क्विज़ देखें
          </button>
        </div>
      )}

      {/* Grouped Reading Sub-sections */}
      {activeSub !== "quiz" && (
        filteredBySub.length === 0 ? (
          <div className="pothi-card rounded-2xl p-8 text-center space-y-2">
            <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              कोई मिलता हुआ पाठ नहीं मिला।
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveSub("all");
              }}
              className="text-xs underline cursor-pointer"
              style={{ color: "var(--accent-kumkum)" }}
            >
              सभी ४० बाल संस्कार पाठ दिखाएँ
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredBySub.map(({ meta, items }) => (
              <section key={meta.id} id={meta.id} className="space-y-4">
                <div className="border-b pb-2.5 flex flex-wrap items-end justify-between gap-2" style={{ borderColor: "var(--border-subtle)" }}>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-medium" style={{ color: "var(--accent-brass)" }}>
                      {meta.badge}
                    </p>
                    <h2 className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--ink-primary)" }}>
                      {meta.title}
                    </h2>
                    <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                      {meta.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {items.map((item) => {
                    const isOpen = Boolean(expandedIds[item.id]);
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl p-5 pothi-card flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              className="px-2.5 py-0.5 rounded-full font-medium"
                              style={{
                                backgroundColor: "var(--bg-surface)",
                                color: "var(--accent-brass)",
                              }}
                            >
                              {item.order}. {item.badge}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleItem(item.id)}
                              aria-expanded={isOpen}
                              className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer hover:underline"
                              style={{ color: "var(--accent-kumkum)" }}
                            >
                              <span>{isOpen ? "कम दिखाएँ" : "पूरा पढ़ें"}</span>
                              {isOpen ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <h3 className="font-pothi text-xl leading-snug" style={{ color: "var(--ink-primary)" }}>
                            {item.title}
                          </h3>

                          {item.sanskrit && (
                            <div
                              className="rounded-xl p-3.5 border text-center"
                              style={{
                                backgroundColor: "var(--bg-surface)",
                                borderColor: "var(--border-subtle)",
                              }}
                            >
                              <p
                                className="font-pothi text-base sm:text-lg leading-loose whitespace-pre-line"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                {item.sanskrit}
                              </p>
                              {item.pronunciationHint && (
                                <p className="text-[11px] mt-1.5" style={{ color: "var(--ink-muted)" }}>
                                  पठन-सहायता: {item.pronunciationHint}
                                </p>
                              )}
                            </div>
                          )}

                          <p className="text-sm leading-relaxed text-justify" style={{ color: "var(--ink-secondary)" }}>
                            {item.summary}
                          </p>

                          {isOpen && (
                            <div
                              className="pt-3 border-t space-y-2.5 text-sm"
                              style={{ borderColor: "var(--border-subtle)" }}
                            >
                              <p className="leading-relaxed text-justify" style={{ color: "var(--ink-primary)" }}>
                                {item.body}
                              </p>
                              <div
                                className="rounded-xl p-3 sandal-surface text-xs sm:text-sm text-justify"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                <span className="font-semibold" style={{ color: "var(--accent-kumkum)" }}>
                                  {item.practiceLabel}{" "}
                                </span>
                                <span>{item.practiceOrLesson}</span>
                              </div>
                              <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                                स्रोत: {item.source}
                              </p>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )
      )}

      {/* 5th Sub-section: Interactive KBC-style Quiz Game */}
      {(activeSub === "quiz" || (activeSub === "all" && !normalizedQuery)) && (
        <BalSanskarQuiz />
      )}
    </div>
  );
}
