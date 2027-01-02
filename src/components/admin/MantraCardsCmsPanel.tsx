"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Eye,
  History,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Upload,
} from "lucide-react";
import {
  renderMantraCard,
  type CardLang,
  type DayScheduleEntry,
} from "@/lib/cards/mantra-card-canvas";
import {
  parseMonthlyJsonInput,
  runMonthlyQaAudit,
  type MonthlyScheduleImport,
} from "@/lib/cards/card-schedule-qa";
import {
  computeCmsStaleness,
  listMantraScheduleMonths,
  listMonthBackups,
  rollbackMonthFromBackup,
  saveMantraMonthToFirestore,
  uploadMantraCardImage,
  type MonthBackupRecord,
  type StoredMantraMonthDoc,
} from "@/lib/cards/mantra-schedule-store";

interface MantraCardsCmsPanelProps {
  userEmail: string;
  userRole: "admin" | "editor";
}

const WEEKDAYS_SHORT = ["रवि", "सोम", "मंगळ", "बुध", "गुरु", "शुक्र", "शनि"];

export function MantraCardsCmsPanel({ userEmail, userRole }: MantraCardsCmsPanelProps) {
  const [storedMonths, setStoredMonths] = useState<StoredMantraMonthDoc[]>([]);
  const [workingMonth, setWorkingMonth] = useState<MonthlyScheduleImport | null>(null);
  const [workingStatus, setWorkingStatus] = useState<"staging" | "published" | "imported">("imported");
  const [backups, setBackups] = useState<MonthBackupRecord[]>([]);

  const [viewMode, setViewMode] = useState<"calendar" | "day" | "mobile">("calendar");
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [previewLang, setPreviewLang] = useState<CardLang>("mr");
  const [mobileCardIdx, setMobileCardIdx] = useState<number>(0);
  const [sampleName, setSampleName] = useState<string>("AAA परिवार");

  const [busy, setBusy] = useState<boolean>(false);
  const [studioMonthInput, setStudioMonthInput] = useState<string>("2027-01");
  const [studioReadyMonths, setStudioReadyMonths] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const dayCanvasRefs = useRef<Array<HTMLCanvasElement | null>>([null, null, null]);
  const mobileCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const refreshMonths = async () => {
    const list = await listMantraScheduleMonths();
    setStoredMonths(list);
    if (!workingMonth && list.length > 0) {
      setWorkingMonth(list[0]);
      setWorkingStatus(list[0].status);
      const bks = await listMonthBackups(list[0].month);
      setBackups(bks);
    }
  };

  useEffect(() => {
    refreshMonths();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const staleness = useMemo(() => computeCmsStaleness(storedMonths), [storedMonths]);

  const qaReport = useMemo(
    () => (workingMonth ? runMonthlyQaAudit(workingMonth) : null),
    [workingMonth]
  );

  const activeDay: DayScheduleEntry | null = useMemo(() => {
    if (!workingMonth?.days?.length) return null;
    return workingMonth.days[selectedDayIdx] ?? workingMonth.days[0];
  }, [workingMonth, selectedDayIdx]);

  // Render Day 3-card canvases when in "day" view
  useEffect(() => {
    if (viewMode !== "day" || !activeDay) return;
    const tithi = previewLang === "mr" ? activeDay.tithi_mr : activeDay.tithi_hi;
    const timer = window.setTimeout(() => {
      activeDay.cards.slice(0, 3).forEach((card, i) => {
        const c = dayCanvasRefs.current[i];
        if (c) renderMantraCard(c, { lang: previewLang, card, tithi, userName: sampleName });
      });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [viewMode, activeDay, previewLang, sampleName]);

  // Render Live Mobile preview canvas when in "mobile" view
  useEffect(() => {
    if (viewMode !== "mobile" || !activeDay || !mobileCanvasRef.current) return;
    const card = activeDay.cards[mobileCardIdx] ?? activeDay.cards[0];
    if (!card) return;
    const tithi = previewLang === "mr" ? activeDay.tithi_mr : activeDay.tithi_hi;
    const timer = window.setTimeout(() => {
      if (mobileCanvasRef.current) {
        renderMantraCard(mobileCanvasRef.current, { lang: previewLang, card, tithi, userName: sampleName });
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [viewMode, activeDay, mobileCardIdx, previewLang, sampleName]);

  const handleAutoImportFromStudio = async (requestedYm?: string) => {
    setBusy(true);
    setNotice(null);
    const studioBase = "http://127.0.0.1:4179";
    try {
      const stateRes = await fetch(`${studioBase}/api/aaj-ka-mantra/state`, { cache: "no-store" });
      if (!stateRes.ok) throw new Error("DPV Festival Studio से संपर्क नहीं हो सका।");
      const st = (await stateRes.json()) as { readyMonths?: string[]; monthlyDir?: string };
      const ready = Array.isArray(st.readyMonths) ? st.readyMonths : [];
      setStudioReadyMonths(ready);

      const targetYm = requestedYm || (ready.includes(studioMonthInput) ? studioMonthInput : ready[ready.length - 1] || studioMonthInput);
      setStudioMonthInput(targetYm);

      const monthRes = await fetch(
        `${studioBase}/api/aaj-ka-mantra/month?ym=${encodeURIComponent(targetYm)}`,
        { cache: "no-store" }
      );
      if (!monthRes.ok) throw new Error(`${targetYm} की फ़ाइल Studio फ़ोल्डर में नहीं मिली।`);
      const rawJson = await monthRes.json();
      const parsed = parseMonthlyJsonInput(rawJson);
      if (!parsed.days.length) {
        throw new Error(`${targetYm} के लिए Studio फ़ोल्डर में कोई दिन नहीं मिले — पहले Studio में महीना Auto तयार करें।`);
      }

      setWorkingMonth(parsed);
      setWorkingStatus("imported");
      setSelectedDayIdx(0);
      setMobileCardIdx(0);
      setViewMode("calendar");
      const bks = await listMonthBackups(parsed.month);
      setBackups(bks);
      setNotice(
        `✓ Studio फ़ोल्डर (${st.monthlyDir || "10_Aaj Ka Mantra/data/monthly"}) से ${parsed.fileName || parsed.month} ऑटो-आयात हो गई (${parsed.days.length} दिन)! नीचे QA व प्रीव्यू जाँचें।`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Studio से संपर्क विफल";
      setNotice(
        `⚠ Auto-Import के लिए स्थानीय DPV Festival Studio (http://127.0.0.1:4179) चालू होना आवश्यक है (${msg})। आप नीचे "फ़ाइल चुनें" से भी आयात कर सकते हैं।`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleJsonImport = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseMonthlyJsonInput(JSON.parse(text));
      setWorkingMonth(parsed);
      setWorkingStatus("imported");
      setSelectedDayIdx(0);
      setMobileCardIdx(0);
      setViewMode("calendar");
      const bks = await listMonthBackups(parsed.month);
      setBackups(bks);
      setNotice(`✓ "${file.name}" आयात हुई (${parsed.month} · ${parsed.days.length} दिन)। नीचे QA रिपोर्ट व प्रीव्यू जाँचें।`);
    } catch (err) {
      setNotice(`✖ JSON आयात त्रुटि: ${err instanceof Error ? err.message : "अमान्य फ़ाइल"}`);
    }
  };

  const handleBatchImageUpload = async (files: FileList | null) => {
    if (!files || !files.length || !workingMonth) return;
    setBusy(true);
    const uploadedMap = new Map<string, string>();
    const errs: string[] = [];

    for (const file of Array.from(files)) {
      const res = await uploadMantraCardImage(workingMonth.month, file);
      if (res.ok && res.url && res.fileName) {
        uploadedMap.set(res.fileName.toLowerCase(), res.url);
      } else if (res.error) {
        errs.push(res.error);
      }
    }

    if (uploadedMap.size > 0) {
      let linked = 0;
      const updatedDays = workingMonth.days.map((day) => ({
        ...day,
        cards: day.cards.map((card) => {
          const assetKey = String(
            (card as { studioAsset?: string }).studioAsset ||
              card.publicImageUrl?.split("/").pop() ||
              ""
          ).toLowerCase();
          if (assetKey && uploadedMap.has(assetKey)) {
            linked++;
            return { ...card, publicImageUrl: uploadedMap.get(assetKey) };
          }
          return card;
        }),
      }));
      setWorkingMonth({ ...workingMonth, days: updatedDays });
      setNotice(
        `✓ ${uploadedMap.size} चित्र Firebase Storage में अपलोड हुए और ${linked} कार्ड्स से लिंक हो गए!${errs.length ? ` (${errs.length} त्रुटि: ${errs[0]})` : ""}`
      );
    } else if (errs.length) {
      setNotice(`✖ अपलोड त्रुटि: ${errs[0]}`);
    }
    setBusy(false);
  };

  const handleSelectStoredMonth = async (m: StoredMantraMonthDoc) => {
    setWorkingMonth(m);
    setWorkingStatus(m.status);
    setSelectedDayIdx(0);
    setMobileCardIdx(0);
    const bks = await listMonthBackups(m.month);
    setBackups(bks);
  };

  const handleSaveOrPublish = async (target: "staging" | "published") => {
    if (!workingMonth || !qaReport) return;
    if (target === "published" && userRole !== "admin") {
      setNotice("केवल Admin ही वेबसाइट पर Publish कर सकता है (Editor केवल Staging सहेज सकता है)।");
      return;
    }
    if (target === "published" && !qaReport.ok) {
      setNotice(`✖ Publish रोका गया: पहले ${qaReport.errors.length} QA त्रुटियाँ सुधारें।`);
      return;
    }
    if (
      target === "published" &&
      qaReport.pendingDays > 0 &&
      !window.confirm(
        `चेतावनी: Studio में ${qaReport.pendingDays} दिन अभी Pending हैं। क्या आप फिर भी ${workingMonth.month} को लाइव वेबसाइट पर Publish करना चाहते हैं?`
      )
    ) {
      return;
    }

    setBusy(true);
    const res = await saveMantraMonthToFirestore(workingMonth, target, qaReport.ok, userEmail);
    setBusy(false);
    if (!res.ok) {
      setNotice(`✖ त्रुटि: ${res.error}`);
      return;
    }
    setWorkingStatus(target);
    setNotice(
      target === "published"
        ? `🚀 ${workingMonth.month} सफलतापूर्वक divyaprabhavani.com/mantra-card पर पब्लिश हो गया!${res.backupCreated ? " (पिछले संस्करण का सुरक्षित बैकअप सहेजा गया)" : ""}`
        : `💾 ${workingMonth.month} Staging (Draft) के रूप में सुरक्षित सहेजा गया।`
    );
    await refreshMonths();
    const bks = await listMonthBackups(workingMonth.month);
    setBackups(bks);
  };

  const handleRollback = async (bk: MonthBackupRecord) => {
    if (userRole !== "admin") return;
    if (!window.confirm(`${bk.month} को ${new Date(bk.backedUpAt).toLocaleString("en-IN")} के बैकअप पर रोलबैक करें?`)) {
      return;
    }
    setBusy(true);
    const res = await rollbackMonthFromBackup(bk, userEmail);
    setBusy(false);
    if (res.ok) {
      setWorkingMonth(bk.snapshot);
      setWorkingStatus("published");
      setNotice(`✓ ${bk.month} पिछले बैकअप संस्करण पर सफलतापूर्वक रोलबैक हो गया!`);
      await refreshMonths();
    } else {
      setNotice(`✖ रोलबैक त्रुटि: ${res.error}`);
    }
  };

  return (
    <div className="space-y-5">
      {/* 4. Staleness & Health Monitor Banner */}
      <div
        className="rounded-2xl px-4 py-3 border text-xs flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor:
            staleness.status === "ok"
              ? "#EEF9F1"
              : staleness.status === "warning"
                ? "#FFFBEB"
                : "#FEF2F2",
          borderColor:
            staleness.status === "ok"
              ? "#86EFAC"
              : staleness.status === "warning"
                ? "#FCD34D"
                : "#FCA5A5",
          color:
            staleness.status === "ok"
              ? "#166534"
              : staleness.status === "warning"
                ? "#92400E"
                : "#991B1B",
        }}
      >
        <div className="flex items-center gap-2 font-medium">
          {staleness.status === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{staleness.message}</span>
        </div>
        <span className="text-[11px] opacity-80">
          Live Firestore Sync · 0 CDN Delay · Fallback Ready
        </span>
      </div>

      {notice && (
        <div
          className="rounded-xl px-4 py-2.5 text-xs border font-medium"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--accent-brass)",
            color: "var(--ink-primary)",
          }}
        >
          {notice}
        </div>
      )}

      {/* Top Import & Stored Months Card */}
      <section className="rounded-2xl p-4 sm:p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              🪔 आज का मंत्र कार्ड्स — Monthly JSON Import, QA &amp; Live Publish
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              DPV Festival Studio से बनी मासिक फ़ाइल (<code>jan-27.json</code>) आयात करें → QA व सभी दृश्य जाँचें → वेबसाइट पर पब्लिश करें।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={studioMonthInput}
              onChange={(e) => setStudioMonthInput(e.target.value)}
              aria-label="माह चुनें"
              className="px-2.5 py-1.5 rounded-xl border text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--accent-brass)",
                color: "var(--ink-primary)",
              }}
            />

            <button
              type="button"
              disabled={busy}
              onClick={() => handleAutoImportFromStudio(studioMonthInput)}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                borderColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
              }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} />
              <span>🔄 Studio फ़ोल्डर से Auto-Import करें</span>
            </button>

            <label
              className="px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-secondary)",
              }}
              title="वैकल्पिक: मैन्युअल JSON फ़ाइल चुनें"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>फ़ाइल चुनें</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleJsonImport(e.target.files?.[0] || null)}
              />
            </label>

            <label
              className="px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-brass)",
                color: "var(--accent-kumkum)",
                opacity: workingMonth ? 1 : 0.5,
              }}
              title="अधिकतम 500 KB प्रति चित्र (Storage Audit)"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>चित्र अपलोड (≤500 KB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={!workingMonth || busy}
                className="hidden"
                onChange={(e) => handleBatchImageUpload(e.target.files)}
              />
            </label>
          </div>
        </div>

        {studioReadyMonths.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: "var(--ink-muted)" }}>
            <span>Studio फ़ोल्डर में उपलब्ध महीने:</span>
            {studioReadyMonths.map((ym) => (
              <button
                key={ym}
                type="button"
                onClick={() => handleAutoImportFromStudio(ym)}
                className="px-2.5 py-0.5 rounded-full border font-semibold cursor-pointer"
                style={{
                  backgroundColor: studioMonthInput === ym ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                  borderColor: "var(--accent-brass)",
                  color: "var(--accent-kumkum)",
                }}
              >
                {ym}
              </button>
            ))}
          </div>
        )}

        {/* Saved Months in Firestore */}
        {storedMonths.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold" style={{ color: "var(--ink-muted)" }}>
              Firestore में सहेजे महीने:
            </span>
            {storedMonths.map((m) => {
              const active = workingMonth?.month === m.month;
              return (
                <button
                  key={m.month}
                  type="button"
                  onClick={() => handleSelectStoredMonth(m)}
                  className="px-3 py-1 rounded-full border text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: active ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                  }}
                >
                  {m.month} · {m.status === "published" ? "🟢 Published" : "🟡 Staging"}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {workingMonth && qaReport && (
        <>
          {/* 1. Data Contract / QA Summary + Action Bar */}
          <section className="rounded-2xl p-4 sm:p-5 pothi-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pothi text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                  {workingMonth.month} ({workingMonth.fileName || `${workingMonth.month}.json`})
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor: qaReport.ok ? "#DCFCE7" : "#FEE2E2",
                    color: qaReport.ok ? "#166534" : "#991B1B",
                  }}
                >
                  {qaReport.ok
                    ? `✅ QA PASS (${qaReport.totalDays} दिन · ${qaReport.totalCards} कार्ड)`
                    : `✖ QA FAILED (${qaReport.errors.length} त्रुटियाँ)`}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  style={{
                    backgroundColor: workingStatus === "published" ? "#DCFCE7" : "#FEF3C7",
                    color: workingStatus === "published" ? "#166534" : "#92400E",
                  }}
                >
                  स्थिति: {workingStatus === "published" ? "Published" : workingStatus === "staging" ? "Staging" : "Imported (Unsaved)"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSaveOrPublish("staging")}
                  className="px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <Save className="w-3.5 h-3.5" />
                  Staging सहेजें
                </button>

                <button
                  type="button"
                  disabled={busy || !qaReport.ok || userRole !== "admin"}
                  onClick={() => handleSaveOrPublish("published")}
                  className="px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: "#16803C",
                    color: "#FFFFFF",
                  }}
                >
                  <Send className="w-3.5 h-3.5" />
                  🚀 वेबसाइट पर Publish करें
                </button>
              </div>
            </div>

            {qaReport.errors.length > 0 && (
              <div className="rounded-xl p-3 text-xs space-y-1 border" style={{ backgroundColor: "#FEF2F2", borderColor: "#FCA5A5", color: "#991B1B" }}>
                <strong>Schema / QA त्रुटियाँ (Publish से पहले सुधार आवश्यक):</strong>
                {qaReport.errors.slice(0, 10).map((e, i) => (
                  <div key={i}>✖ {e}</div>
                ))}
                {qaReport.errors.length > 10 && <div>… और {qaReport.errors.length - 10} अन्य त्रुटियाँ</div>}
              </div>
            )}

            {qaReport.warnings.length > 0 && (
              <div className="rounded-xl p-3 text-xs space-y-1 border" style={{ backgroundColor: "#FFFBEB", borderColor: "#FCD34D", color: "#92400E" }}>
                {qaReport.warnings.slice(0, 5).map((w, i) => (
                  <div key={i}>⚠ {w}</div>
                ))}
              </div>
            )}

            {/* Multi-View Switcher (Calendar / Day 3-Card / Live Mobile) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="inline-flex rounded-full p-0.5 border text-xs" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer font-semibold"
                  style={{
                    backgroundColor: viewMode === "calendar" ? "var(--accent-kumkum)" : "transparent",
                    color: viewMode === "calendar" ? "#FAF6EE" : "var(--ink-secondary)",
                  }}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  कैलेंडर दृश्य
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("day")}
                  className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer font-semibold"
                  style={{
                    backgroundColor: viewMode === "day" ? "var(--accent-kumkum)" : "transparent",
                    color: viewMode === "day" ? "#FAF6EE" : "var(--ink-secondary)",
                  }}
                >
                  <Eye className="w-3.5 h-3.5" />
                  दिन के ३ कार्ड
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("mobile")}
                  className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer font-semibold"
                  style={{
                    backgroundColor: viewMode === "mobile" ? "var(--accent-kumkum)" : "transparent",
                    color: viewMode === "mobile" ? "#FAF6EE" : "var(--ink-secondary)",
                  }}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  लाइव मोबाइल प्रीव्यू
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full p-0.5 border text-xs" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("mr")}
                    className="px-2.5 py-0.5 rounded-full cursor-pointer font-semibold"
                    style={{
                      backgroundColor: previewLang === "mr" ? "var(--accent-kumkum)" : "transparent",
                      color: previewLang === "mr" ? "#FAF6EE" : "var(--ink-secondary)",
                    }}
                  >
                    मराठी
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("hi")}
                    className="px-2.5 py-0.5 rounded-full cursor-pointer font-semibold"
                    style={{
                      backgroundColor: previewLang === "hi" ? "var(--accent-kumkum)" : "transparent",
                      color: previewLang === "hi" ? "#FAF6EE" : "var(--ink-secondary)",
                    }}
                  >
                    हिंदी
                  </button>
                </div>
                <input
                  type="text"
                  value={sampleName}
                  onChange={(e) => setSampleName(e.target.value)}
                  placeholder="नमुना नाव"
                  className="px-2.5 py-1 rounded-lg border text-xs w-36"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
            </div>
          </section>

          {/* View 1: Monthly Calendar Grid */}
          {viewMode === "calendar" && (
            <section className="rounded-2xl p-4 pothi-card">
              <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                {WEEKDAYS_SHORT.map((w) => (
                  <div
                    key={w}
                    className="hidden sm:block text-center text-xs font-bold py-1.5 rounded-lg"
                    style={{ backgroundColor: "var(--bg-surface)", color: "var(--ink-muted)" }}
                  >
                    {w}
                  </div>
                ))}
                {Array.from({ length: workingMonth.days[0]?.weekdayIndex || 0 }).map((_, i) => (
                  <div key={`empty-${i}`} className="hidden sm:block rounded-xl bg-black/[0.02]" />
                ))}
                {workingMonth.days.map((day, idx) => {
                  const dqa = qaReport.byDate[day.date];
                  const isFest = String(day.mode || "").startsWith("festival");
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => {
                        setSelectedDayIdx(idx);
                        setMobileCardIdx(0);
                        setViewMode("day");
                      }}
                      className="text-left p-2.5 rounded-xl border transition-shadow hover:shadow-md cursor-pointer flex flex-col gap-1 min-h-[96px]"
                      style={{
                        backgroundColor: !dqa?.ok
                          ? "#FEF2F2"
                          : day.status === "approved"
                            ? "#F3FBF5"
                            : "var(--bg-elevated)",
                        borderColor: !dqa?.ok
                          ? "#FCA5A5"
                          : isFest
                            ? "var(--accent-kumkum)"
                            : "var(--border-subtle)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold" style={{ color: "var(--accent-kumkum)" }}>
                          {day.date.slice(8, 10)}
                        </span>
                        <span className="text-[10px] font-bold">
                          {!dqa?.ok ? "✖ QA" : day.status === "approved" ? "✅" : "⏳"}
                        </span>
                      </div>
                      <div className="text-[10px] truncate" style={{ color: "var(--ink-muted)" }}>
                        {(previewLang === "mr" ? day.tithi_mr : day.tithi_hi).split("•")[0]}
                      </div>
                      <div className="text-[10.5px] leading-snug line-clamp-2 mt-auto" style={{ color: "var(--ink-primary)" }}>
                        {day.summary || day.modeLabel_mr}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* View 2: Selected Day's 3-Card Live Canvas Audit */}
          {viewMode === "day" && activeDay && (
            <section className="rounded-2xl p-4 sm:p-5 pothi-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-pothi text-base font-bold" style={{ color: "var(--accent-kumkum)" }}>
                    {activeDay.date} · {previewLang === "mr" ? activeDay.tithi_mr : activeDay.tithi_hi}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>{activeDay.summary}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedDayIdx <= 0}
                    onClick={() => setSelectedDayIdx((i) => Math.max(0, i - 1))}
                    className="px-3 py-1 rounded-lg border text-xs cursor-pointer disabled:opacity-40"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    ← पिछला दिन
                  </button>
                  <button
                    type="button"
                    disabled={selectedDayIdx >= workingMonth.days.length - 1}
                    onClick={() => setSelectedDayIdx((i) => Math.min(workingMonth.days.length - 1, i + 1))}
                    className="px-3 py-1 rounded-lg border text-xs cursor-pointer disabled:opacity-40"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    अगला दिन →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeDay.cards.slice(0, 3).map((card, i) => (
                  <div
                    key={String(card.id)}
                    className="rounded-xl p-3 border space-y-2"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex items-center justify-between text-xs font-bold" style={{ color: "var(--accent-kumkum)" }}>
                      <span>कार्ड {i + 1} ({card.type || "mantra"})</span>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileCardIdx(i);
                          setViewMode("mobile");
                        }}
                        className="underline text-[11px] cursor-pointer"
                      >
                        मोबाइल प्रीव्यू →
                      </button>
                    </div>
                    <canvas
                      ref={(el) => {
                        dayCanvasRefs.current[i] = el;
                      }}
                      className="w-full h-auto rounded-lg shadow-sm block"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* View 3: Live Mobile Frame Preview (exact /mantra-card experience) */}
          {viewMode === "mobile" && activeDay && (
            <section className="rounded-2xl p-5 pothi-card flex flex-col items-center gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedDayIdx}
                  onChange={(e) => {
                    setSelectedDayIdx(Number(e.target.value));
                    setMobileCardIdx(0);
                  }}
                  className="px-3 py-1.5 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  {workingMonth.days.map((d, idx) => (
                    <option key={d.date} value={idx}>
                      {d.date} ({d.weekday_mr}) — {d.summary?.slice(0, 34)}
                    </option>
                  ))}
                </select>
                {[0, 1, 2].map((ci) => (
                  <button
                    key={ci}
                    type="button"
                    onClick={() => setMobileCardIdx(ci)}
                    className="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: mobileCardIdx === ci ? "var(--accent-kumkum)" : "var(--bg-surface)",
                      borderColor: mobileCardIdx === ci ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: mobileCardIdx === ci ? "#FAF6EE" : "var(--ink-secondary)",
                    }}
                  >
                    कार्ड {ci + 1}
                  </button>
                ))}
              </div>

              <div
                className="w-[340px] max-w-full rounded-[28px] p-3 border-4 shadow-xl"
                style={{ backgroundColor: "var(--bg-parchment)", borderColor: "#241B15" }}
              >
                <div className="text-center text-[11px] font-bold mb-2" style={{ color: "var(--accent-kumkum)" }}>
                  divyaprabhavani.com/mantra-card ({previewLang.toUpperCase()})
                </div>
                <canvas ref={mobileCanvasRef} className="w-full h-auto rounded-xl shadow-md block" />
              </div>
            </section>
          )}

          {/* 2. Backup History & 1-Click Rollback */}
          {backups.length > 0 && (
            <section className="rounded-2xl p-4 pothi-card space-y-2">
              <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--ink-primary)" }}>
                <History className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                सुरक्षित बैकअप इतिहास ({workingMonth.month}) — 1-Click Rollback
              </h3>
              <div className="space-y-1.5">
                {backups.slice(0, 5).map((bk) => (
                  <div
                    key={bk.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                  >
                    <span>
                      बैकअप: <strong>{new Date(bk.backedUpAt).toLocaleString("en-IN")}</strong> ({bk.totalDays} दिन · {bk.backedUpBy || "admin"})
                    </span>
                    {userRole === "admin" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRollback(bk)}
                        className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: "var(--accent-kumkum)", color: "var(--accent-kumkum)" }}
                      >
                        <RotateCcw className="w-3 h-3" />
                        रोलबैक करें
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
