"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Download,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
  ArrowRight,
} from "lucide-react";
import {
  BAL_SANSKAR_QUIZ_LEVELS,
  BAL_SANSKAR_QUIZ_QUESTIONS,
  type BalSanskarQuizQuestion,
  type QuizLevelId,
} from "@/lib/seed/bal-sanskar-quiz-data";

type QuizModeId = QuizLevelId | "mixed";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

function playGentleChime(kind: "correct" | "wrong" | "finish", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      kind === "correct"
        ? [523.25, 659.25]
        : kind === "finish"
          ? [523.25, 659.25, 783.99]
          : [349.23, 311.13];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.07, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.26);
    });
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

function buildMixedQuestions(): BalSanskarQuizQuestion[] {
  const byLevel: Record<QuizLevelId, BalSanskarQuizQuestion[]> = {
    "level-1": BAL_SANSKAR_QUIZ_QUESTIONS.filter((q) => q.level === "level-1"),
    "level-2": BAL_SANSKAR_QUIZ_QUESTIONS.filter((q) => q.level === "level-2"),
    "level-3": BAL_SANSKAR_QUIZ_QUESTIONS.filter((q) => q.level === "level-3"),
  };
  // Pick 4 from level 1, 3 from level 2, 3 from level 3 (deterministic varied mix)
  return [
    byLevel["level-1"][0],
    byLevel["level-2"][0],
    byLevel["level-3"][0],
    byLevel["level-1"][3],
    byLevel["level-2"][4],
    byLevel["level-3"][2],
    byLevel["level-1"][7],
    byLevel["level-2"][7],
    byLevel["level-3"][5],
    byLevel["level-3"][9],
  ].filter(Boolean);
}

function getRankBadge(score: number, total: number) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  if (pct >= 90) {
    return { title: "प्रज्ञा रत्न", emoji: "🌟", message: "अद्भुत! आपका ज्ञान और एकाग्रता अत्यंत प्रशंसनीय है।" };
  }
  if (pct >= 70) {
    return { title: "संस्कार साधक", emoji: "🪔", message: "बहुत बढ़िया! आपने श्लोकों, तीर्थों और नीति-कथाओं को मन से सीखा है।" };
  }
  if (pct >= 40) {
    return { title: "उत्साही जिज्ञासु", emoji: "🌱", message: "अच्छा प्रयास! बाल संस्कार के पाठ पढ़कर एक बार फिर खेलें।" };
  }
  return { title: "नन्हा अन्वेषक", emoji: "🌸", message: "बहुत सुंदर शुरुआत! हर प्रश्न के साथ आपने कुछ नया सीखा है।" };
}

function downloadAppreciationCertificate(
  childName: string,
  levelLabel: string,
  score: number,
  total: number
) {
  if (typeof document === "undefined") return;
  const cleanName = childName.trim() || "बाल साधक";
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 840;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm parchment background
  ctx.fillStyle = "#FAF6EE";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer & inner decorative pothi borders
  ctx.strokeStyle = "#8C2D19";
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

  ctx.strokeStyle = "#B8860B";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);

  // Subtle corner lotus dots
  const corners: [number, number][] = [
    [68, 68],
    [canvas.width - 68, 68],
    [68, canvas.height - 68],
    [canvas.width - 68, canvas.height - 68],
  ];
  ctx.fillStyle = "#B8860B";
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";

  // Top brand header
  ctx.fillStyle = "#8C2D19";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ॐ  दिव्य प्रभा वाणी  •  DivyaPrabhaVani", canvas.width / 2, 122);

  ctx.fillStyle = "#9E700B";
  ctx.font = "600 20px sans-serif";
  ctx.fillText("बाल संस्कार एवं संस्कृति पाठशाला", canvas.width / 2, 160);

  // Main title
  ctx.fillStyle = "#2D1E17";
  ctx.font = "bold 48px serif";
  ctx.fillText("सहभागिता प्रशस्ति-पत्र", canvas.width / 2, 245);

  ctx.fillStyle = "#6F5A4F";
  ctx.font = "22px sans-serif";
  ctx.fillText("Certificate of Cultural Participation", canvas.width / 2, 285);

  // Decorative divider
  ctx.strokeStyle = "#D4B475";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 315);
  ctx.lineTo(880, 315);
  ctx.stroke();

  // Recipient block
  ctx.fillStyle = "#5C473C";
  ctx.font = "26px sans-serif";
  ctx.fillText("यह प्रशस्ति-पत्र सस्नेह प्रदान किया जाता है —", canvas.width / 2, 375);

  ctx.fillStyle = "#8C2D19";
  ctx.font = "bold 54px serif";
  ctx.fillText(cleanName, canvas.width / 2, 448);

  // Underline beneath name
  ctx.strokeStyle = "#B8860B";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 468);
  ctx.lineTo(900, 468);
  ctx.stroke();

  // Body achievement text
  ctx.fillStyle = "#2D1E17";
  ctx.font = "25px sans-serif";
  ctx.fillText(
    `जिन्होंने "${levelLabel}" प्रश्नोत्तरी में`,
    canvas.width / 2,
    530
  );
  ctx.font = "bold 28px sans-serif";
  ctx.fillStyle = "#2E6F40";
  ctx.fillText(
    `${total} में से ${score} सही उत्तर (${Math.round((score / total) * 100)}%) प्राप्त कर`,
    canvas.width / 2,
    576
  );
  ctx.fillStyle = "#2D1E17";
  ctx.font = "25px sans-serif";
  ctx.fillText(
    "भारतीय श्लोक, तीर्थ एवं संस्कार ज्ञान में सराहनीय रुचि प्रदर्शित की।",
    canvas.width / 2,
    622
  );

  // Footer info
  const todayStr = new Date().toLocaleDateString("hi-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  ctx.fillStyle = "#6F5A4F";
  ctx.font = "20px sans-serif";
  ctx.fillText(`दिनांक: ${todayStr}   •   https://divyaprabhavani.com/bal-sanskar`, canvas.width / 2, 705);

  ctx.fillStyle = "#8B7366";
  ctx.font = "16px sans-serif";
  ctx.fillText(
    "सांस्कृतिक प्रोत्साहन एवं अभ्यास हेतु सहभागिता प्रशस्ति-पत्र (शैक्षणिक/शासकीय उपाधि नहीं)",
    canvas.width / 2,
    755
  );

  const url = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = url;
  link.download = `DivyaPrabhaVani-Prashasti-${cleanName.replace(/\s+/g, "-")}.png`;
  link.click();
}

export function BalSanskarQuiz() {
  const [selectedMode, setSelectedMode] = useState<QuizModeId>("level-1");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerRecord>>({});
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false);
  const [removedOptionsByQ, setRemovedOptionsByQ] = useState<Record<string, number[]>>({});
  const [hintUsed, setHintUsed] = useState(false);
  const [hintVisibleByQ, setHintVisibleByQ] = useState<Record<string, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [childName, setChildName] = useState("");
  const [showReview, setShowReview] = useState(false);

  const questions = useMemo(() => {
    if (selectedMode === "mixed") {
      return buildMixedQuestions();
    }
    return BAL_SANSKAR_QUIZ_QUESTIONS.filter((q) => q.level === selectedMode);
  }, [selectedMode]);

  const currentQuestion = questions[currentIdx];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const hiddenForCurrent = currentQuestion ? removedOptionsByQ[currentQuestion.id] || [] : [];
  const showHintForCurrent = currentQuestion ? Boolean(hintVisibleByQ[currentQuestion.id]) : false;

  const totalQuestions = questions.length;
  const correctCount = questions.reduce(
    (sum, q) => sum + (answers[q.id]?.isCorrect ? 1 : 0),
    0
  );
  const passThreshold = Math.ceil(totalQuestions * 0.7);
  const passed = correctCount >= passThreshold;
  const rank = getRankBadge(correctCount, totalQuestions);

  const currentLevelTitle =
    selectedMode === "mixed"
      ? "सम्पूर्ण बाल संस्कार चुनौती (मिश्रित)"
      : BAL_SANSKAR_QUIZ_LEVELS.find((l) => l.id === selectedMode)?.title || "बाल संस्कार प्रश्नोत्तरी";

  const resetRound = (nextMode: QuizModeId = selectedMode) => {
    setSelectedMode(nextMode);
    setCurrentIdx(0);
    setAnswers({});
    setFiftyFiftyUsed(false);
    setRemovedOptionsByQ({});
    setHintUsed(false);
    setHintVisibleByQ({});
    setIsCompleted(false);
    setShowReview(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || currentAnswer || hiddenForCurrent.includes(optionIdx)) return;
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        selectedIndex: optionIdx,
        isCorrect,
      },
    }));
    playGentleChime(isCorrect ? "correct" : "wrong", soundEnabled);
  };

  const handleUseFiftyFifty = () => {
    if (!currentQuestion || fiftyFiftyUsed || currentAnswer) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
    // Keep 1 wrong option and remove 2 wrong options deterministically per question id length + index
    const keepIndex = wrongIndices[(currentIdx + currentQuestion.correctIndex) % wrongIndices.length];
    const toRemove = wrongIndices.filter((i) => i !== keepIndex);
    setFiftyFiftyUsed(true);
    setRemovedOptionsByQ((prev) => ({
      ...prev,
      [currentQuestion.id]: toRemove,
    }));
  };

  const handleUseHint = () => {
    if (!currentQuestion || hintUsed || currentAnswer) return;
    setHintUsed(true);
    setHintVisibleByQ((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  const handleNext = () => {
    if (currentIdx + 1 >= totalQuestions) {
      setIsCompleted(true);
      playGentleChime("finish", soundEnabled);
    } else {
      setCurrentIdx((idx) => idx + 1);
    }
  };

  return (
    <section id="quiz" className="space-y-5">
      {/* Header */}
      <div
        className="border-b pb-3 flex flex-wrap items-end justify-between gap-3"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium" style={{ color: "var(--accent-brass)" }}>
            उप-विभाग ५ · खेल-खेल में सीखें (३ स्तर · ३० प्रश्न)
          </p>
          <h2 className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--ink-primary)" }}>
            बाल संस्कार प्रश्नोत्तरी खेल
          </h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--ink-secondary)" }}>
            KBC-शैली ४ विकल्प, ५०-५० व संकेत लाइफलाइन और ७०%+ अंक पर डिजिटल सहभागिता प्रशस्ति-पत्र।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
            color: "var(--ink-secondary)",
          }}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundEnabled ? "ध्वनि: चालू" : "ध्वनि: मौन"}</span>
        </button>
      </div>

      {/* Level Selector Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {BAL_SANSKAR_QUIZ_LEVELS.map((lvl) => {
          const active = selectedMode === lvl.id;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => resetRound(lvl.id)}
              className="rounded-xl p-3 border text-left transition-all cursor-pointer space-y-1"
              style={{
                backgroundColor: active ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
              }}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-brass)" }}>
                {lvl.badge}
              </span>
              <p className="font-pothi text-sm sm:text-base leading-snug" style={{ color: "var(--ink-primary)" }}>
                {lvl.title}
              </p>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => resetRound("mixed")}
          className="rounded-xl p-3 border text-left transition-all cursor-pointer space-y-1"
          style={{
            backgroundColor: selectedMode === "mixed" ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
            borderColor: selectedMode === "mixed" ? "var(--accent-kumkum)" : "var(--border-subtle)",
          }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider inline-flex items-center gap-1" style={{ color: "var(--accent-kumkum)" }}>
            <Sparkles className="w-3 h-3" />
            <span>मिश्रित चुनौती</span>
          </span>
          <p className="font-pothi text-sm sm:text-base leading-snug" style={{ color: "var(--ink-primary)" }}>
            सम्पूर्ण बाल संस्कार चुनौती (१० प्रश्न)
          </p>
        </button>
      </div>

      {/* Main Quiz Arena */}
      {!isCompleted && currentQuestion ? (
        <div className="rounded-2xl p-5 sm:p-6 pothi-card space-y-5">
          {/* Progress Strip & Score */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-full font-semibold"
                style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)" }}
              >
                प्रश्न {currentIdx + 1} / {totalQuestions}
              </span>
              <span style={{ color: "var(--ink-secondary)" }}>
                सही उत्तर: <strong style={{ color: "var(--ink-primary)" }}>{correctCount}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* 50-50 Lifeline */}
              <button
                type="button"
                disabled={fiftyFiftyUsed || Boolean(currentAnswer)}
                onClick={handleUseFiftyFifty}
                className="px-3 py-1 rounded-full border font-medium transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--accent-brass)",
                  color: "var(--ink-primary)",
                }}
                title="२ गलत विकल्प हटाएँ (प्रति राउंड १ बार)"
              >
                <HelpCircle className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                <span>५०-५० {fiftyFiftyUsed ? "(प्रयुक्त)" : ""}</span>
              </button>

              {/* Hint Lifeline */}
              <button
                type="button"
                disabled={hintUsed || Boolean(currentAnswer)}
                onClick={handleUseHint}
                className="px-3 py-1 rounded-full border font-medium transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--accent-brass)",
                  color: "var(--ink-primary)",
                }}
                title="प्रश्न से जुड़ा संकेत देखें (प्रति राउंड १ बार)"
              >
                <Lightbulb className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                <span>संकेत {hintUsed ? "(प्रयुक्त)" : ""}</span>
              </button>

              <button
                type="button"
                onClick={() => resetRound(selectedMode)}
                className="p-1.5 rounded-full border cursor-pointer"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
                aria-label="क्विज़ फिर से शुरू करें"
                title="क्विज़ फिर से शुरू करें"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Step Dots */}
          <div className="grid grid-cols-10 gap-1.5" aria-label="प्रश्न प्रगति">
            {questions.map((q, idx) => {
              const rec = answers[q.id];
              const isCurrent = idx === currentIdx;
              let bg = "var(--border-subtle)";
              if (rec?.isCorrect) bg = "#2E6F40";
              else if (rec && !rec.isCorrect) bg = "#B84A39";
              else if (isCurrent) bg = "var(--accent-kumkum)";

              return (
                <div
                  key={q.id}
                  className="h-2 rounded-full transition-all"
                  style={{
                    backgroundColor: bg,
                    opacity: isCurrent || rec ? 1 : 0.45,
                  }}
                />
              );
            })}
          </div>

          {/* Question Prompt */}
          <div
            className="rounded-xl p-4 sm:p-5 border"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
          >
            <h3 className="font-pothi text-lg sm:text-xl leading-relaxed" style={{ color: "var(--ink-primary)" }}>
              {currentQuestion.prompt}
            </h3>

            {showHintForCurrent && (
              <p
                className="mt-3 text-xs sm:text-sm px-3 py-2 rounded-lg border"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--accent-brass)",
                  color: "var(--ink-secondary)",
                }}
              >
                <strong style={{ color: "var(--accent-brass)" }}>संकेत: </strong>
                {currentQuestion.hint}
              </p>
            )}
          </div>

          {/* 4 Options Grid (A / B / C / D) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isHidden = hiddenForCurrent.includes(idx);
              const isSelected = currentAnswer?.selectedIndex === idx;
              const isTrueOption = idx === currentQuestion.correctIndex;

              let borderColor = "var(--border-subtle)";
              let bgColor = "var(--bg-elevated)";
              let badgeBg = "var(--bg-surface)";
              let badgeColor = "var(--accent-brass)";

              if (currentAnswer) {
                if (isTrueOption) {
                  borderColor = "#2E6F40";
                  bgColor = "rgba(46, 111, 64, 0.1)";
                  badgeBg = "#2E6F40";
                  badgeColor = "#FFFFFF";
                } else if (isSelected) {
                  borderColor = "#B84A39";
                  bgColor = "rgba(184, 74, 57, 0.08)";
                  badgeBg = "#B84A39";
                  badgeColor = "#FFFFFF";
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${OPTION_LETTERS[idx]}`}
                  type="button"
                  disabled={Boolean(currentAnswer) || isHidden}
                  onClick={() => handleSelectOption(idx)}
                  className="rounded-xl p-3.5 border text-left transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default"
                  style={{
                    backgroundColor: bgColor,
                    borderColor,
                    opacity: isHidden ? 0.22 : 1,
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: badgeBg, color: badgeColor }}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base leading-snug" style={{ color: "var(--ink-primary)" }}>
                      {isHidden ? "— (५०-५० द्वारा हटाया गया)" : opt}
                    </span>
                  </div>

                  {currentAnswer && isTrueOption && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "#2E6F40" }} />
                  )}
                  {currentAnswer && isSelected && !isTrueOption && (
                    <XCircle className="w-4 h-4 shrink-0" style={{ color: "#B84A39" }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Educational Explanation + Next Button */}
          {currentAnswer && (
            <div
              className="rounded-xl p-4 sandal-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 text-xs sm:text-sm">
                <p
                  className="font-semibold"
                  style={{ color: currentAnswer.isCorrect ? "#2E6F40" : "#B84A39" }}
                >
                  {currentAnswer.isCorrect ? "शाबाश! बिल्कुल सही उत्तर।" : "कोई बात नहीं — सही जानकारी जानें:"}
                </p>
                <p className="leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                  {currentQuestion.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium shrink-0 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <span>{currentIdx + 1 >= totalQuestions ? "परिणाम देखें" : "अगला प्रश्न"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Completion / Result + Certificate Card */
        <div className="rounded-2xl p-6 pothi-card space-y-6 text-center">
          <div className="space-y-2">
            <div
              className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-2xl"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              {rank.emoji}
            </div>
            <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: "var(--accent-brass)" }}>
              {currentLevelTitle}
            </p>
            <h3 className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--ink-primary)" }}>
              आपका स्कोर: {correctCount} / {totalQuestions} ({Math.round((correctCount / totalQuestions) * 100)}%)
            </h3>
            <p className="inline-block px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "var(--accent-kumkum-soft)", color: "var(--accent-kumkum)" }}>
              उपाधि: {rank.title}
            </p>
            <p className="text-sm max-w-lg mx-auto" style={{ color: "var(--ink-secondary)" }}>
              {rank.message}
            </p>
          </div>

          {/* Client-side Appreciation Certificate when score >= 70% */}
          {passed ? (
            <div
              className="max-w-lg mx-auto rounded-2xl p-4 sm:p-5 border space-y-3 text-left"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-brass)" }}
            >
              <div className="flex items-start gap-2.5">
                <Award className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--accent-kumkum)" }} />
                <div>
                  <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
                    बधाई हो! आपका सहभागिता प्रशस्ति-पत्र तैयार है
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    नीचे केवल बच्चे का नाम लिखकर डिजिटल प्रशस्ति-पत्र (PNG) डाउनलोड करें। यह नाम आपके डिवाइस पर ही रहता है, कहीं अपलोड नहीं होता।
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  maxLength={40}
                  placeholder="बालक / बालिका का नाम लिखें..."
                  className="flex-1 px-3.5 py-2 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--ink-primary)",
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    downloadAppreciationCertificate(
                      childName,
                      currentLevelTitle,
                      correctCount,
                      totalQuestions
                    )
                  }
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                >
                  <Download className="w-4 h-4" />
                  <span>प्रशस्ति-पत्र डाउनलोड करें</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs max-w-md mx-auto" style={{ color: "var(--ink-muted)" }}>
              प्रशस्ति-पत्र पाने के लिए कम से कम {passThreshold} / {totalQuestions} (७०%) सही उत्तर लाएँ — आप अभी फिर प्रयास कर सकते हैं!
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => resetRound(selectedMode)}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>इसी स्तर को फिर खेलें</span>
            </button>

            <button
              type="button"
              onClick={() => setShowReview((r) => !r)}
              className="px-4 py-2 rounded-full border text-xs sm:text-sm font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-primary)",
              }}
            >
              {showReview ? "उत्तर समीक्षा छिपाएँ" : "सभी प्रश्न और उत्तर देखें"}
            </button>
          </div>

          {/* Expandable Full Answer Review */}
          {showReview && (
            <div className="text-left space-y-2.5 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              {questions.map((q, idx) => {
                const rec = answers[q.id];
                const ok = rec?.isCorrect;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl p-3.5 border text-xs sm:text-sm space-y-1"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                  >
                    <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                      {idx + 1}. {q.prompt}
                    </p>
                    <p style={{ color: ok ? "#2E6F40" : "#B84A39" }}>
                      {ok ? "✓ आपका उत्तर सही था" : `✗ आपका उत्तर: ${q.options[rec?.selectedIndex ?? 0] ?? "—"}`} • सही उत्तर: <strong>{q.options[q.correctIndex]}</strong>
                    </p>
                    <p style={{ color: "var(--ink-secondary)" }}>{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
