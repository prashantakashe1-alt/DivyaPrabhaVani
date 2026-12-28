"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  type User,
} from "firebase/auth";
import { httpsCallable } from "firebase/functions";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Link2,
  Lock,
  Palette,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Moon,
  Trash2,
} from "lucide-react";
import { getFirebaseApp, getFirebaseAuth } from "@/lib/firebase/client";
import { getFunctions } from "firebase/functions";
import { AdminProfileMenu } from "@/components/admin/AdminProfileMenu";
import { getAllContentsForAdmin } from "@/lib/data/repository";
import type { ContentItem } from "@/lib/schemas/spiritual";
import {
  buildPosterCaptions,
  buildWeeklyAutoSchedule,
  getTodayIstDateIso,
  listSelectableSitePages,
  MORNING_SERIES_PLAYLIST,
  resolvePageForPoster,
  type PosterSectionKind,
  type PosterVerseChoice,
  type ScheduleSlotPeriod,
  type WeeklySlotItem,
} from "@/lib/admin/social-poster-resolver";
import {
  canvasToBlob,
  POSTER_THEMES,
  renderSocialPosterToCanvas,
  type PosterFormat,
  type PosterThemeId,
} from "@/lib/admin/social-poster-canvas";
import {
  deleteSocialPoster,
  listSocialPosters,
  saveSocialPoster,
  uploadPosterImagesToStorage,
  type SocialPosterRecord,
  type SocialPosterStatus,
} from "@/lib/admin/social-poster-store";
import { FacebookIcon, InstagramIcon } from "@/components/spiritual/SpiritualIcons";
import { SocialMultiPageStudio } from "@/components/admin/SocialMultiPageStudio";
import {
  FESTIVAL_POSTER_PRESETS,
  type FestivalPosterPreset,
} from "@/lib/seed/festival-spotlight";

const STATUS_LABELS: Record<SocialPosterStatus, { label: string; bg: string; color: string }> = {
  draft: { label: "ड्राफ्ट", bg: "#F3F4F6", color: "#4B5563" },
  ready: { label: "तैयार (Ready)", bg: "#F2E8D5", color: "#8E281B" },
  approved: { label: "अनुमोदित (Auto-Queue)", bg: "#DBEAFE", color: "#1E40AF" },
  scheduled: { label: "Scheduled", bg: "#FEF3C7", color: "#92400E" },
  published: { label: "Meta पर पब्लिश ✓", bg: "#DCFCE7", color: "#166534" },
  failed: { label: "त्रुटि (Retry)", bg: "#FEE2E2", color: "#991B1B" },
};

type AfterApproveMode = "next-slot" | "next-theme";

function sanitizeFilename(input: string): string {
  const ascii = input
    .toLowerCase()
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || "home";
}

function downloadCanvasImage(
  canvas: HTMLCanvasElement | null,
  filenameBase: string,
  ext: "png" | "jpg"
) {
  if (!canvas) return;
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  const url = canvas.toDataURL(mime, 0.95);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filenameBase}.${ext}`;
  a.click();
}

function nextThemeId(current: PosterThemeId): PosterThemeId {
  const idx = POSTER_THEMES.findIndex((t) => t.id === current);
  const next = POSTER_THEMES[(idx + 1) % POSTER_THEMES.length];
  return next.id;
}

export function SocialPosterStudio() {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<"admin" | "editor" | "none">("none");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [liveContents, setLiveContents] = useState<ContentItem[]>([]);
  const [history, setHistory] = useState<SocialPosterRecord[]>([]);

  // Simplified Guided Step States
  const [studioMode, setStudioMode] = useState<"single" | "festival" | "multipage">("single");
  const [selectedFestivalId, setSelectedFestivalId] = useState<string>(FESTIVAL_POSTER_PRESETS[0].id);
  const [weekMode, setWeekMode] = useState<"next-7-days" | "monday-sunday">("monday-sunday");
  const [startingSeriesPath, setStartingSeriesPath] = useState<string>(MORNING_SERIES_PLAYLIST[0].path);
  const [activeSlotKey, setActiveSlotKey] = useState<string>("");
  const [showCustomControls, setShowCustomControls] = useState(false);
  const [showMetaGuide, setShowMetaGuide] = useState(false);
  const [afterApproveMode, setAfterApproveMode] = useState<AfterApproveMode>("next-slot");

  // Poster Content & Design State
  const [urlInput, setUrlInput] = useState("https://divyaprabhavani.com/chalisa/hanuman-chalisa");
  const [canonicalUrl, setCanonicalUrl] = useState("https://divyaprabhavani.com/chalisa/hanuman-chalisa");
  const [sectionKind, setSectionKind] = useState<PosterSectionKind>("arunodaya");
  const [sectionLabel, setSectionLabel] = useState("अरुणोदय पाठ");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [verseChoices, setVerseChoices] = useState<PosterVerseChoice[]>([]);
  const [selectedChoiceId, setSelectedChoiceId] = useState("");
  const [partLabel, setPartLabel] = useState("");
  const [verseText, setVerseText] = useState("");
  const [meaningText, setMeaningText] = useState("");
  const [themeId, setThemeId] = useState<PosterThemeId>("pothi-cream");

  const [showDayBadge, setShowDayBadge] = useState(true);
  const [dayBadgeText, setDayBadgeText] = useState("प्रातःकाल पावन स्मरण");
  const [showQr, setShowQr] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const [optionalPhotoUrl, setOptionalPhotoUrl] = useState<string | undefined>(undefined);
  const [optionalPhotoCredit, setOptionalPhotoCredit] = useState<string | undefined>(undefined);
  const [photoCorsBlocked, setPhotoCorsBlocked] = useState(false);

  const [captionLang, setCaptionLang] = useState<"hi" | "mr">("hi");
  const [captionHi, setCaptionHi] = useState("");
  const [captionMr, setCaptionMr] = useState("");
  const [copiedCaption, setCopiedCaption] = useState(false);

  const [statusValue, setStatusValue] = useState<SocialPosterStatus>("ready");
  const [scheduledDate, setScheduledDate] = useState(() => getTodayIstDateIso());
  const [scheduledSlot, setScheduledSlot] = useState<ScheduleSlotPeriod>("morning");
  const [editingRecord, setEditingRecord] = useState<SocialPosterRecord | null>(null);

  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState<SocialPosterStatus | "all">("all");
  const [busyAction, setBusyAction] = useState<"save" | "approve" | "publishNow" | null>(null);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);

  const igCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewSectionRef = useRef<HTMLElement | null>(null);

  const selectablePages = useMemo(() => listSelectableSitePages(liveContents), [liveContents]);

  const weeklyPlan = useMemo(
    () =>
      buildWeeklyAutoSchedule(
        weekMode,
        history
          .filter((r) => r.status === "approved" || r.status === "scheduled" || r.status === "published")
          .map((r) => ({ url: r.url, verseId: r.verseId, verseText: r.verseText })),
        liveContents,
        startingSeriesPath
      ),
    [weekMode, history, liveContents, startingSeriesPath]
  );

  const slotStatusMap = useMemo(() => {
    const map = new Map<string, SocialPosterRecord>();
    for (const r of history) {
      if (r.scheduledDate && (r.scheduledSlot === "morning" || r.scheduledSlot === "evening")) {
        const key = `${r.scheduledDate}_${r.scheduledSlot}`;
        if (!map.has(key)) map.set(key, r);
      }
    }
    return map;
  }, [history]);

  const applyResolvedSource = useCallback(
    (
      rawUrl: string,
      contentsPool: ContentItem[],
      opts?: {
        preferredVerseId?: string;
        theme?: PosterThemeId;
        dayBadge?: string;
        dateIso?: string;
        slotPeriod?: ScheduleSlotPeriod;
        slotKey?: string;
      }
    ) => {
      const resolved = resolvePageForPoster(rawUrl, contentsPool);
      if (!resolved) {
        setStudioNotice(
          "यह URL हमारी वेबसाइट की सूची में नहीं मिला — कृपया सही दिव्य प्रभा वाणी लिंक डालें या सूची से चुनें।"
        );
        return;
      }
      setEditingRecord(null);
      setActiveSlotKey(opts?.slotKey || "");
      setCanonicalUrl(resolved.canonicalUrl);
      setUrlInput(resolved.canonicalUrl);
      setSectionKind(resolved.sectionKind);
      setSectionLabel(resolved.sectionLabel);
      setTitle(resolved.title);
      setSubtitle(resolved.subtitle);
      setVerseChoices(resolved.verseChoices);

      const chosen =
        (opts?.preferredVerseId &&
          resolved.verseChoices.find((c) => c.id === opts.preferredVerseId)) ||
        resolved.verseChoices[0];
      setSelectedChoiceId(chosen?.id || "");
      setPartLabel(chosen?.partLabel || "");
      setVerseText(chosen?.verseText || "");
      setMeaningText(chosen?.meaningText || "");

      setThemeId(opts?.theme || "pothi-cream");
      setDayBadgeText(opts?.dayBadge || resolved.defaultDayBadge);
      setOptionalPhotoUrl(resolved.optionalPhotoUrl);
      setOptionalPhotoCredit(resolved.optionalPhotoCredit);

      const caps = buildPosterCaptions(
        resolved.sectionLabel,
        chosen?.partLabel ? `${resolved.title} (${chosen.partLabel})` : resolved.title,
        resolved.canonicalUrl,
        chosen?.verseText || "",
        chosen?.meaningText || ""
      );
      setCaptionHi(caps.captionHi);
      setCaptionMr(caps.captionMr);

      setStatusValue("ready");
      if (opts?.dateIso) setScheduledDate(opts.dateIso);
      if (opts?.slotPeriod) setScheduledSlot(opts.slotPeriod);
      setStudioNotice(null);
    },
    []
  );

  const applyWeeklySlot = useCallback(
    (slot: WeeklySlotItem, contentsPool: ContentItem[]) => {
      applyResolvedSource(slot.recommendedPath, contentsPool, {
        preferredVerseId: slot.preferredVerseChoiceId,
        theme: slot.recommendedTheme,
        dayBadge: slot.recommendedDayBadge,
        dateIso: slot.dateIso,
        slotPeriod: slot.slotPeriod,
        slotKey: slot.slotKey,
      });
    },
    [applyResolvedSource]
  );

  // Firebase Auth & Initial Load
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setUserRole("none");
        setAuthLoading(false);
        return;
      }
      try {
        const token = await u.getIdTokenResult();
        const role = token.claims.role;
        if (role === "admin" || role === "editor") {
          setUserRole(role);
          const [contents, savedPosters] = await Promise.all([
            getAllContentsForAdmin(),
            listSocialPosters(),
          ]);
          setLiveContents(contents);
          setHistory(savedPosters);

          // Automatically load today's or first unapproved weekly slot!
          const initialWeek = buildWeeklyAutoSchedule(
            "monday-sunday",
            savedPosters
              .filter((r) => r.status === "approved" || r.status === "scheduled" || r.status === "published")
              .map((r) => ({ url: r.url, verseId: r.verseId, verseText: r.verseText })),
            contents
          );
          const takenKeys = new Set(
            savedPosters
              .filter((r) => r.scheduledDate && r.scheduledSlot)
              .map((r) => `${r.scheduledDate}_${r.scheduledSlot}`)
          );
          const todayIso = getTodayIstDateIso();
          const nextUnscheduled =
            initialWeek.find((s) => s.dateIso >= todayIso && !takenKeys.has(s.slotKey)) ||
            initialWeek.find((s) => !takenKeys.has(s.slotKey)) ||
            initialWeek[0];

          if (nextUnscheduled) {
            applyWeeklySlot(nextUnscheduled, contents);
          } else {
            applyResolvedSource("https://divyaprabhavani.com/chalisa/hanuman-chalisa", contents);
          }
        } else {
          setUserRole("none");
        }
      } catch {
        setUserRole("none");
      } finally {
        setAuthLoading(false);
      }
    });
  }, [applyResolvedSource, applyWeeklySlot]);

  // Re-render both Instagram & Facebook canvases cleanly
  useEffect(() => {
    if (userRole === "none" || !title) return;
    let cancelled = false;
    const renderBoth = async () => {
      const cfg = {
        canonicalUrl,
        sectionKind,
        sectionLabel,
        title,
        partLabel,
        subtitle,
        verseText,
        meaningText,
        themeId,
        layoutMode: studioMode === "festival" ? ("festival-hero" as const) : ("standard" as const),
        showDayBadge,
        dayBadgeText,
        showQr,
        showPhoto,
        optionalPhotoUrl,
        optionalPhotoCredit,
      };
      let corsBlocked = false;
      if (igCanvasRef.current) {
        const res = await renderSocialPosterToCanvas(igCanvasRef.current, cfg, "instagram");
        if (res.photoCorsBlocked) corsBlocked = true;
      }
      if (fbCanvasRef.current) {
        const res = await renderSocialPosterToCanvas(fbCanvasRef.current, cfg, "facebook");
        if (res.photoCorsBlocked) corsBlocked = true;
      }
      if (!cancelled) {
        setPhotoCorsBlocked(corsBlocked);
      }
    };
    const timer = window.setTimeout(renderBoth, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    userRole,
    canonicalUrl,
    sectionKind,
    sectionLabel,
    title,
    partLabel,
    subtitle,
    verseText,
    meaningText,
    themeId,
    studioMode,
    showDayBadge,
    dayBadgeText,
    showQr,
    showPhoto,
    optionalPhotoUrl,
    optionalPhotoCredit,
  ]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase Auth कॉन्फ़िगर नहीं है।");
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch {
      setAuthError("ईमेल या पासवर्ड गलत है, अथवा यह खाता सक्रिय नहीं है।");
    } finally {
      setSigningIn(false);
    }
  };

  const handleSelectVerseChoice = (choiceId: string) => {
    setSelectedChoiceId(choiceId);
    const chosen = verseChoices.find((c) => c.id === choiceId);
    if (chosen) {
      setVerseText(chosen.verseText);
      setMeaningText(chosen.meaningText);
      setPartLabel(chosen.partLabel || "");
      const caps = buildPosterCaptions(
        sectionLabel,
        chosen.partLabel ? `${title} (${chosen.partLabel})` : title,
        canonicalUrl,
        chosen.verseText,
        chosen.meaningText
      );
      setCaptionHi(caps.captionHi);
      setCaptionMr(caps.captionMr);
    }
  };

  const handleCopyCaption = async () => {
    const text = captionLang === "hi" ? captionHi : captionMr;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleDownload = (format: PosterFormat, ext: "png" | "jpg") => {
    const slug = sanitizeFilename(canonicalUrl);
    const targetCanvas = format === "instagram" ? igCanvasRef.current : fbCanvasRef.current;
    downloadCanvasImage(targetCanvas, `DivyaPrabhaVani-${slug}-${format}`, ext);
  };

  const handleDownloadBoth = () => {
    handleDownload("instagram", "png");
    setTimeout(() => handleDownload("facebook", "png"), 250);
  };

  const saveRecordInternal = async (
    targetStatus: SocialPosterStatus,
    uploadImages: boolean
  ): Promise<SocialPosterRecord | null> => {
    if (!user || !title.trim()) return null;
    const now = new Date().toISOString();
    const recordId =
      editingRecord?.id ||
      `poster-${scheduledDate || getTodayIstDateIso()}-${scheduledSlot}-${Date.now()}`;

    let igImageUrl = editingRecord?.igImageUrl;
    let fbImageUrl = editingRecord?.fbImageUrl;
    let storageMsg = "";

    if (uploadImages && igCanvasRef.current && fbCanvasRef.current) {
      const [igBlob, fbBlob] = await Promise.all([
        canvasToBlob(igCanvasRef.current, "image/png"),
        canvasToBlob(fbCanvasRef.current, "image/png"),
      ]);
      const uploadRes = await uploadPosterImagesToStorage(recordId, igBlob, fbBlob);
      if (uploadRes.igImageUrl) igImageUrl = uploadRes.igImageUrl;
      if (uploadRes.fbImageUrl) fbImageUrl = uploadRes.fbImageUrl;
      if (uploadRes.error) {
        storageMsg = ` (Storage नोट: ${uploadRes.error})`;
      }
    }

    const record: SocialPosterRecord = {
      id: recordId,
      url: canonicalUrl,
      title: title.trim(),
      sectionLabel: sectionLabel.trim(),
      verseText,
      meaningText,
      captionHi,
      captionMr,
      dayBadge: dayBadgeText,
      themeId,
      verseId: selectedChoiceId,
      partLabel,
      showDayBadge,
      showQr,
      showPhoto,
      status: targetStatus,
      scheduledDate,
      scheduledSlot,
      ...(targetStatus === "approved" || targetStatus === "scheduled"
        ? {
            approvedAt: editingRecord?.approvedAt || now,
            approvedBy: user.email || "admin",
          }
        : {}),
      ...(igImageUrl ? { igImageUrl } : {}),
      ...(fbImageUrl ? { fbImageUrl } : {}),
      createdAt: editingRecord?.createdAt || now,
      updatedAt: now,
      ...(targetStatus === "published"
        ? { publishedAt: editingRecord?.publishedAt || now }
        : {}),
      createdBy: editingRecord?.createdBy || user.email || "admin",
    };

    const res = await saveSocialPoster(record);
    if (!res.ok) return null;

    setEditingRecord(record);
    setStatusValue(targetStatus);
    setHistory((prev) =>
      [record, ...prev.filter((p) => p.id !== record.id)].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      )
    );
    if (storageMsg && !res.savedToCloud) {
      setStudioNotice(`स्थानीय सहेजा गया${storageMsg}`);
    }
    return record;
  };

  const handleSaveDraft = async () => {
    setBusyAction("save");
    const saved = await saveRecordInternal(statusValue === "published" ? "published" : "ready", false);
    setBusyAction(null);
    if (saved) {
      setStudioNotice(`"${saved.title}" ड्राफ्ट के रूप में सहेजा गया ✓`);
    }
  };

  const handleApproveAndPrepareNext = async () => {
    setBusyAction("approve");
    const approved = await saveRecordInternal("approved", true);
    setBusyAction(null);
    if (!approved) return;

    if (afterApproveMode === "next-theme") {
      const nextTheme = nextThemeId(themeId);
      setThemeId(nextTheme);
      const nextThemeMeta = POSTER_THEMES.find((t) => t.id === nextTheme);
      setStudioNotice(
        `✓ "${approved.title}" Approve होकर ऑटो-अपलोड कतार में जुड़ गया! अब अगली थीम (${nextThemeMeta?.shortLabel}) का प्रीव्यू तैयार है।`
      );
      return;
    }

    // Auto-advance to next unapproved Weekly Slot
    const updatedKeys = new Set(
      [approved, ...history]
        .filter((r) => r.scheduledDate && r.scheduledSlot)
        .map((r) => `${r.scheduledDate}_${r.scheduledSlot}`)
    );
    const currentIndex = weeklyPlan.findIndex((s) => s.slotKey === activeSlotKey);
    const orderedCandidates =
      currentIndex >= 0
        ? [...weeklyPlan.slice(currentIndex + 1), ...weeklyPlan.slice(0, currentIndex)]
        : weeklyPlan;
    const nextSlot = orderedCandidates.find((s) => !updatedKeys.has(s.slotKey));

    if (nextSlot) {
      applyWeeklySlot(nextSlot, liveContents);
      setStudioNotice(
        `✓ "${approved.title}" Approve होकर कतार में जुड़ गया! अब अगला स्लॉट "${nextSlot.dayNameHi} (${nextSlot.slotLabelHi})" तैयार है।`
      );
    } else {
      setStudioNotice(
        `✓ "${approved.title}" Approve हो गया! इस सप्ताह के सभी १४ स्लॉट तैयार हैं।`
      );
    }
  };

  const handleTriggerMetaPublishNow = async () => {
    setBusyAction("publishNow");
    const saved = editingRecord?.status === "approved" && editingRecord.igImageUrl
      ? editingRecord
      : await saveRecordInternal("approved", true);
    if (!saved) {
      setBusyAction(null);
      return;
    }

    try {
      const app = getFirebaseApp();
      if (!app) {
        setStudioNotice("Firebase ऐप कॉन्फ़िगर नहीं है।");
        setBusyAction(null);
        return;
      }
      const functions = getFunctions(app, "asia-south1");
      const triggerFn = httpsCallable<{ posterId: string }, { ok: boolean; message: string }>(
        functions,
        "triggerSocialPosterNow"
      );
      const result = await triggerFn({ posterId: saved.id });
      const refreshed = await listSocialPosters();
      setHistory(refreshed);
      const updated = refreshed.find((r) => r.id === saved.id);
      if (updated) {
        setEditingRecord(updated);
        setStatusValue(updated.status);
      }
      setStudioNotice(result.data?.message || "Meta पब्लिश प्रक्रिया पूर्ण हुई।");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Cloud Function उपलब्ध नहीं है";
      setStudioNotice(
        `अभी Cloud Function (Blaze + Meta App) सक्रिय नहीं है (${msg})। पोस्टर Firebase Storage व कतार में सुरक्षित सहेजा जा चुका है — आप चाहें तो PNG डाउनलोड कर सकते हैं।`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleStatusChange = async (item: SocialPosterRecord, nextStatus: SocialPosterStatus) => {
    const now = new Date().toISOString();
    const updated: SocialPosterRecord = {
      ...item,
      status: nextStatus,
      updatedAt: now,
      ...(nextStatus === "approved" && !item.approvedAt ? { approvedAt: now } : {}),
      ...(nextStatus === "published" ? { publishedAt: item.publishedAt || now } : {}),
    };
    const res = await saveSocialPoster(updated);
    if (res.ok) {
      setHistory((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      if (editingRecord?.id === updated.id) {
        setEditingRecord(updated);
        setStatusValue(nextStatus);
      }
    }
  };

  const handleLoadFromHistory = (item: SocialPosterRecord) => {
    const resolved = resolvePageForPoster(item.url, liveContents);
    setEditingRecord(item);
    setActiveSlotKey(
      item.scheduledDate && item.scheduledSlot ? `${item.scheduledDate}_${item.scheduledSlot}` : ""
    );
    setCanonicalUrl(item.url);
    setUrlInput(item.url);
    setSectionKind(resolved?.sectionKind || "arunodaya");
    setSectionLabel(item.sectionLabel || resolved?.sectionLabel || "अरुणोदय पाठ");
    setTitle(item.title);
    setSubtitle(resolved?.subtitle || "");
    setVerseChoices(resolved?.verseChoices || []);
    setSelectedChoiceId(item.verseId || "");
    setPartLabel(item.partLabel || "");
    setVerseText(item.verseText);
    setMeaningText(item.meaningText);
    setCaptionHi(item.captionHi);
    setCaptionMr(item.captionMr);
    setThemeId(item.themeId || "pothi-cream");
    setDayBadgeText(item.dayBadge);
    setShowDayBadge(item.showDayBadge);
    setShowQr(item.showQr);
    setShowPhoto(item.showPhoto);
    setStatusValue(item.status);
    setScheduledDate(item.scheduledDate || getTodayIstDateIso());
    setScheduledSlot(item.scheduledSlot === "evening" ? "evening" : "morning");
    setOptionalPhotoUrl(resolved?.optionalPhotoUrl);
    setOptionalPhotoCredit(resolved?.optionalPhotoCredit);
    setStudioNotice(`"${item.title}" को इतिहास से लोड किया गया।`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteFromHistory = async (id: string) => {
    const res = await deleteSocialPoster(id);
    if (res.ok) {
      setHistory((prev) => prev.filter((p) => p.id !== id));
      if (editingRecord?.id === id) setEditingRecord(null);
      setStudioNotice("पोस्टर रिकॉर्ड सूची से हटाया गया।");
    }
  };

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return history.filter((item) => {
      if (historyFilter !== "all" && item.status !== historyFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q)
      );
    });
  }, [history, historyFilter, historySearch]);

  const approvedCount = useMemo(
    () => history.filter((h) => h.status === "approved" || h.status === "scheduled").length,
    [history]
  );

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm" style={{ color: "var(--ink-muted)" }}>
        सोशल मीडिया स्टूडियो सत्र जाँचा जा रहा है...
      </div>
    );
  }

  if (!user || userRole === "none") {
    return (
      <div className="max-w-md mx-auto px-4 py-12 space-y-6">
        <div className="rounded-3xl p-6 sm:p-8 pothi-card space-y-5">
          <div className="text-center space-y-2">
            <span
              className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
              style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)" }}
            >
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              सोशल मीडिया पोस्टर स्टूडियो — लॉगिन
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              यह अनुभाग केवल अधिकृत दिव्य प्रभा वाणी एडमिन / संपादक खातों के लिए है।
            </p>
          </div>

          {user && userRole === "none" && (
            <div
              className="rounded-xl p-3 text-xs flex items-start gap-2 border"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-kumkum)", color: "var(--accent-kumkum)" }}
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>आपके खाते ({user.email}) को एडमिन अनुमति प्राप्त नहीं है।</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                ईमेल
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@divyaprabhavani.com"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                पासवर्ड
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs" style={{ color: "var(--accent-kumkum)" }}>
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              {signingIn ? "सत्यापित हो रहा है..." : "सुरक्षित लॉगिन करें"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      {/* Compact Header + Simple 4-Step Flow Indicator */}
      <header className="rounded-2xl p-4 pothi-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--accent-kumkum)",
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>CMS (/admin)</span>
              </Link>
              <Link
                href="/admin/video-studio"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--accent-gold)",
                  color: "var(--accent-kumkum)",
                }}
              >
                <Film className="w-3.5 h-3.5" />
                <span>शॉर्ट वीडियो स्टूडियो</span>
              </Link>
              <span
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: "var(--accent-kumkum-soft)", color: "var(--accent-kumkum)" }}
              >
                ऑटो-कतार: {approvedCount} अनुमोदित
              </span>
            </div>
            <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              सोशल मीडिया स्टूडियो — सरल ४-चरण प्रवाह
            </h1>
          </div>

          <AdminProfileMenu user={user} role={userRole === "editor" ? "editor" : "admin"} />
        </div>

        {/* Studio Mode Switcher: Daily 2-3 Line Poster vs Multi-Page Full Pothi / Carousel */}
        <div
          className="flex flex-wrap items-center gap-2 pt-2 border-t"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setStudioMode("single")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: studioMode === "single" ? "var(--accent-kumkum)" : "var(--bg-surface)",
              borderColor: studioMode === "single" ? "var(--accent-kumkum)" : "var(--border-subtle)",
              color: studioMode === "single" ? "#FAF6EE" : "var(--ink-primary)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>दैनिक पोस्टर (२–३ पंक्तियाँ • IG + FB)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStudioMode("festival");
              const preset =
                FESTIVAL_POSTER_PRESETS.find((p) => p.id === selectedFestivalId) ??
                FESTIVAL_POSTER_PRESETS[0];
              setUrlInput(preset.canonicalUrl);
              setCanonicalUrl(preset.canonicalUrl);
              setSectionKind(preset.sectionKind);
              setSectionLabel(preset.sectionLabel);
              setTitle(preset.title);
              setPartLabel("");
              setSubtitle(preset.subtitle);
              setVerseText(preset.verseText);
              setMeaningText(preset.meaningText);
              setDayBadgeText(preset.dayBadgeText);
              setShowDayBadge(true);
              setShowQr(true);
              setShowPhoto(true);
              setOptionalPhotoUrl(preset.photoUrl);
              setOptionalPhotoCredit(undefined);
              setThemeId(preset.recommendedTheme);
              setCaptionHi(preset.captionHi);
              setCaptionMr(preset.captionMr);
              setShowCustomControls(true);
              setStudioNotice(`पर्व एवं जयंती मोड: '${preset.label}' लोड हो गया — IG + FB तुरंत डाउनलोड करें!`);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: studioMode === "festival" ? "var(--accent-kumkum)" : "var(--bg-surface)",
              borderColor: studioMode === "festival" ? "var(--accent-kumkum)" : "var(--accent-brass)",
              color: studioMode === "festival" ? "#FAF6EE" : "var(--accent-kumkum)",
            }}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>पर्व एवं जयंती मोड (Datta Jayanti / उत्सव • IG + FB)</span>
          </button>

          <button
            type="button"
            onClick={() => setStudioMode("multipage")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: studioMode === "multipage" ? "var(--accent-kumkum)" : "var(--bg-surface)",
              borderColor: studioMode === "multipage" ? "var(--accent-kumkum)" : "var(--accent-brass)",
              color: studioMode === "multipage" ? "#FAF6EE" : "var(--accent-kumkum)",
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>संपूर्ण पाठ — बहु-पृष्ठ पोथी / कैरोसेल (२–३+ पृष्ठ, जैसे श्री शिव चालीसा)</span>
          </button>
        </div>

        {/* 4-Step Flow Strip (for Single Daily Poster mode) */}
        {studioMode === "single" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { num: "1", label: "चयन / साप्ताहिक कतार" },
              { num: "2", label: "IG + FB + कैप्शन प्रीव्यू" },
              { num: "3", label: "Approve → अगला ड्राफ्ट" },
              { num: "4", label: "Meta ऑटो-अपलोड / डाउनलोड" },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl px-3 py-2 flex items-center gap-2 border"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <span
                  className="w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-bold shrink-0"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                >
                  {step.num}
                </span>
                <span className="font-medium truncate" style={{ color: "var(--ink-primary)" }}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </header>

      {studioMode === "multipage" ? (
        <SocialMultiPageStudio liveContents={liveContents} />
      ) : (
        <>

      {studioNotice && (
        <div
          className="rounded-xl px-4 py-2.5 text-xs border flex items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--accent-brass)",
            color: "var(--ink-primary)",
          }}
        >
          <span>{studioNotice}</span>
          <button
            type="button"
            onClick={() => setStudioNotice(null)}
            className="underline cursor-pointer text-[11px] shrink-0"
            style={{ color: "var(--ink-muted)" }}
          >
            बंद करें
          </button>
        </div>
      )}

      {/* FESTIVAL / JAYANTI MODE QUICK PANEL */}
      {studioMode === "festival" && (
        <section
          className="rounded-2xl p-5 pothi-card space-y-4 border-2"
          style={{ borderColor: "var(--accent-brass)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
                पर्व एवं जयंती शुभकामना स्टूडियो (Festival / Jayanti Mode)
              </h2>
              <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                एक क्लिक में जयंती/पर्व चुनें, अपनी कलाकृति अपलोड करें या ६ थीम में से कोई भी चुनकर तुरंत Instagram व Facebook पोस्टर डाउनलोड करें।
              </p>
            </div>
            <label
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-brass)",
                color: "var(--accent-kumkum)",
              }}
            >
              <span>कंप्यूटर से चित्र चुनें</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const blobUrl = URL.createObjectURL(file);
                  setOptionalPhotoUrl(blobUrl);
                  setShowPhoto(true);
                  setStudioNotice(`चित्र '${file.name}' पोस्टर में जोड़ दिया गया!`);
                }}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {FESTIVAL_POSTER_PRESETS.map((preset: FestivalPosterPreset) => {
              const active = selectedFestivalId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedFestivalId(preset.id);
                    setUrlInput(preset.canonicalUrl);
                    setCanonicalUrl(preset.canonicalUrl);
                    setSectionKind(preset.sectionKind);
                    setSectionLabel(preset.sectionLabel);
                    setTitle(preset.title);
                    setPartLabel("");
                    setSubtitle(preset.subtitle);
                    setVerseText(preset.verseText);
                    setMeaningText(preset.meaningText);
                    setDayBadgeText(preset.dayBadgeText);
                    setShowDayBadge(true);
                    setShowQr(true);
                    setShowPhoto(true);
                    setOptionalPhotoUrl(preset.photoUrl);
                    setOptionalPhotoCredit(undefined);
                    setThemeId(preset.recommendedTheme);
                    setCaptionHi(preset.captionHi);
                    setCaptionMr(preset.captionMr);
                    setStudioNotice(`'${preset.label}' प्रीसेट लोड हो गया — नीचे प्रीव्यू देखकर डाउनलोड करें।`);
                  }}
                  className="px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-surface)",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: active ? "#FAF6EE" : "var(--ink-primary)",
                  }}
                >
                  ✦ {preset.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STEP 1: Simple Selection + Weekly Mon–Sun Morning/Evening Auto-Planner */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pothi text-lg flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
              <Calendar className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
              <span>चरण 1 — साप्ताहिक कतार (प्रातः क्रमवार शृंखला + साँझ आरती)</span>
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              सुबह एक पाठ के सभी भाग क्रमशः पूरे होने के बाद ही अगला पाठ शुरू होगा; साँझ को वार अनुसार आरती/मंदिर लोड होगा।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={startingSeriesPath}
              onChange={(e) => setStartingSeriesPath(e.target.value)}
              aria-label="प्रातः क्रमवार पाठ शृंखला"
              className="px-3 py-1.5 rounded-full border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {MORNING_SERIES_PLAYLIST.map((s) => (
                <option key={s.path} value={s.path}>
                  प्रातः शृंखला: {s.label}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-full p-0.5 border text-xs" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
              <button
                type="button"
                onClick={() => setWeekMode("monday-sunday")}
                className="px-3 py-1 rounded-full cursor-pointer"
                style={{
                  backgroundColor: weekMode === "monday-sunday" ? "var(--accent-kumkum)" : "transparent",
                  color: weekMode === "monday-sunday" ? "#FAF6EE" : "var(--ink-secondary)",
                }}
              >
                सोम–रवि
              </button>
              <button
                type="button"
                onClick={() => setWeekMode("next-7-days")}
                className="px-3 py-1 rounded-full cursor-pointer"
                style={{
                  backgroundColor: weekMode === "next-7-days" ? "var(--accent-kumkum)" : "transparent",
                  color: weekMode === "next-7-days" ? "#FAF6EE" : "var(--ink-secondary)",
                }}
              >
                आज से ७ दिन
              </button>
            </div>
          </div>
        </div>

        {/* 7-Day Horizontal Grid (Mon-Sun Morning/Evening) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {Array.from({ length: 7 }, (_, dayIdx) => {
            const morning = weeklyPlan[dayIdx * 2];
            const evening = weeklyPlan[dayIdx * 2 + 1];
            if (!morning || !evening) return null;
            const mDone = slotStatusMap.get(morning.slotKey);
            const eDone = slotStatusMap.get(evening.slotKey);

            return (
              <div
                key={morning.dateIso}
                className="rounded-xl p-2.5 border space-y-1.5"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                    {morning.dayNameHi}
                  </span>
                  <span style={{ color: "var(--ink-muted)" }}>{morning.dateIso.slice(5)}</span>
                </div>

                {[
                  { slot: morning, done: mDone, icon: Sun, tag: "प्रातः" },
                  { slot: evening, done: eDone, icon: Moon, tag: "साँझ" },
                ].map(({ slot, done, icon: Icon, tag }) => {
                  const isActive = activeSlotKey === slot.slotKey;
                  return (
                    <button
                      key={slot.slotKey}
                      type="button"
                      onClick={() => {
                        applyWeeklySlot(slot, liveContents);
                        previewSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer space-y-0.5"
                      style={{
                        backgroundColor: isActive
                          ? "var(--accent-kumkum)"
                          : done
                          ? "#ECFDF5"
                          : "var(--bg-surface)",
                        borderColor: isActive
                          ? "var(--accent-kumkum)"
                          : done
                          ? "#6EE7B7"
                          : "var(--border-subtle)",
                        color: isActive ? "#FAF6EE" : "var(--ink-primary)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <Icon className="w-3 h-3" />
                          <span>{tag}</span>
                        </span>
                        {done && (
                          <CheckCircle2
                            className="w-3 h-3 shrink-0"
                            style={{ color: isActive ? "#F2D18A" : "#059669" }}
                          />
                        )}
                      </div>
                      <p className="truncate opacity-90 text-[10px] font-medium">
                        {slot.source.title}
                      </p>
                      {slot.preferredVerseChoiceId && (
                        <p className="truncate opacity-75 text-[9px]">
                          {slot.source.verseChoices.find((v) => v.id === slot.preferredVerseChoiceId)?.partLabel ||
                            slot.source.verseChoices.find((v) => v.id === slot.preferredVerseChoiceId)?.label ||
                            ""}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Simple Page + Verse Part Picker Row */}
        <div className="grid gap-3 md:grid-cols-3 pt-1">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
              अन्य पेज चुनें ({selectablePages.length} पेज)
            </label>
            <select
              value={
                selectablePages.find(
                  (o) => `https://divyaprabhavani.com${o.path === "/" ? "/" : o.path}` === canonicalUrl
                )?.path || ""
              }
              onChange={(e) => {
                if (e.target.value) applyResolvedSource(e.target.value, liveContents);
              }}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="">-- वेबसाइट पेज चुनें --</option>
              {Array.from(new Set(selectablePages.map((p) => p.group))).map((grp) => (
                <optgroup key={grp} label={grp}>
                  {selectablePages
                    .filter((p) => p.group === grp)
                    .map((opt) => (
                      <option key={opt.path} value={opt.path}>
                        {opt.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
              स्वतः विभाजित श्लोक / भाग चुनें ({verseChoices.length})
            </label>
            <select
              value={selectedChoiceId}
              onChange={(e) => handleSelectVerseChoice(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {verseChoices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold flex items-center gap-1" style={{ color: "var(--ink-secondary)" }}>
              <Link2 className="w-3 h-3" />
              <span>या सीधा URL डालें</span>
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyResolvedSource(urlInput, liveContents);
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
              <button
                type="button"
                onClick={() => applyResolvedSource(urlInput, liveContents)}
                className="px-3 py-2 rounded-xl text-xs font-medium cursor-pointer shrink-0 inline-flex items-center gap-1"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>लोड</span>
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Optional Fine-Tune Controls */}
        <div className="border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
          <button
            type="button"
            onClick={() => setShowCustomControls((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            style={{ color: "var(--accent-kumkum)" }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>पाठ या डिज़ाइन कस्टमाइज़ करें (शीर्षक, QR, फ़ोटो — वैकल्पिक)</span>
            {showCustomControls ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showCustomControls && (
            <div className="mt-3 grid gap-4 md:grid-cols-2 rounded-xl p-4 sandal-surface">
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>पोस्टर शीर्षक</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                  <div>
                    <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>भाग लेबल (जैसे भाग 1/5)</label>
                    <input
                      type="text"
                      value={partLabel}
                      onChange={(e) => setPartLabel(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>मुख्य पावन पाठ / श्लोक</label>
                  <textarea
                    rows={3}
                    value={verseText}
                    onChange={(e) => setVerseText(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                </div>
                <div>
                  <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>संक्षिप्त भावार्थ</label>
                  <textarea
                    rows={2}
                    value={meaningText}
                    onChange={(e) => setMeaningText(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>वार / विशेष बैज दिखाएँ</span>
                  <input type="checkbox" checked={showDayBadge} onChange={(e) => setShowDayBadge(e.target.checked)} />
                </label>
                {showDayBadge && (
                  <input
                    type="text"
                    value={dayBadgeText}
                    onChange={(e) => setDayBadgeText(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                )}
                <label className="flex items-center justify-between cursor-pointer">
                  <span>QR कोड जोड़ें</span>
                  <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>नीचे छोटा वैकल्पिक फ़ोटो दिखाएँ (Default OFF)</span>
                  <input type="checkbox" checked={showPhoto} onChange={(e) => setShowPhoto(e.target.checked)} />
                </label>
                {photoCorsBlocked && showPhoto && (
                  <p className="text-[11px]" style={{ color: "var(--accent-kumkum)" }}>
                    बाहरी Wikimedia छवि CORS के कारण कैनवास में अनुपलब्ध रही; टेक्स्ट व QR बिना बाधा डाउनलोड/अपलोड होंगे।
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* STEP 2: Side-by-Side Preview (Theme Picker + IG + FB + Ready Caption) */}
      <section ref={previewSectionRef} className="space-y-4">
        {/* Theme Selector Strip */}
        <div className="rounded-2xl p-4 pothi-card flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
            <span className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
              चरण 2 — थीम व साइड-बाय-साइड पूर्वावलोकन
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {POSTER_THEMES.map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                    borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: active ? "#FAF6EE" : "var(--ink-primary)",
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border"
                    style={{ backgroundColor: t.swatchBg, borderColor: t.swatchAccent }}
                  />
                  <span>{t.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dual Canvases Side-by-Side */}
        <div className="grid gap-5 lg:grid-cols-2 items-start">
          {/* Instagram 1080x1350 (4:5 Portrait) */}
          <div className="rounded-2xl p-4 pothi-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <InstagramIcon className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                <div>
                  <h3 className="font-pothi text-base leading-tight" style={{ color: "var(--ink-primary)" }}>
                    Instagram Post (1080×1350)
                  </h3>
                  <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    4:5 Portrait • ग्रिड-सुरक्षित व बड़े अक्षर
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDownload("instagram", "png")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <Download className="w-3 h-3" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload("instagram", "jpg")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <Download className="w-3 h-3" />
                  <span>JPG</span>
                </button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border bg-[#FAF6EE]" style={{ borderColor: "var(--border-subtle)" }}>
              <canvas ref={igCanvasRef} className="w-full h-auto block" />
            </div>
          </div>

          {/* Facebook 1200x630 + Caption Side-by-Side */}
          <div className="space-y-4">
            <div className="rounded-2xl p-4 pothi-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FacebookIcon className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                  <div>
                    <h3 className="font-pothi text-base leading-tight" style={{ color: "var(--ink-primary)" }}>
                      Facebook Post (1200×630)
                    </h3>
                    <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>1.91:1 Landscape</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDownload("facebook", "png")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <Download className="w-3 h-3" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload("facebook", "jpg")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <Download className="w-3 h-3" />
                    <span>JPG</span>
                  </button>
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border bg-[#FAF6EE]" style={{ borderColor: "var(--border-subtle)" }}>
                <canvas ref={fbCanvasRef} className="w-full h-auto block" />
              </div>
            </div>

            {/* Ready Caption */}
            <div className="rounded-2xl p-4 pothi-card space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
                  तैयार कैप्शन व हैशटैग (ऑटो-अपलोड के लिए)
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCaptionLang("hi")}
                    className="px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                    style={{
                      backgroundColor: captionLang === "hi" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      color: captionLang === "hi" ? "#FAF6EE" : "var(--ink-secondary)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    हिंदी
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptionLang("mr")}
                    className="px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                    style={{
                      backgroundColor: captionLang === "mr" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      color: captionLang === "mr" ? "#FAF6EE" : "var(--ink-secondary)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    मराठी
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
                    style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)" }}
                  >
                    {copiedCaption ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCaption ? "कॉपी ✓" : "कॉपी"}</span>
                  </button>
                </div>
              </div>
              <textarea
                rows={5}
                value={captionLang === "hi" ? captionHi : captionMr}
                onChange={(e) =>
                  captionLang === "hi" ? setCaptionHi(e.target.value) : setCaptionMr(e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border text-xs leading-relaxed"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* STEP 3: Approval + Auto-Prepare Next Draft + Meta Cloud Scheduler Actions */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              चरण 3 & 4 — अनुमोदन (Approve), अगला ड्राफ्ट व Meta ऑटो-अपलोड
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Approve करने पर दोनों पोस्टर छवियाँ क्लाउड Storage में सहेजी जाएँगी और निर्धारित समय पर Meta (FB + IG) पर स्वतः पोस्ट होने हेतु कतार में लगेंगी।
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span style={{ color: "var(--ink-muted)" }}>Approve के बाद:</span>
            <select
              value={afterApproveMode}
              onChange={(e) => setAfterApproveMode(e.target.value as AfterApproveMode)}
              className="px-2.5 py-1 rounded-full border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="next-slot">अगला स्लॉट ड्राफ्ट स्वतः लाएँ</option>
              <option value="next-theme">अगली थीम (Theme) का ड्राफ्ट लाएँ</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[180px_170px_1fr] items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              प्रकाशन तिथि
            </label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              प्रकाशन समय स्लॉट
            </label>
            <select
              value={scheduledSlot}
              onChange={(e) => setScheduledSlot(e.target.value as ScheduleSlotPeriod)}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="morning">🌅 प्रातः ६:३० IST</option>
              <option value="evening">🪔 साँझ ६:३० IST</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleApproveAndPrepareNext}
              className="flex-1 min-w-[220px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {busyAction === "approve"
                  ? "सहेजा व अपलोड हो रहा है..."
                  : "Approve करें व अगला ड्राफ्ट लाएँ"}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleTriggerMetaPublishNow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-gold)",
                color: "var(--accent-kumkum)",
              }}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{busyAction === "publishNow" ? "पब्लिश हो रहा है..." : "अभी Meta पर भेजें"}</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleDownloadBoth}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs cursor-pointer"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>IG+FB PNG</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs cursor-pointer"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>ड्राफ्ट</span>
            </button>
          </div>
        </div>

        {/* Collapsible Meta Auto-Post Status Info */}
        <div className="border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
          <button
            type="button"
            onClick={() => setShowMetaGuide((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            style={{ color: "var(--ink-secondary)" }}
          >
            <Clock className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
            <span>Meta ऑटो-अपलोड (Cloud Function + Cloud Scheduler) कैसे सक्रिय होता है?</span>
            {showMetaGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showMetaGuide && (
            <div className="mt-2.5 rounded-xl p-3.5 sandal-surface text-xs space-y-1.5" style={{ color: "var(--ink-secondary)" }}>
              <p>
                <strong>1.</strong> यहाँ ऊपर से हर सप्ताह केवल <strong>&quot;Approve करें&quot;</strong> दबाते जाएँ — पोस्टर छवियाँ स्वयं Firebase Storage में और शेड्यूल Firestore में सहेजा जाएगा।
              </p>
              <p>
                <strong>2.</strong> बैकएंड में तैयार Cloud Function (<code>functions/src/index.ts</code>) प्रतिदिन सुबह ६:३० व साँझ ६:३० बजे (IST) केवल <strong>Approved</strong> पोस्ट को Facebook Page और Instagram पर स्वतः अपलोड करता है (जब Blaze प्लान व Meta App Token जुड़ जाते हैं)।
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Saved Queue & History */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              ऑटो-पोस्ट कतार एवं इतिहास ({history.length})
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              केवल &quot;अनुमोदित (Auto-Queue)&quot; स्थिति वाले पोस्ट ही निर्धारित समय पर Facebook व Instagram पर अपने आप अपलोड होंगे।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--ink-muted)" }} />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="शीर्षक या URL खोजें..."
                className="pl-8 pr-3 py-1.5 rounded-full border text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <select
              value={historyFilter}
              onChange={(e) => setHistoryFilter(e.target.value as SocialPosterStatus | "all")}
              className="px-3 py-1.5 rounded-full border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="all">सभी ({history.length})</option>
              <option value="approved">अनुमोदित (Auto-Queue)</option>
              <option value="published">Meta पर पब्लिश ✓</option>
              <option value="ready">तैयार / ड्राफ्ट</option>
              <option value="failed">त्रुटि</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-xl p-8 text-center sandal-surface text-xs" style={{ color: "var(--ink-muted)" }}>
            अभी कोई पोस्टर कतार में नहीं है। ऊपर चरण 1 से स्लॉट चुनकर <strong>&quot;Approve करें&quot;</strong> दबाएँ।
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredHistory.map((item) => {
              const badge = STATUS_LABELS[item.status] || STATUS_LABELS.ready;
              return (
                <div
                  key={item.id}
                  className="rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: editingRecord?.id === item.id ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: badge.bg, color: badge.color }}
                      >
                        {badge.label}
                      </span>
                      <span className="text-[11px]" style={{ color: "var(--accent-brass)" }}>
                        {item.sectionLabel}
                        {item.partLabel ? ` • ${item.partLabel}` : ""}
                      </span>
                      {item.scheduledDate && (
                        <span className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                          • 📅 {item.scheduledDate}{" "}
                          {item.scheduledSlot === "morning"
                            ? "(प्रातः)"
                            : item.scheduledSlot === "evening"
                            ? "(साँझ)"
                            : ""}
                        </span>
                      )}
                      {item.igImageUrl && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                          Storage ✓
                        </span>
                      )}
                    </div>
                    <p className="font-pothi text-base truncate" style={{ color: "var(--ink-primary)" }}>
                      {item.title}
                    </p>
                    {item.autoPostError && (
                      <p className="text-[11px] text-red-700 truncate">त्रुटि: {item.autoPostError}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item, e.target.value as SocialPosterStatus)}
                      aria-label="स्थिति बदलें"
                      className="px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer"
                      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                    >
                      <option value="ready">तैयार</option>
                      <option value="approved">अनुमोदित (Auto-Queue)</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="published">Published</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleLoadFromHistory(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                      style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>लोड करें</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFromHistory(item.id)}
                      aria-label="हटाएँ"
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: "var(--border-subtle)", color: "var(--accent-kumkum)" }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
