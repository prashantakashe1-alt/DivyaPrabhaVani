"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import indiaMap from "@svg-maps/india";
import { MapPin, Compass, RotateCcw } from "lucide-react";
import { getLocalizedText, type Temple } from "@/lib/schemas/spiritual";

/** Maps @svg-maps/india state IDs to canonical Hindi state names used in Firestore */
const STATE_ID_TO_HI: Record<string, string> = {
  ap: "आंध्र प्रदेश",
  ar: "अरुणाचल प्रदेश",
  as: "असम",
  br: "बिहार",
  ch: "चंडीगढ़",
  ct: "छत्तीसगढ़",
  dl: "दिल्ली",
  ga: "गोवा",
  gj: "गुजरात",
  hr: "हरियाणा",
  hp: "हिमाचल प्रदेश",
  jk: "जम्मू एवं कश्मीर",
  jh: "झारखंड",
  ka: "कर्नाटक",
  kl: "केरल",
  mp: "मध्य प्रदेश",
  mh: "महाराष्ट्र",
  mn: "मणिपुर",
  ml: "मेघालय",
  mz: "मिजोरम",
  nl: "नागालैंड",
  or: "ओडिशा",
  pb: "पंजाब",
  rj: "राजस्थान",
  sk: "सिक्किम",
  tn: "तमिलनाडु",
  tg: "तेलंगाना",
  tr: "त्रिपुरा",
  up: "उत्तर प्रदेश",
  ut: "उत्तराखंड",
  wb: "पश्चिम बंगाल",
};

type CircuitKey =
  | "all"
  | "jyotirlinga"
  | "ashtavinayak"
  | "chardham"
  | "shaktipeeth"
  | "sant_bhakti";

const CIRCUITS: { id: CircuitKey; label: string; slugs?: Set<string> }[] = [
  { id: "all", label: "संपूर्ण भारत" },
  {
    id: "jyotirlinga",
    label: "द्वादश ज्योतिर्लिंग",
    slugs: new Set([
      "somnath",
      "srisailam-mallikarjuna",
      "mahakaleshwar-ujjain",
      "omkareshwar-mp",
      "kedarnath",
      "bhimashankar",
      "kashi-vishwanath",
      "trimbakeshwar",
      "baidyanath-deoghar",
      "nageshwar-dwarka",
      "rameshwaram",
      "grishneshwar-ellora",
    ]),
  },
  {
    id: "ashtavinayak",
    label: "अष्टविनायक (महाराष्ट्र)",
    slugs: new Set([
      "ashtavinayak-morgaon",
      "ashtavinayak-siddhatek",
      "ashtavinayak-pali",
      "ashtavinayak-mahad",
      "ashtavinayak-theur",
      "ashtavinayak-lenyadri",
      "ashtavinayak-ozar",
      "ashtavinayak-ranjangaon",
    ]),
  },
  {
    id: "chardham",
    label: "चारधाम",
    slugs: new Set(["badrinath", "dwarkadhish-dwarka", "jagannath-puri", "rameshwaram"]),
  },
  {
    id: "shaktipeeth",
    label: "शक्तिपीठ",
    slugs: new Set(["kamakhya-guwahati", "ambaji-gujarat", "srisailam-mallikarjuna", "baidyanath-deoghar"]),
  },
  {
    id: "sant_bhakti",
    label: "संत एवं भक्ति धाम",
    slugs: new Set([
      "gajanan-maharaj-shegaon",
      "vitthal-rukmini-pandharpur",
      "shirdi-saibaba",
      "kudalasangama",
      "udupi-shri-krishna",
      "sringeri-sharada-peetham",
      "ayodhya-ram-mandir",
      "mathura-vrindavan",
      "shrinathji-nathdwara",
      "khatu-shyam-ji",
      "haridwar-har-ki-pauri",
    ]),
  },
];

export function TempleStateExplorer({ temples }: { temples: Temple[] }) {
  const [selectedCircuit, setSelectedCircuit] = useState<CircuitKey>("all");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [hoveredStateHi, setHoveredStateHi] = useState<string | null>(null);

  // Hydrate initial circuit/state from URL query params for deep-linking
  // e.g. /temples?circuit=ashtavinayak or /temples?circuit=jyotirlinga or /temples?state=mh
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const circuitParam = params.get("circuit") as CircuitKey | null;
    if (circuitParam && CIRCUITS.some((c) => c.id === circuitParam)) {
      setSelectedCircuit(circuitParam);
    }
    const stateParam = params.get("state");
    if (stateParam) {
      const mapped = STATE_ID_TO_HI[stateParam.toLowerCase()] || stateParam;
      setSelectedState(mapped);
    }
  }, []);

  // Keep URL synced with active circuit & state for instant copy/share deep links
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedCircuit !== "all") params.set("circuit", selectedCircuit);
    if (selectedState !== "all") {
      const code = Object.entries(STATE_ID_TO_HI).find(([, hi]) => hi === selectedState)?.[0];
      params.set("state", code || selectedState);
    }
    const qs = params.toString();
    const targetUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", targetUrl);
  }, [selectedCircuit, selectedState]);

  // Filter first by Sacred Circuit
  const circuitTemples = useMemo(() => {
    const circuit = CIRCUITS.find((c) => c.id === selectedCircuit);
    if (!circuit || !circuit.slugs) return temples;
    return temples.filter((t) => circuit.slugs!.has(t.slug));
  }, [temples, selectedCircuit]);

  // Count temples per state for the active circuit
  const stateCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of circuitTemples) {
      map.set(t.location.state, (map.get(t.location.state) || 0) + 1);
    }
    return map;
  }, [circuitTemples]);

  const sortedStates = useMemo(
    () => Array.from(stateCountMap.entries()).sort((a, b) => b[1] - a[1]),
    [stateCountMap]
  );

  // Final filtered temples
  const visibleTemples = useMemo(() => {
    if (selectedState === "all") return circuitTemples;
    return circuitTemples.filter((t) => t.location.state === selectedState);
  }, [circuitTemples, selectedState]);

  const handleCircuitChange = (id: CircuitKey) => {
    setSelectedCircuit(id);
    setSelectedState("all");
  };

  return (
    <div className="space-y-6">
      {/* Sacred Circuit Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {CIRCUITS.map((circuit) => {
          const active = selectedCircuit === circuit.id;
          const count = circuit.slugs
            ? temples.filter((t) => circuit.slugs!.has(t.slug)).length
            : temples.length;
          return (
            <button
              key={circuit.id}
              type="button"
              onClick={() => handleCircuitChange(circuit.id)}
              className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm border cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                color: active ? "#FAF6EE" : "var(--ink-secondary)",
                borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                fontWeight: active ? 600 : 400,
              }}
            >
              {circuit.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Interactive India Map + State Selector Panel */}
      <section className="rounded-3xl p-4 sm:p-6 sandal-surface grid gap-6 md:grid-cols-[1.15fr_1fr] items-center">
        {/* Left: Interactive India SVG Map */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--ink-primary)" }}>
              <Compass className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
              <span>भारत मानचित्र (किसी भी राज्य पर टैप करें)</span>
            </span>
            <span style={{ color: "var(--accent-kumkum)" }} className="font-medium min-h-4">
              {hoveredStateHi
                ? `${hoveredStateHi} (${stateCountMap.get(hoveredStateHi) || 0})`
                : selectedState !== "all"
                ? `${selectedState} (${stateCountMap.get(selectedState) || 0})`
                : ""}
            </span>
          </div>

          <div
            className="rounded-2xl p-3 pothi-card flex items-center justify-center"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <svg
              viewBox={indiaMap.viewBox}
              className="w-full max-w-[360px] h-auto select-none"
              role="img"
              aria-label="भारत के राज्यवार पावन तीर्थ मानचित्र"
            >
              {indiaMap.locations.map((loc) => {
                const stateHi = STATE_ID_TO_HI[loc.id] || loc.name;
                const count = stateCountMap.get(stateHi) || 0;
                const isSelected = selectedState === stateHi;
                const isHovered = hoveredStateHi === stateHi;

                let fill = "#F4ECDC"; // Soft parchment for states with 0 items
                if (isSelected) {
                  fill = "#8E281B"; // Sacred kumkum for selected state
                } else if (count > 0) {
                  fill = isHovered ? "#C48A2B" : "#E5C37C"; // Temple brass for states with temples
                } else if (isHovered) {
                  fill = "#EADEC7";
                }

                return (
                  <path
                    key={loc.id}
                    d={loc.path}
                    fill={fill}
                    stroke="#8C6D46"
                    strokeWidth={isSelected ? 1.4 : 0.75}
                    className={count > 0 ? "cursor-pointer transition-colors duration-150" : "transition-colors duration-150"}
                    onMouseEnter={() => setHoveredStateHi(stateHi)}
                    onMouseLeave={() => setHoveredStateHi(null)}
                    onClick={() => {
                      if (count > 0) {
                        setSelectedState(isSelected ? "all" : stateHi);
                      }
                    }}
                  >
                    <title>
                      {stateHi} — {count > 0 ? `${count} पावन तीर्थ` : "शीघ्र जुड़ेंगे"}
                    </title>
                  </path>
                );
              })}
            </svg>
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] pt-1" style={{ color: "var(--ink-muted)" }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border" style={{ backgroundColor: "#E5C37C", borderColor: "#8C6D46" }} />
              तीर्थ उपलब्ध
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border" style={{ backgroundColor: "#8E281B", borderColor: "#8C6D46" }} />
              चयनित राज्य
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border" style={{ backgroundColor: "#F4ECDC", borderColor: "#8C6D46" }} />
              शीघ्र जुड़ेंगे
            </span>
          </div>
        </div>

        {/* Right: Finger-Friendly State Pills & Active Summary */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              राज्य चुनें ({sortedStates.length} राज्य • {circuitTemples.length} तीर्थ)
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
              मानचित्र अथवा नीचे दिए राज्यों में से किसी पर भी टैप कर उस राज्य के प्रमुख मंदिर देखें।
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedState("all")}
              className="px-3 py-1.5 rounded-full text-xs border cursor-pointer"
              style={{
                backgroundColor: selectedState === "all" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                color: selectedState === "all" ? "#FAF6EE" : "var(--ink-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              सभी राज्य ({circuitTemples.length})
            </button>

            {sortedStates.map(([state, count]) => {
              const active = selectedState === state;
              return (
                <button
                  key={state}
                  type="button"
                  onClick={() => setSelectedState(active ? "all" : state)}
                  onMouseEnter={() => setHoveredStateHi(state)}
                  onMouseLeave={() => setHoveredStateHi(null)}
                  className="px-3 py-1.5 rounded-full text-xs border cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                    color: active ? "#FAF6EE" : "var(--ink-primary)",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  }}
                >
                  {state} ({count})
                </button>
              );
            })}
          </div>

          {(selectedState !== "all" || selectedCircuit !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSelectedState("all");
                setSelectedCircuit("all");
              }}
              className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4 cursor-pointer"
              style={{ color: "var(--accent-kumkum)" }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>संपूर्ण भारत के सभी {temples.length} तीर्थ देखें</span>
            </button>
          )}
        </div>
      </section>

      {/* Active Section Heading */}
      <div className="flex items-center justify-between">
        <h3 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          {selectedState === "all" ? "संपूर्ण भारत के पावन तीर्थ" : `${selectedState} के पावन तीर्थ`}
          <span className="text-sm font-normal ml-2" style={{ color: "var(--ink-muted)" }}>
            ({visibleTemples.length})
          </span>
        </h3>
      </div>

      {/* Temple Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {visibleTemples.map((temple) => {
          const thumbUrl = temple.heroImage?.externalUrl || temple.heroImage?.publicPath;
          return (
            <Link
              key={temple.id}
              href={`/temples/${temple.slug}`}
              className="group rounded-2xl overflow-hidden pothi-card hover:shadow-sm transition-shadow flex flex-col"
            >
              {thumbUrl && (
                <div
                  className="relative aspect-[16/10] w-full overflow-hidden border-b"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbUrl}
                    alt={temple.heroImage?.alt?.hi || getLocalizedText(temple.name, "hi")}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  {temple.heroImage?.isRealPhoto && (
                    <span
                      className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-medium"
                      style={{
                        backgroundColor: "rgba(250, 246, 238, 0.9)",
                        color: "var(--accent-kumkum)",
                      }}
                    >
                      वास्तविक छायाचित्र
                    </span>
                  )}
                </div>
              )}
              <div className="p-4 sm:p-5 space-y-2 flex-1">
                <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--accent-brass)" }}>
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {temple.location.city}, {temple.location.state}
                  </span>
                </div>
                <h4 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(temple.name, "hi")}
                </h4>
                <p className="text-xs sm:text-sm line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
                  {getLocalizedText(temple.summary, "hi")}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
