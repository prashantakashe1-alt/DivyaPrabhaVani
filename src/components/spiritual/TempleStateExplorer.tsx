"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Compass } from "lucide-react";
import { getLocalizedText, type Temple } from "@/lib/schemas/spiritual";

interface RegionBucket {
  id: string;
  label: string;
  states: string[];
}

const INDIA_REGIONS: RegionBucket[] = [
  { id: "north", label: "उत्तर भारत", states: ["उत्तराखंड", "उत्तर प्रदेश", "हिमाचल प्रदेश", "जम्मू एवं कश्मीर", "पंजाब", "हरियाणा", "दिल्ली"] },
  { id: "west", label: "पश्चिम भारत", states: ["महाराष्ट्र", "गुजरात", "राजस्थान", "गोवा"] },
  { id: "south", label: "दक्षिण भारत", states: ["तमिलनाडु", "कर्नाटक", "आंध्र प्रदेश", "तेलंगाना", "केरल"] },
  { id: "east", label: "पूर्व एवं मध्य भारत", states: ["ओडिशा", "पश्चिम बंगाल", "बिहार", "झारखंड", "असम", "मध्य प्रदेश", "छत्तीसगढ़"] },
];

export function TempleStateExplorer({ temples }: { temples: Temple[] }) {
  const [selectedState, setSelectedState] = useState<string>("all");

  const stateCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of temples) {
      map.set(t.location.state, (map.get(t.location.state) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [temples]);

  const filtered = useMemo(() => {
    if (selectedState === "all") return temples;
    return temples.filter((t) => t.location.state === selectedState);
  }, [temples, selectedState]);

  return (
    <div className="space-y-6">
      {/* Pan-India Regional & State Selector Card */}
      <section className="rounded-3xl p-5 sm:p-6 sandal-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
            <h2 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              भारत के राज्यवार पावन तीर्थ (State-wise India Explorer)
            </h2>
          </div>
          <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {stateCounts.length} राज्य • {temples.length} पावन तीर्थ
          </span>
        </div>

        {/* Regional Map Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          {INDIA_REGIONS.map((region) => {
            const activeStates = region.states.filter((s) =>
              stateCounts.some(([st]) => st === s)
            );
            return (
              <div key={region.id} className="rounded-2xl p-3 pothi-card space-y-1.5">
                <p className="font-semibold text-[11px]" style={{ color: "var(--accent-brass)" }}>
                  {region.label}
                </p>
                {activeStates.length === 0 ? (
                  <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    शीघ्र जुड़ रहे हैं
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {activeStates.map((st) => {
                      const active = selectedState === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setSelectedState(active ? "all" : st)}
                          className="px-2 py-0.5 rounded-full text-[11px] border cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-parchment)",
                            color: active ? "#FAF6EE" : "var(--ink-primary)",
                            borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                          }}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick State Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedState("all")}
            className="px-3.5 py-1.5 rounded-full text-xs border cursor-pointer"
            style={{
              backgroundColor: selectedState === "all" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
              color: selectedState === "all" ? "#FAF6EE" : "var(--ink-secondary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            संपूर्ण भारत ({temples.length})
          </button>
          {stateCounts.map(([state, count]) => (
            <button
              key={state}
              type="button"
              onClick={() => setSelectedState(state)}
              className="px-3.5 py-1.5 rounded-full text-xs border cursor-pointer"
              style={{
                backgroundColor: selectedState === state ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                color: selectedState === state ? "#FAF6EE" : "var(--ink-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {state} ({count})
            </button>
          ))}
        </div>
      </section>

      {/* Filtered Temple Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((temple) => (
          <Link
            key={temple.id}
            href={`/temples/${temple.slug}`}
            className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2.5"
          >
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--accent-brass)" }}>
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                {temple.location.city}, {temple.location.state}
              </span>
            </div>
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              {getLocalizedText(temple.name, "hi")}
            </h2>
            <p className="text-xs sm:text-sm line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
              {getLocalizedText(temple.summary, "hi")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
