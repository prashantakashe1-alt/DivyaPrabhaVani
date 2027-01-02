"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import {
  getTodayIstKey,
  renderMantraCard,
  resolveDayBundle,
  shareOrDownloadMantraCard,
  type CardLang,
  type CardScheduleFile,
  type DayScheduleEntry,
  type MantraCardItem,
} from "@/lib/cards/mantra-card-canvas";
import { getPublishedDayFromFirestore } from "@/lib/cards/mantra-schedule-store";
import { DAILY_SHLOKAS } from "@/lib/seed/daily-shlokas";

function buildEmergencySchedule(): CardScheduleFile {
  const themes = ["saffron", "sunrise", "lotus"];
  const mantras: MantraCardItem[] = DAILY_SHLOKAS.map((s, idx) => ({
    id: s.id,
    type: "mantra",
    theme: themes[idx % themes.length],
    original: s.original,
    meaning_hi: s.meaning,
    meaning_mr: s.meaning,
    reflection_hi: s.reflection,
    reflection_mr: s.reflection,
    source_hi: s.source,
    source_mr: s.source,
    publicImageUrl: "",
  }));
  const fallbackDeity = mantras[0];
  return {
    version: 3,
    generatedAt: new Date().toISOString(),
    timezone: "Asia/Kolkata",
    readyMonths: [],
    byDate: {},
    evergreenFallback: {
      mantras,
      weekdayDeities: {
        mon: fallbackDeity,
        tue_sat: fallbackDeity,
        wed: fallbackDeity,
      },
    },
  };
}

const STORAGE_LANG_KEY = "dpv_card_lang";
const STORAGE_NAME_KEY = "dpv_card_family_name";

function trackEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", eventName, params);
}

function getCardPillLabel(card: MantraCardItem, idx: number, lang: CardLang): string {
  const isMr = lang === "mr";
  const displayOriginal =
    (isMr ? card.original_mr : card.original_hi) || card.original;
  if (card.type === "festival") {
    const words = displayOriginal.replace(/\n/g, " ").split(/\s+/).filter(Boolean);
    const shortText = words.slice(0, 3).join(" ");
    return `${card.deitySymbol || "🎉"} ${shortText}…`;
  }
  if (card.type === "deity") {
    return `${card.deitySymbol || "🪔"} ${isMr ? card.title_mr || card.badge_mr : card.title_hi || card.badge_hi}`;
  }
  // Show 3 to 4 words of the mantra cleanly (no "Mantra #1/#2/#3")
  const words = displayOriginal.replace(/\n/g, " ").split(/\s+/).filter(Boolean);
  const count = words.slice(0, 4).join(" ").length > 26 ? 3 : 4;
  return `${words.slice(0, count).join(" ")}…`;
}

export function MantraCardStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [schedule, setSchedule] = useState<CardScheduleFile | null>(null);
  const [liveFirestoreDay, setLiveFirestoreDay] = useState<DayScheduleEntry | null>(null);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [lang, setLang] = useState<CardLang>("mr");
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [userName, setUserName] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [busyMode, setBusyMode] = useState<"whatsapp" | "download" | null>(null);

  // Restore saved language and family name from localStorage (Zero Login)
  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (savedLang === "mr" || savedLang === "hi") {
        setLang(savedLang);
      }
      const savedName = window.localStorage.getItem(STORAGE_NAME_KEY);
      if (savedName !== null) {
        setUserName(savedName);
      }
    } catch {
      // ignore storage error
    }
  }, []);

  // Load published day from Firestore (instant CMS updates, 0 CDN delay) + static JSON fallback
  useEffect(() => {
    let active = true;
    const todayKey = getTodayIstKey();

    getPublishedDayFromFirestore(todayKey)
      .then((day) => {
        if (active && day) setLiveFirestoreDay(day);
      })
      .catch(() => {
        // silent fallback to static JSON
      });

    fetch("/data/card-schedule.json", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load card schedule");
        return res.json() as Promise<CardScheduleFile>;
      })
      .then((data) => {
        if (active) setSchedule(data);
      })
      .catch(() => {
        if (active) {
          setSchedule(buildEmergencySchedule());
          trackEvent("card_emergency_fallback", { date: todayKey });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const dayBundle: DayScheduleEntry | null = useMemo(() => {
    if (liveFirestoreDay && liveFirestoreDay.cards?.length) {
      return liveFirestoreDay;
    }
    if (!schedule) return null;
    const todayKey = getTodayIstKey();
    const resolved = resolveDayBundle(schedule, todayKey);
    if (!schedule.byDate?.[todayKey]) {
      trackEvent("card_fallback_triggered", { date: todayKey });
    }
    return resolved;
  }, [liveFirestoreDay, schedule]);

  const activeCard: MantraCardItem | null = useMemo(() => {
    if (!dayBundle || !dayBundle.cards.length) return null;
    return dayBundle.cards[selectedIdx] ?? dayBundle.cards[0];
  }, [dayBundle, selectedIdx]);

  // Re-render 1080×1350 canvas smoothly whenever card, language, or name changes
  useEffect(() => {
    if (!canvasRef.current || !dayBundle || !activeCard) return;
    const tithi = lang === "mr" ? dayBundle.tithi_mr : dayBundle.tithi_hi;
    const timer = window.setTimeout(() => {
      if (!canvasRef.current) return;
      renderMantraCard(canvasRef.current, {
        lang,
        card: activeCard,
        tithi,
        userName,
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [dayBundle, activeCard, lang, userName]);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4200);
  };

  const handleLangSwitch = (nextLang: CardLang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    } catch {
      // ignore
    }
    trackEvent("card_lang_switch", { lang: nextLang });
  };

  const handleSelectCard = (idx: number, card: MantraCardItem) => {
    setSelectedIdx(idx);
    trackEvent("card_selected", {
      card_type: card.type || "mantra",
      card_id: String(card.id),
    });
  };

  const handleNameChange = (val: string) => {
    setUserName(val);
    try {
      window.localStorage.setItem(STORAGE_NAME_KEY, val);
    } catch {
      // ignore
    }
  };

  const handleAction = async (mode: "whatsapp" | "download") => {
    if (!canvasRef.current || !activeCard || busyMode) return;
    setBusyMode(mode);
    try {
      // Ensure latest frame is painted before exporting
      if (dayBundle) {
        await renderMantraCard(canvasRef.current, {
          lang,
          card: activeCard,
          tithi: lang === "mr" ? dayBundle.tithi_mr : dayBundle.tithi_hi,
          userName,
        });
      }
      const msg = await shareOrDownloadMantraCard(canvasRef.current, mode, lang);
      trackEvent(mode === "whatsapp" ? "card_whatsapp_share" : "card_download", {
        lang,
        card_type: activeCard.type || "mantra",
        has_name: Boolean(userName.trim()),
      });
      if (msg) showToastMessage(msg);
    } finally {
      setBusyMode(null);
    }
  };

  const isMr = lang === "mr";

  return (
    <div className="max-w-md mx-auto px-2.5 sm:px-4 pt-2 pb-6">
      <div
        className="rounded-3xl border overflow-hidden shadow-sm"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {/* Top Compact Bar: Title + Marathi/Hindi Toggle */}
        <div
          className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h1
            className="font-pothi text-base sm:text-lg font-bold truncate"
            style={{ color: "var(--accent-kumkum)" }}
          >
            {isMr ? "🪔 आजचा मंत्र कार्ड" : "🪔 आज का मंत्र कार्ड"}
          </h1>

          <div
            className="inline-flex rounded-full p-0.5 border text-xs shrink-0"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => handleLangSwitch("mr")}
              className="px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: isMr ? "var(--accent-kumkum)" : "transparent",
                color: isMr ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => handleLangSwitch("hi")}
              className="px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: !isMr ? "var(--accent-kumkum)" : "transparent",
                color: !isMr ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* Pinned Live 1080×1350 Canvas Card Stage */}
        <div
          className="px-4 pt-3 pb-2 flex flex-col items-center justify-center"
          style={{
            background: "linear-gradient(180deg, #F6ECDB 0%, #FAF6EE 100%)",
          }}
        >
          {loadError ? (
            <p className="py-12 text-center text-xs" style={{ color: "var(--accent-kumkum)" }}>
              {isMr
                ? "कार्ड लोड करण्यात अडचण आली — कृपया पृष्ठ रीफ्रेश करा."
                : "कार्ड लोड करने में त्रुटि आई — कृपया पृष्ठ रीफ़्रेश करें।"}
            </p>
          ) : !dayBundle ? (
            <div
              className="w-full max-w-[285px] aspect-[4/5] rounded-xl animate-pulse border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="w-full max-w-[285px] h-auto rounded-xl shadow-md block"
              aria-label={isMr ? "आजचा मंत्र व्हाट्सअॅप कार्ड" : "आज का मंत्र व्हाट्सऐप कार्ड"}
            />
          )}
        </div>

        {/* Mode Title + 3 Compact Card Selector Pills */}
        {dayBundle && (
          <div className="px-3 pt-1.5 pb-2 space-y-2" style={{ backgroundColor: "var(--bg-parchment)" }}>
            <p
              className="text-center text-xs font-bold"
              style={{ color: "var(--accent-kumkum)" }}
            >
              {isMr ? dayBundle.modeLabel_mr : dayBundle.modeLabel_hi}
            </p>

            <div className="grid grid-cols-3 gap-1.5">
              {dayBundle.cards.slice(0, 3).map((card, idx) => {
                const selected = idx === selectedIdx;
                return (
                  <button
                    key={String(card.id)}
                    type="button"
                    onClick={() => handleSelectCard(idx, card)}
                    className="px-1.5 py-2 rounded-xl border text-[11px] font-semibold leading-snug min-h-[46px] flex items-center justify-center text-center transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                      borderColor: selected ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: selected ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                    }}
                  >
                    {getCardPillLabel(card, idx, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Action Dock: Name Input + WhatsApp Share + Download */}
        <div
          className="px-3.5 pt-2.5 pb-3.5 border-t space-y-2.5"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p className="text-[11.5px] text-center" style={{ color: "var(--ink-secondary)" }}>
            {isMr
              ? "कार्डवर आपोआप जोडले जाते — फक्त तुमचे नाव टाइप करा!"
              : "कार्ड में अपने आप जुड़ जाता है — बस अपना नाम टाइप करें!"}
          </p>

          <input
            type="text"
            value={userName}
            onChange={(e) => handleNameChange(e.target.value)}
            maxLength={48}
            placeholder={isMr ? "उदा. AAA परिवार" : "उदा. AAA परिवार"}
            aria-label={isMr ? "तुमचे किंवा परिवाराचे नाव" : "अपना या परिवार का नाम"}
            className="w-full rounded-xl px-3.5 py-2.5 text-sm border focus:outline-none"
            style={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBB692",
              color: "var(--ink-primary)",
            }}
          />

          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              onClick={() => handleAction("whatsapp")}
              disabled={!dayBundle || Boolean(busyMode)}
              className="min-h-[46px] rounded-xl px-4 text-sm font-bold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer shadow-sm"
              style={{
                backgroundColor: "#16803C",
                color: "#FFFFFF",
              }}
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>
                {busyMode === "whatsapp"
                  ? isMr
                    ? "तयार होत आहे..."
                    : "तैयार हो रहा है..."
                  : isMr
                    ? "WhatsApp वर पाठवा"
                    : "WhatsApp पर भेजें"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleAction("download")}
              disabled={!dayBundle || Boolean(busyMode)}
              title={isMr ? "कार्ड डाउनलोड करा (PNG)" : "कार्ड डाउनलोड करें (PNG)"}
              aria-label={isMr ? "कार्ड डाउनलोड करा" : "कार्ड डाउनलोड करें"}
              className="min-h-[46px] px-3.5 rounded-xl border inline-flex items-center justify-center transition-colors hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--accent-kumkum)",
                color: "var(--accent-kumkum)",
              }}
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg text-center max-w-[92vw]"
          style={{
            backgroundColor: "#241B15",
            color: "#FFFDF8",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
