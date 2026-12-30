"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Wind, Timer, CircleDot } from "lucide-react";
import { YouTubeIcon } from "@/components/spiritual/SpiritualIcons";

type TabId = "breathing" | "timer" | "jaap";

const BREATH_PHASES = [
  { key: "inhale", label: "श्वास लें", sub: "धीरे-धीरे नाक से श्वास भीतर भरें", seconds: 4, scale: 1.18 },
  { key: "hold", label: "ठहरें", sub: "सहजता से कुछ क्षण रुकें", seconds: 4, scale: 1.18 },
  { key: "exhale", label: "धीरे छोड़ें", sub: "शांत भाव से संपूर्ण श्वास बाहर छोड़ें", seconds: 6, scale: 0.88 },
] as const;

const TIMER_DURATIONS = [5, 10, 15, 20] as const;

interface JaapMantraItem {
  label: string;
  youtubeUrl?: string;
  youtubeCta?: string;
}

const JAAP_MANTRAS: JaapMantraItem[] = [
  {
    label: "ॐ नमः शिवाय",
    youtubeUrl: "https://youtu.be/egSTI6LGfkc",
    youtubeCta: "YouTube पर १०८ जप सुनें",
  },
  { label: "ॐ गं गणपतये नमः" },
  { label: "श्री राम जय राम जय जय राम" },
  { label: "ॐ नमो भगवते वासुदेवाय" },
  {
    label: "ॐ भूर्भुवः स्वः (गायत्री)",
    youtubeUrl: "https://www.youtube.com/shorts/3-1GlHJFHPo",
    youtubeCta: "YouTube पर गायत्री मंत्र सुनें",
  },
  {
    label: "ॐ असतो मा सद्गमय",
    youtubeUrl: "https://www.youtube.com/shorts/RPje285eUA4",
    youtubeCta: "YouTube पर ११ जप सुनें",
  },
];

const JAAP_STORAGE_KEY = "divyaprabhavani-jaap-state";

/** Synthesizes a soft, warm temple singing-bowl chime using Web Audio API (0 KB, works offline) */
function playSoftBell() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(432, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(864, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.7);
    osc2.stop(now + 2.7);
  } catch {
    // Audio blocked or unavailable
  }
}

export function DhyanExperience() {
  const [activeTab, setActiveTab] = useState<TabId>("breathing");

  // Support deep linking to specific meditation tabs: /dhyan?tab=breathing | timer | jaap
  useEffect(() => {
    if (typeof window === "undefined") return;
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam === "breathing" || tabParam === "timer" || tabParam === "jaap") {
      setActiveTab(tabParam);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = activeTab === "breathing" ? window.location.pathname : `${window.location.pathname}?tab=${activeTab}`;
    window.history.replaceState(null, "", url);
  }, [activeTab]);

  // 1. Breathing Guide state (4-4-6)
  const [breathRunning, setBreathRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSecLeft, setPhaseSecLeft] = useState<number>(BREATH_PHASES[0].seconds);
  const [breathCycles, setBreathCycles] = useState(0);

  // 2. Silent Meditation Timer state
  const [timerMinutes, setTimerMinutes] = useState<number>(5);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(5 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [bellEnabled, setBellEnabled] = useState(true);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // 3. 108 Jaap Mala state
  const [selectedMantra, setSelectedMantra] = useState<string>(JAAP_MANTRAS[0].label);
  const [jaapCount, setJaapCount] = useState<number>(0);
  const [malaCount, setMalaCount] = useState<number>(0);

  const activeMantraObj =
    JAAP_MANTRAS.find((m) => m.label === selectedMantra) ?? JAAP_MANTRAS[0];

  const bellRef = useRef(bellEnabled);
  bellRef.current = bellEnabled;

  // Load saved Jaap counter from localStorage (zero login)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JAAP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { count?: number; malas?: number; mantra?: string };
        if (typeof parsed.count === "number") setJaapCount(parsed.count);
        if (typeof parsed.malas === "number") setMalaCount(parsed.malas);
        if (typeof parsed.mantra === "string") setSelectedMantra(parsed.mantra);
      }
    } catch {
      // ignore
    }
  }, []);

  const persistJaap = useCallback((count: number, malas: number, mantra: string) => {
    try {
      window.localStorage.setItem(JAAP_STORAGE_KEY, JSON.stringify({ count, malas, mantra }));
    } catch {
      // ignore
    }
  }, []);

  // Breathing timer loop
  useEffect(() => {
    if (!breathRunning) return;
    const id = window.setInterval(() => {
      setPhaseSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((curr) => {
          const next = (curr + 1) % BREATH_PHASES.length;
          if (next === 0) setBreathCycles((c) => c + 1);
          setPhaseSecLeft(BREATH_PHASES[next].seconds);
          return next;
        });
        return 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathRunning]);

  // Silent meditation timer loop
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setTimerRunning(false);
        setTimerCompleted(true);
        if (bellRef.current) playSoftBell();
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleSelectDuration = (mins: number) => {
    setTimerRunning(false);
    setTimerCompleted(false);
    setTimerMinutes(mins);
    setTimerSecondsLeft(mins * 60);
  };

  const handleToggleTimer = () => {
    if (!timerRunning && timerSecondsLeft === 0) {
      setTimerSecondsLeft(timerMinutes * 60);
      setTimerCompleted(false);
    }
    if (!timerRunning && bellEnabled) {
      playSoftBell();
    }
    setTimerCompleted(false);
    setTimerRunning((v) => !v);
  };

  const handleJaapTap = () => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(14);
    }
    const nextRaw = jaapCount + 1;
    if (nextRaw >= 108) {
      const nextMalas = malaCount + 1;
      setJaapCount(0);
      setMalaCount(nextMalas);
      persistJaap(0, nextMalas, selectedMantra);
      if (bellEnabled) playSoftBell();
      if (typeof window !== "undefined") {
        const w = window as unknown as { gtag?: (...args: unknown[]) => void };
        w.gtag?.("event", "jaap_mala_completed", {
          mantra: selectedMantra,
          total_malas: nextMalas,
        });
      }
    } else {
      setJaapCount(nextRaw);
      persistJaap(nextRaw, malaCount, selectedMantra);
    }
  };

  const handleResetJaap = () => {
    setJaapCount(0);
    setMalaCount(0);
    persistJaap(0, 0, selectedMantra);
  };

  const currentPhase = BREATH_PHASES[phaseIdx];
  const minsFormatted = String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0");
  const secsFormatted = String(timerSecondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      {/* 3 Clean Practice Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: "breathing", label: "प्रातः श्वास", icon: Wind },
            { id: "timer", label: "मौन ध्यान", icon: Timer },
            { id: "jaap", label: "१०८ जप माला", icon: CircleDot },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="rounded-2xl py-3 px-2 border text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                color: active ? "#FAF6EE" : "var(--ink-secondary)",
                borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: प्रातः श्वास साधना */}
      {activeTab === "breathing" && (
        <section className="rounded-3xl p-6 sm:p-8 pothi-card text-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              प्रातः श्वास साधना
            </h2>
            <p className="text-sm max-w-md mx-auto" style={{ color: "var(--ink-secondary)" }}>
              आरुष बेला (प्रातः की प्रथम किरण) की तरह शांत, धीमी और सहज श्वास लें।
            </p>
          </div>

          {/* Calming Breathing Circle */}
          <div className="py-6 flex items-center justify-center">
            <div
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-full flex flex-col items-center justify-center border-2 transition-transform duration-1000 ease-in-out"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: breathRunning ? "var(--accent-kumkum)" : "var(--accent-brass)",
                transform: breathRunning ? `scale(${currentPhase.scale})` : "scale(1)",
              }}
            >
              <span className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--accent-kumkum)" }}>
                {breathRunning ? currentPhase.label : "श्वास अभ्यास"}
              </span>
              <span className="text-3xl font-semibold mt-1" style={{ color: "var(--ink-primary)" }}>
                {breathRunning ? `${phaseSecLeft}s` : "४ · ४ · ६"}
              </span>
              <span className="text-xs px-4 mt-1" style={{ color: "var(--ink-muted)" }}>
                {breathRunning ? currentPhase.sub : "आरंभ करने के लिए नीचे टैप करें"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setBreathRunning((v) => !v)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              {breathRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{breathRunning ? "रोकें" : "श्वास साधना आरंभ करें"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBreathRunning(false);
                setPhaseIdx(0);
                setPhaseSecLeft(BREATH_PHASES[0].seconds);
                setBreathCycles(0);
              }}
              className="p-2.5 rounded-full border cursor-pointer"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
              aria-label="पुनः आरंभ करें"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            पूर्ण श्वास चक्र: <strong>{breathCycles}</strong> • लय: ४ सेकंड श्वास लें → ४ सेकंड ठहरें → ६ सेकंड धीरे छोड़ें
          </p>
        </section>
      )}

      {/* TAB 2: मौन ध्यान टाइमर */}
      {activeTab === "timer" && (
        <section className="rounded-3xl p-6 sm:p-8 pothi-card text-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              मौन ध्यान टाइमर
            </h2>
            <p className="text-sm max-w-md mx-auto" style={{ color: "var(--ink-secondary)" }}>
              विचारों को साक्षी भाव से देखें और भीतर की निर्मल आत्म-अस्मिता (सजगता) में विश्राम करें।
            </p>
          </div>

          {/* Duration selector */}
          <div className="flex flex-wrap justify-center gap-2">
            {TIMER_DURATIONS.map((mins) => {
              const active = timerMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectDuration(mins)}
                  className="px-4 py-1.5 rounded-full text-xs sm:text-sm border cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--bg-surface)" : "transparent",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: active ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {mins} मिनट
                </button>
              );
            })}
          </div>

          {/* Countdown Display */}
          <div className="py-4">
            <p className="font-pothi text-6xl sm:text-7xl tracking-wider" style={{ color: "var(--ink-primary)" }}>
              {minsFormatted}:{secsFormatted}
            </p>
            {timerCompleted && (
              <p className="text-sm mt-3 font-medium" style={{ color: "var(--accent-kumkum)" }}>
                🙏 ध्यान सत्र पूर्ण हुआ — धीरे-धीरे आँखें खोलें। ॐ शांतिः।
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggleTimer}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{timerRunning ? "रोकें" : "ध्यान आरंभ करें"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDuration(timerMinutes)}
              className="p-2.5 rounded-full border cursor-pointer"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
              aria-label="टाइमर रीसेट करें"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setBellEnabled((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs border cursor-pointer"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            >
              {bellEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{bellEnabled ? "घंटी ध्वनि: चालू" : "घंटी ध्वनि: बंद"}</span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: १०८ जप माला */}
      {activeTab === "jaap" && (
        <section className="rounded-3xl p-6 sm:p-8 pothi-card text-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              १०८ जप माला
            </h2>
            <p className="text-sm max-w-md mx-auto" style={{ color: "var(--ink-secondary)" }}>
              बिना किसी लॉगिन के अपने डिवाइस पर शांत मन से नाम-स्मरण और जप गिनती करें।
            </p>
          </div>

          {/* Mantra selector */}
          <div className="flex flex-wrap justify-center gap-2">
            {JAAP_MANTRAS.map((m) => {
              const active = selectedMantra === m.label;
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => {
                    setSelectedMantra(m.label);
                    persistJaap(jaapCount, malaCount, m.label);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--bg-surface)" : "transparent",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: active ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  <span>{m.label}</span>
                  {m.youtubeUrl && (
                    <YouTubeIcon
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "var(--accent-kumkum)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <p className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--accent-kumkum)" }}>
              {selectedMantra}
            </p>
            {activeMantraObj.youtubeUrl && (
              <div>
                <a
                  href={activeMantraObj.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
                      w.gtag?.("event", "youtube_japmal_click", {
                        mantra: activeMantraObj.label,
                        video_url: activeMantraObj.youtubeUrl,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--accent-brass)",
                    color: "var(--accent-kumkum)",
                  }}
                >
                  <YouTubeIcon className="w-4 h-4 shrink-0" />
                  <span>{activeMantraObj.youtubeCta || "YouTube पर सुनें"}</span>
                </a>
              </div>
            )}
          </div>

          {/* Big Thumb-Friendly Tap Bead */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleJaapTap}
              className="w-44 h-44 sm:w-48 sm:h-48 rounded-full border-4 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-sm select-none"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-brass)",
              }}
              aria-label="एक मनका जप जोड़ें"
            >
              <span className="font-pothi text-5xl" style={{ color: "var(--ink-primary)" }}>
                {jaapCount}
              </span>
              <span className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                / १०८ मनके
              </span>
              <span className="text-[11px] mt-2 font-medium" style={{ color: "var(--accent-kumkum)" }}>
                जप हेतु टैप करें
              </span>
            </button>

            <div className="flex items-center gap-4 text-xs" style={{ color: "var(--ink-secondary)" }}>
              <span>
                पूर्ण मालाएँ: <strong style={{ color: "var(--ink-primary)" }}>{malaCount}</strong>
              </span>
              <span>•</span>
              <span>
                कुल जप: <strong style={{ color: "var(--ink-primary)" }}>{malaCount * 108 + jaapCount}</strong>
              </span>
              <button
                type="button"
                onClick={handleResetJaap}
                className="underline cursor-pointer"
                style={{ color: "var(--ink-muted)" }}
              >
                रीसेट
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
