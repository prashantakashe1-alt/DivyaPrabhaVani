"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface DeityListCardItem {
  id: string;
  slug: string;
  moduleId: string;
  deity?: string;
  titleHi: string;
  summaryHi: string;
  readingTimeMin: number;
  order: number;
}

export interface DeityListSection {
  id: string;
  heading: string;
  subheading?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  ctaLabel: string;
  fallbackBadge: string;
  items: DeityListCardItem[];
}

type DeityGroupId =
  | "all"
  | "kavach"
  | "ganesh"
  | "shiv"
  | "devi"
  | "vishnu-ram-krishna"
  | "hanuman"
  | "datta-swami"
  | "surya-vedic";

interface DeityGroupDef {
  id: Exclude<DeityGroupId, "all" | "kavach">;
  label: string;
  rank: number;
  tokens: string[];
}

function isKavachItem(item: DeityListCardItem): boolean {
  const hay = `${item.slug} ${item.titleHi}`.toLowerCase();
  return hay.includes("kavach") || hay.includes("कवच") || hay.includes("ram-raksha") || hay.includes("राम रक्षा");
}

/**
 * Traditional Pooja / Panchayatan Order (श्री गणेश प्रथम पूज्य)
 */
const DEITY_GROUPS: DeityGroupDef[] = [
  {
    id: "ganesh",
    label: "श्री गणेश",
    rank: 1,
    tokens: ["गणेश", "गणपति", "विनायक", "ganesh", "ganapati", "sukhkarta"],
  },
  {
    id: "shiv",
    label: "भगवान शिव",
    rank: 2,
    tokens: ["शिव", "महादेव", "शंकर", "रुद्र", "मृत्युंजय", "shiv", "shankar", "mahamrityunjaya"],
  },
  {
    id: "devi",
    label: "माँ शक्ति / लक्ष्मी",
    rank: 3,
    tokens: [
      "दुर्गा",
      "अम्बे",
      "अंबा",
      "चंडी",
      "कामाख्या",
      "लक्ष्मी",
      "महालक्ष्मी",
      "गौरी",
      "सरस्वती",
      "देवी",
      "भवानी",
      "durga",
      "lakshmi",
      "gauri",
      "saraswati",
      "kamakhya",
    ],
  },
  {
    id: "vishnu-ram-krishna",
    label: "श्री राम / कृष्ण / विष्णु",
    rank: 4,
    tokens: [
      "राम",
      "रामायण",
      "विष्णु",
      "नारायण",
      "जगदीश",
      "कृष्ण",
      "गीता",
      "ram",
      "ramayan",
      "vishnu",
      "jagdish",
      "krishna",
      "gita",
    ],
  },
  {
    id: "hanuman",
    label: "श्री हनुमान",
    rank: 5,
    tokens: ["हनुमान", "बजरंग", "मारुति", "सुंदरकांड", "hanuman", "bajrang", "maruti", "sundarkand"],
  },
  {
    id: "datta-swami",
    label: "श्री दत्त / स्वामी समर्थ",
    rank: 6,
    tokens: ["दत्त", "दत्तात्रेय", "गुरुदत्त", "स्वामी समर्थ", "datta", "swami-samarth"],
  },
  {
    id: "surya-vedic",
    label: "श्री सूर्य / वैदिक",
    rank: 7,
    tokens: ["सूर्य", "आदित्य", "गायत्री", "शांति", "कुबेर", "संध्या", "surya", "aditya", "gayatri", "shanti", "kuber"],
  },
];

function classifyDeityGroup(item: DeityListCardItem): DeityGroupDef {
  const hay = `${item.deity || ""} ${item.titleHi} ${item.slug}`.toLowerCase();
  for (const grp of DEITY_GROUPS) {
    if (grp.tokens.some((tok) => hay.includes(tok))) {
      return grp;
    }
  }
  return DEITY_GROUPS[DEITY_GROUPS.length - 1];
}

function sortByTraditionalDeityOrder(items: DeityListCardItem[]): DeityListCardItem[] {
  return [...items].sort((a, b) => {
    const ga = classifyDeityGroup(a).rank;
    const gb = classifyDeityGroup(b).rank;
    if (ga !== gb) return ga - gb;
    return a.order - b.order;
  });
}

const VALID_DEITY_GROUPS = new Set<DeityGroupId>([
  "all",
  "kavach",
  "ganesh",
  "shiv",
  "devi",
  "vishnu-ram-krishna",
  "hanuman",
  "datta-swami",
  "surya-vedic",
]);

export function DeityFilteredContentList({ sections }: { sections: DeityListSection[] }) {
  const [selectedDeity, setSelectedDeity] = useState<DeityGroupId>("all");

  // Restore active filter from URL (?deity=kavach, ?deity=hanuman, etc.) on mount & browser back
  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const param = new URLSearchParams(window.location.search).get("deity") as DeityGroupId | null;
        if (param && VALID_DEITY_GROUPS.has(param)) {
          setSelectedDeity(param);
        } else {
          setSelectedDeity("all");
        }
      } catch {
        // ignore
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const selectFilter = (next: DeityGroupId) => {
    setSelectedDeity(next);
    try {
      const url = new URL(window.location.href);
      if (next === "all") {
        url.searchParams.delete("deity");
      } else {
        url.searchParams.set("deity", next);
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore
    }
  };

  // Compute deity counts + Kavach collection count across all sections on this page
  const { totalCount, kavachCount, availableChips } = useMemo(() => {
    const allItems = sections.flatMap((s) => s.items);
    const counts = new Map<Exclude<DeityGroupId, "all" | "kavach">, number>();
    let kCount = 0;
    for (const item of allItems) {
      if (isKavachItem(item)) kCount += 1;
      const grp = classifyDeityGroup(item).id;
      counts.set(grp, (counts.get(grp) ?? 0) + 1);
    }
    const chips = DEITY_GROUPS.filter((g) => (counts.get(g.id) ?? 0) > 0).map((g) => ({
      id: g.id,
      label: g.label,
      count: counts.get(g.id) ?? 0,
    }));
    return { totalCount: allItems.length, kavachCount: kCount, availableChips: chips };
  }, [sections]);

  const filteredSections = useMemo(() => {
    return sections
      .map((sec) => {
        const sorted = sortByTraditionalDeityOrder(sec.items);
        const visible =
          selectedDeity === "all"
            ? sorted
            : selectedDeity === "kavach"
              ? sorted.filter(isKavachItem)
              : sorted.filter((it) => classifyDeityGroup(it).id === selectedDeity);
        return { ...sec, items: visible };
      })
      .filter((sec) => sec.items.length > 0);
  }, [sections, selectedDeity]);

  return (
    <div className="space-y-8">
      {/* 1-Tap Deity Filter Chips (Traditional Ganesh-First Order) */}
      <nav aria-label="आराध्य देव अनुसार चुनें" className="space-y-2">
        <p className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
          आराध्य देव अनुसार चुनें (प्रथम पूज्य श्री गणेश क्रम):
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => selectFilter("all")}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
            style={{
              backgroundColor: selectedDeity === "all" ? "var(--accent-kumkum)" : "var(--bg-surface)",
              borderColor: selectedDeity === "all" ? "var(--accent-kumkum)" : "var(--border-subtle)",
              color: selectedDeity === "all" ? "#FAF6EE" : "var(--ink-primary)",
            }}
          >
            सभी ({totalCount})
          </button>
          {kavachCount > 0 && (
            <button
              type="button"
              onClick={() => selectFilter("kavach")}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: selectedDeity === "kavach" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                borderColor: selectedDeity === "kavach" ? "var(--accent-kumkum)" : "var(--accent-brass)",
                color: selectedDeity === "kavach" ? "#FAF6EE" : "var(--accent-kumkum)",
              }}
            >
              ✦ कवच संग्रह ({kavachCount})
            </button>
          )}
          {availableChips.map((chip) => {
            const active = selectedDeity === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => selectFilter(chip.id)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-surface)",
                  borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  color: active ? "#FAF6EE" : "var(--ink-primary)",
                }}
              >
                {chip.label} ({chip.count})
              </button>
            );
          })}
        </div>
      </nav>

      {/* Filtered & Traditionally-Ordered Sections */}
      {filteredSections.map((sec) => (
        <section key={sec.id} className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
                {sec.heading}
              </h2>
              {sec.subheading && (
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {sec.subheading}
                </p>
              )}
            </div>
            {sec.viewAllHref && sec.viewAllLabel && (
              <Link
                href={sec.viewAllHref}
                className="text-xs font-medium hover:underline shrink-0"
                style={{ color: "var(--accent-kumkum)" }}
              >
                {sec.viewAllLabel}
              </Link>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {sec.items.map((item) => (
              <Link
                key={item.id}
                href={`/${item.moduleId}/${item.slug}`}
                className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: "var(--accent-brass)" }}>
                      {item.deity || sec.fallbackBadge}
                    </span>
                    <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट</span>
                  </div>
                  <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                    {item.titleHi}
                  </h3>
                  <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                    {item.summaryHi}
                  </p>
                </div>
                <span
                  className="text-xs font-medium inline-flex items-center gap-1"
                  style={{ color: "var(--accent-kumkum)" }}
                >
                  <span>{sec.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
