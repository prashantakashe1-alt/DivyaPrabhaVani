"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import {
  getLocalizedText,
  type ContentItem,
  type Saint,
  type SpiritualModule,
  type Temple,
} from "@/lib/schemas/spiritual";
import {
  buildSearchIndex,
  searchSpiritualEntries,
  type SearchableEntry,
} from "@/lib/search/spiritual-search";
import { useLanguage } from "@/components/providers/LanguageProvider";

const MODULE_LABELS: Record<SearchableEntry["category"], string> = {
  chalisa: "चालीसा",
  stotra: "स्तोत्र",
  aarti: "आरती",
  mantra: "मंत्र",
  temples: "तीर्थप्रभा",
  "manohar-prasang": "मनोहर प्रसंग",
  saints: "संत परंपरा",
};

const QUICK_SUGGESTIONS = [
  { label: "Ganpati", query: "Ganpati" },
  { label: "Hanuman", query: "Hanuman" },
  { label: "Shiv", query: "Shiv" },
  { label: "Aarti", query: "Aarti" },
  { label: "Mantra", query: "Mantra" },
  { label: "Ashtavinayak", query: "Ashtavinayak" },
  { label: "Jyotirling", query: "Jyotirling" },
];

export function LibraryBrowser({
  contents,
  modules,
  temples = [],
  saints = [],
  initialModule = "all",
}: {
  contents: ContentItem[];
  modules: SpiritualModule[];
  temples?: Temple[];
  saints?: Saint[];
  initialModule?: string;
}) {
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialModule);
  const [queryText, setQueryText] = useState<string>("");

  useEffect(() => {
    const mod = searchParams.get("module");
    if (mod) setSelectedCategory(mod);
    const q = searchParams.get("q");
    if (q) setQueryText(q);
  }, [searchParams]);

  // Build unified search index across ALL Chalisas, Stotras, Aartis, Mantras, Prasang, Temples & Saints
  const searchIndex = useMemo(() => {
    const entries: SearchableEntry[] = [];

    for (const item of contents) {
      const cat = (
        ["chalisa", "stotra", "aarti", "mantra", "manohar-prasang"].includes(item.moduleId)
          ? item.moduleId
          : "stotra"
      ) as SearchableEntry["category"];

      const keywords = item.seo?.keywords?.join(" ") ?? "";
      const firstVerse = item.blocks
        .filter((b) => b.type === "verse_block")
        .slice(0, 2)
        .map((b) => (b.type === "verse_block" ? b.originalText : ""))
        .join(" ");

      entries.push({
        id: `content-${item.id}`,
        href: `/${item.moduleId}/${item.slug}`,
        category: cat,
        categoryLabel: MODULE_LABELS[cat],
        titleHi: getLocalizedText(item.title, "hi"),
        titleEn: item.title.en,
        subtitle: item.subtitle ? getLocalizedText(item.subtitle, "hi") : undefined,
        summary: getLocalizedText(item.summary, "hi"),
        badge: item.deity || MODULE_LABELS[cat],
        metaRight: `${item.readingTimeMin} मिनट`,
        rawText: [item.slug, item.deity, item.moduleId, keywords, firstVerse]
          .filter(Boolean)
          .join(" "),
      });
    }

    for (const temple of temples) {
      const deityHi = getLocalizedText(temple.deity, "hi");
      const keywords = temple.seo?.keywords?.join(" ") ?? "";
      entries.push({
        id: `temple-${temple.id}`,
        href: `/temples/${temple.slug}`,
        category: "temples",
        categoryLabel: MODULE_LABELS.temples,
        titleHi: getLocalizedText(temple.name, "hi"),
        titleEn: temple.name.en,
        subtitle: `${temple.location.city}, ${temple.location.state}`,
        summary: getLocalizedText(temple.summary, "hi"),
        badge: `${deityHi} • ${temple.location.state}`,
        metaRight: "तीर्थप्रभा",
        rawText: [
          temple.slug,
          deityHi,
          temple.deity.en,
          temple.location.city,
          temple.location.district,
          temple.location.state,
          keywords,
          "temple mandir tirth dham",
        ]
          .filter(Boolean)
          .join(" "),
      });
    }

    for (const saint of saints) {
      const eraHi = getLocalizedText(saint.era, "hi");
      const keywords = saint.seo?.keywords?.join(" ") ?? "";
      entries.push({
        id: `saint-${saint.id}`,
        href: `/saints/${saint.slug}`,
        category: "saints",
        categoryLabel: MODULE_LABELS.saints,
        titleHi: getLocalizedText(saint.name, "hi"),
        titleEn: saint.name.en,
        subtitle: eraHi,
        summary: getLocalizedText(saint.summary, "hi"),
        badge: eraHi || "संत परंपरा",
        metaRight: "संत परिचय",
        rawText: [saint.slug, eraHi, keywords, "sant saint guru"].filter(Boolean).join(" "),
      });
    }

    return buildSearchIndex(entries);
  }, [contents, temples, saints]);

  const filterPills = useMemo(() => {
    const base: { id: string; label: string }[] = [{ id: "all", label: "सभी" }];
    for (const mod of modules) {
      if (
        ["chalisa", "stotra", "aarti", "mantra", "temples", "manohar-prasang", "saints"].includes(
          mod.slug
        )
      ) {
        base.push({
          id: mod.slug,
          label: MODULE_LABELS[mod.slug as SearchableEntry["category"]] || getLocalizedText(mod.title, "hi"),
        });
      }
    }
    return base;
  }, [modules]);

  // All matches across the whole site for the current query
  const allMatches = useMemo(
    () => searchSpiritualEntries(searchIndex, queryText),
    [searchIndex, queryText]
  );

  // Filtered by selected category pill
  const visibleMatches = useMemo(() => {
    if (selectedCategory === "all") return allMatches;
    return allMatches.filter((item) => item.category === selectedCategory);
  }, [allMatches, selectedCategory]);

  const handleClearSearch = () => {
    setQueryText("");
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-5">
      {/* Dynamic Search Box with X Clear Button */}
      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--ink-muted)" }}
        />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && queryText) {
              handleClearSearch();
            }
          }}
          placeholder={t("searchPlaceholder")}
          aria-label="पाठ, आरती, मंत्र या मंदिर खोजें"
          className="w-full pl-11 pr-11 py-3 rounded-2xl text-sm pothi-card focus:outline-none"
          style={{ color: "var(--ink-primary)" }}
        />
        {queryText.length > 0 && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="खोज साफ़ करें"
            title="खोज रद्द करें"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              color: "var(--ink-secondary)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick English / Hindi dynamic search chips when input is empty */}
      {!queryText.trim() && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span style={{ color: "var(--ink-muted)" }}>{t("quickSearchLabel")}</span>
          {QUICK_SUGGESTIONS.map((chip) => (
            <button
              key={chip.query}
              type="button"
              onClick={() => {
                setQueryText(chip.query);
                setSelectedCategory("all");
              }}
              className="px-2.5 py-1 rounded-full border cursor-pointer transition-colors"
              style={{
                backgroundColor: "var(--bg-parchment)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {filterPills.map((pill) => {
          const isSelected = selectedCategory === pill.id;
          const count =
            pill.id === "all"
              ? allMatches.length
              : allMatches.filter((m) => m.category === pill.id).length;

          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setSelectedCategory(pill.id)}
              className="px-3.5 py-1.5 rounded-full text-xs border cursor-pointer"
              style={{
                backgroundColor: isSelected ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                color: isSelected ? "#FAF6EE" : "var(--ink-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {pill.label}
              {queryText.trim() ? ` (${count})` : ""}
            </button>
          );
        })}
      </div>

      {/* Live Result Summary Bar when searching */}
      {queryText.trim() && (
        <div className="flex items-center justify-between text-xs px-1">
          <span style={{ color: "var(--ink-secondary)" }}>
            “<strong>{queryText.trim()}</strong>” के लिए{" "}
            <strong>{visibleMatches.length}</strong> परिणाम मिले
          </span>
          <button
            type="button"
            onClick={handleClearSearch}
            className="underline underline-offset-2 cursor-pointer"
            style={{ color: "var(--accent-kumkum)" }}
          >
            {t("clearSearchBtn")}
          </button>
        </div>
      )}

      {/* Results Grid */}
      {visibleMatches.length === 0 ? (
        <div
          className="rounded-2xl p-8 text-center pothi-card text-sm space-y-3"
          style={{ color: "var(--ink-muted)" }}
        >
          <p>इस खोज के लिए इस विभाग में कोई परिणाम नहीं मिला।</p>
          {selectedCategory !== "all" && allMatches.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              सभी विभागों में {allMatches.length} परिणाम देखें
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {visibleMatches.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate" style={{ color: "var(--accent-brass)" }}>
                  {item.categoryLabel} • {item.badge}
                </span>
                {item.metaRight && (
                  <span className="shrink-0" style={{ color: "var(--ink-muted)" }}>
                    {item.metaRight}
                  </span>
                )}
              </div>
              <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {item.titleHi}
              </h2>
              <p
                className="text-xs sm:text-sm line-clamp-2"
                style={{ color: "var(--ink-secondary)" }}
              >
                {item.summary}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
