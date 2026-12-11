"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  type User,
} from "firebase/auth";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Lock,
  QrCode,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { AdminProfileMenu } from "@/components/admin/AdminProfileMenu";
import { getAllContentsForAdmin } from "@/lib/data/repository";
import type { ContentItem } from "@/lib/schemas/spiritual";
import {
  listSelectableSitePages,
  resolvePageForPoster,
  type PosterSectionKind,
  type PosterVerseChoice,
} from "@/lib/admin/social-poster-resolver";
import {
  renderSocialPosterToCanvas,
  type PosterFormat,
} from "@/lib/admin/social-poster-canvas";
import {
  deleteSocialPoster,
  listSocialPosters,
  saveSocialPoster,
  type SocialPosterRecord,
  type SocialPosterStatus,
} from "@/lib/admin/social-poster-store";
import { FacebookIcon, InstagramIcon } from "@/components/spiritual/SpiritualIcons";

const STATUS_LABELS: Record<SocialPosterStatus, { label: string; bg: string; color: string }> = {
  ready: { label: "तैयार (Ready)", bg: "#F2E8D5", color: "#8E281B" },
  scheduled: { label: "Scheduled", bg: "#FEF3C7", color: "#92400E" },
  published: { label: "पब्लिश हो चुका", bg: "#DCFCE7", color: "#166534" },
};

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
  const [urlInput, setUrlInput] = useState("https://divyaprabhavani.com/chalisa/hanuman-chalisa");
  const [canonicalUrl, setCanonicalUrl] = useState("https://divyaprabhavani.com/chalisa/hanuman-chalisa");
  const [sectionKind, setSectionKind] = useState<PosterSectionKind>("arunodaya");
  const [sectionLabel, setSectionLabel] = useState("अरुणोदय पाठ");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [verseChoices, setVerseChoices] = useState<PosterVerseChoice[]>([]);
  const [selectedChoiceId, setSelectedChoiceId] = useState("");
  const [verseText, setVerseText] = useState("");
  const [meaningText, setMeaningText] = useState("");

  const [showDayBadge, setShowDayBadge] = useState(true);
  const [dayBadgeText, setDayBadgeText] = useState("प्रातःकाल पावन स्मरण");
  const [showQr, setShowQr] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false); // Content-First default: Photo OFF
  const [optionalPhotoUrl, setOptionalPhotoUrl] = useState<string | undefined>(undefined);
  const [optionalPhotoCredit, setOptionalPhotoCredit] = useState<string | undefined>(undefined);
  const [photoCorsBlocked, setPhotoCorsBlocked] = useState(false);

  const [captionLang, setCaptionLang] = useState<"hi" | "mr">("hi");
  const [captionHi, setCaptionHi] = useState("");
  const [captionMr, setCaptionMr] = useState("");
  const [copiedCaption, setCopiedCaption] = useState(false);

  const [statusValue, setStatusValue] = useState<SocialPosterStatus>("ready");
  const [scheduledDate, setScheduledDate] = useState("");
  const [editingRecord, setEditingRecord] = useState<SocialPosterRecord | null>(null);

  const [history, setHistory] = useState<SocialPosterRecord[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState<SocialPosterStatus | "all">("all");
  const [saving, setSaving] = useState(false);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);

  const igCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectablePages = useMemo(() => listSelectableSitePages(liveContents), [liveContents]);

  const applyResolvedSource = useCallback(
    (rawUrl: string, contentsPool: ContentItem[]) => {
      const resolved = resolvePageForPoster(rawUrl, contentsPool);
      if (!resolved) {
        setStudioNotice(
          "यह URL हमारी वेबसाइट की सूची में नहीं मिला — कृपया सही दिव्य प्रभा वाणी लिंक डालें या नीचे सूची से चुनें।"
        );
        return;
      }
      setEditingRecord(null);
      setCanonicalUrl(resolved.canonicalUrl);
      setUrlInput(resolved.canonicalUrl);
      setSectionKind(resolved.sectionKind);
      setSectionLabel(resolved.sectionLabel);
      setTitle(resolved.title);
      setSubtitle(resolved.subtitle);
      setVerseChoices(resolved.verseChoices);
      const first = resolved.verseChoices[0];
      setSelectedChoiceId(first?.id || "");
      setVerseText(first?.verseText || "");
      setMeaningText(first?.meaningText || "");
      setDayBadgeText(resolved.defaultDayBadge);
      setOptionalPhotoUrl(resolved.optionalPhotoUrl);
      setOptionalPhotoCredit(resolved.optionalPhotoCredit);
      setCaptionHi(resolved.captionHi);
      setCaptionMr(resolved.captionMr);
      setStatusValue("ready");
      setStudioNotice(null);
    },
    []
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
          applyResolvedSource("https://divyaprabhavani.com/chalisa/hanuman-chalisa", contents);
        } else {
          setUserRole("none");
        }
      } catch {
        setUserRole("none");
      } finally {
        setAuthLoading(false);
      }
    });
  }, [applyResolvedSource]);

  // Re-render both Instagram & Facebook canvases automatically when inputs/toggles change
  useEffect(() => {
    if (userRole === "none" || !title) return;
    let cancelled = false;
    const renderBoth = async () => {
      const cfg = {
        canonicalUrl,
        sectionKind,
        sectionLabel,
        title,
        subtitle,
        verseText,
        meaningText,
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
    const timer = window.setTimeout(renderBoth, 80);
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
    subtitle,
    verseText,
    meaningText,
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

  const handleSaveToHistory = async () => {
    if (!user || !title.trim()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const record: SocialPosterRecord = {
      id: editingRecord?.id || `poster-${Date.now()}`,
      url: canonicalUrl,
      title: title.trim(),
      sectionLabel: sectionLabel.trim(),
      verseText,
      meaningText,
      captionHi,
      captionMr,
      dayBadge: dayBadgeText,
      showDayBadge,
      showQr,
      showPhoto,
      status: statusValue,
      scheduledDate,
      createdAt: editingRecord?.createdAt || now,
      updatedAt: now,
      ...(statusValue === "published"
        ? { publishedAt: editingRecord?.publishedAt || now }
        : {}),
      createdBy: editingRecord?.createdBy || user.email || "admin",
    };

    const res = await saveSocialPoster(record);
    setSaving(false);
    if (res.ok) {
      setEditingRecord(record);
      setHistory((prev) =>
        [record, ...prev.filter((p) => p.id !== record.id)].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        )
      );
      setStudioNotice(
        res.savedToCloud
          ? "पोस्टर इतिहास क्लाउड (Firestore) में सुरक्षित सहेजा गया ✓"
          : `स्थानीय रूप से सहेजा गया (${res.error || "ऑफ़लाइन मोड"})`
      );
    }
  };

  const handleStatusChange = async (item: SocialPosterRecord, nextStatus: SocialPosterStatus) => {
    const now = new Date().toISOString();
    const updated: SocialPosterRecord = {
      ...item,
      status: nextStatus,
      updatedAt: now,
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
    setCanonicalUrl(item.url);
    setUrlInput(item.url);
    setSectionKind(resolved?.sectionKind || "arunodaya");
    setSectionLabel(item.sectionLabel || resolved?.sectionLabel || "अरुणोदय पाठ");
    setTitle(item.title);
    setSubtitle(resolved?.subtitle || "");
    setVerseChoices(resolved?.verseChoices || []);
    setSelectedChoiceId("");
    setVerseText(item.verseText);
    setMeaningText(item.meaningText);
    setCaptionHi(item.captionHi);
    setCaptionMr(item.captionMr);
    setDayBadgeText(item.dayBadge);
    setShowDayBadge(item.showDayBadge);
    setShowQr(item.showQr);
    setShowPhoto(item.showPhoto);
    setStatusValue(item.status);
    setScheduledDate(item.scheduledDate || "");
    setOptionalPhotoUrl(resolved?.optionalPhotoUrl);
    setOptionalPhotoCredit(resolved?.optionalPhotoCredit);
    setStudioNotice(`"${item.title}" को इतिहास से लोड किया गया — अब आप डाउनलोड या अपडेट कर सकते हैं।`);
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
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Studio Header */}
      <header className="rounded-2xl p-4 pothi-card flex flex-wrap items-center justify-between gap-4">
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
              <span>CMS संपादक (/admin)</span>
            </Link>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--accent-kumkum-soft)", color: "var(--accent-kumkum)" }}>
              Content-First Studio
            </span>
          </div>
          <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            सोशल मीडिया पोस्टर स्टूडियो (Instagram + Facebook)
          </h1>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            केवल पेज URL डालें → बैकग्राउंड में पाठ स्वतः तैयार → एक ही स्क्रीन पर IG (1080×1080) व FB (1200×630) दोनों देखें और डाउनलोड करें
          </p>
        </div>

        <AdminProfileMenu user={user} role={userRole === "editor" ? "editor" : "admin"} />
      </header>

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
            className="underline cursor-pointer text-[11px]"
            style={{ color: "var(--ink-muted)" }}
          >
            बंद करें
          </button>
        </div>
      )}

      {/* Step 1 + 2: Simple URL Input & Content Controls */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          {/* URL Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold flex items-center gap-1.5" style={{ color: "var(--ink-primary)" }}>
              <Link2 className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
              <span>पेज URL डालें (Input Page URL)</span>
            </label>
            <div className="flex gap-2">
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
                placeholder="https://divyaprabhavani.com/chalisa/hanuman-chalisa"
                className="flex-1 px-3.5 py-2 rounded-xl border text-sm"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
              <button
                type="button"
                onClick={() => applyResolvedSource(urlInput, liveContents)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>लोड करें</span>
              </button>
            </div>
          </div>

          {/* Quick Dropdown Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
              या वेबसाइट सूची से सीधा पेज चुनें ({selectablePages.length} पेज)
            </label>
            <select
              value={selectablePages.some((o) => `https://divyaprabhavani.com${o.path === "/" ? "/" : o.path}` === canonicalUrl) ? selectablePages.find((o) => `https://divyaprabhavani.com${o.path === "/" ? "/" : o.path}` === canonicalUrl)?.path : ""}
              onChange={(e) => {
                if (e.target.value) applyResolvedSource(e.target.value, liveContents);
              }}
              className="w-full px-3 py-2 rounded-xl border text-sm"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="">-- कोई पाठ, आरती, मंदिर या संत चुनें --</option>
              {Array.from(new Set(selectablePages.map((p) => p.group))).map((grp) => (
                <optgroup key={grp} label={grp}>
                  {selectablePages
                    .filter((p) => p.group === grp)
                    .map((p) => (
                      <option key={p.path} value={p.path}>
                        {p.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        {/* Verse Choice + Optional Toggles */}
        <div className="grid gap-4 md:grid-cols-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="space-y-3">
            {verseChoices.length > 1 && (
              <div className="space-y-1">
                <label className="text-xs font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  पोस्टर पर कौन-सा पद / श्लोक / अंश दिखाएँ?
                </label>
                <select
                  value={selectedChoiceId}
                  onChange={(e) => handleSelectVerseChoice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  {verseChoices.map((vc) => (
                    <option key={vc.id} value={vc.id}>
                      {vc.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  पोस्टर शीर्षक
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  विभाग लेबल
                </label>
                <input
                  type="text"
                  value={sectionLabel}
                  onChange={(e) => setSectionLabel(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                मुख्य पावन पाठ / श्लोक (कार्ड का केंद्रबिंदु — लगभग ७०% स्थान)
              </label>
              <textarea
                rows={3}
                value={verseText}
                onChange={(e) => setVerseText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-xs font-pothi"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                संक्षिप्त भावार्थ / सार
              </label>
              <textarea
                rows={2}
                value={meaningText}
                onChange={(e) => setMeaningText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>

          {/* Right Column: Toggles + Status + Save */}
          <div className="space-y-3">
            <p className="text-xs font-semibold" style={{ color: "var(--ink-secondary)" }}>
              पोस्टर विकल्प (ON / OFF)
            </p>

            <div className="space-y-2 rounded-xl p-3 sandal-surface text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
                  वार / विशेष बैज दिखाएँ
                </span>
                <input
                  type="checkbox"
                  checked={showDayBadge}
                  onChange={(e) => setShowDayBadge(e.target.checked)}
                />
              </label>
              {showDayBadge && (
                <input
                  type="text"
                  value={dayBadgeText}
                  onChange={(e) => setDayBadgeText(e.target.value)}
                  placeholder="जैसे: मंगलवार विशेष / प्रातः शुभ स्मरण"
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              )}

              <label className="flex items-center justify-between gap-2 cursor-pointer pt-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <QrCode className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
                  कोने में छोटा QR कोड जोड़ें (स्कैन कर पढ़ें)
                </span>
                <input
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer pt-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ImageIcon className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                  नीचे छोटा वैकल्पिक फ़ोटो दिखाएँ (Optional — Default OFF)
                </span>
                <input
                  type="checkbox"
                  checked={showPhoto}
                  onChange={(e) => setShowPhoto(e.target.checked)}
                />
              </label>
              {showPhoto && !optionalPhotoUrl && (
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  इस पृष्ठ के लिए कोई अतिरिक्त चित्र नहीं है — टेक्स्ट कार्ड स्वतः पूर्ण दिखेगा।
                </p>
              )}
              {photoCorsBlocked && showPhoto && (
                <p className="text-[11px]" style={{ color: "var(--accent-kumkum)" }}>
                  सूचना: बाहरी Wikimedia छवि ब्राउज़र CORS नीति के कारण कैनवास डाउनलोड में अनुपलब्ध रही; टेक्स्ट व QR बिना बाधा डाउनलोड होंगे।
                </p>
              )}
            </div>

            {/* Save / Schedule Tracking */}
            <div className="rounded-xl p-3 border space-y-2.5" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                    पोस्ट स्थिति (Status)
                  </label>
                  <select
                    value={statusValue}
                    onChange={(e) => setStatusValue(e.target.value as SocialPosterStatus)}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <option value="ready">तैयार (Ready)</option>
                    <option value="scheduled">Scheduled (तय समय)</option>
                    <option value="published">पब्लिश हो चुका</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium inline-flex items-center gap-1" style={{ color: "var(--ink-muted)" }}>
                    <Calendar className="w-3 h-3" /> तारीख़ (वैकल्पिक)
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveToHistory}
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--accent-brass)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "सहेजा जा रहा है..." : editingRecord ? "रिकॉर्ड अपडेट करें" : "इतिहास में सहेजें (Approve)"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBoth}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>दोनों डाउनलोड (IG + FB PNG)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Dual Simultaneous Output (Instagram 1080x1080 + Facebook 1200x630) */}
      <section className="grid gap-6 lg:grid-cols-2 items-start">
        {/* Output 1: Instagram Square */}
        <div className="rounded-2xl p-4 sm:p-5 pothi-card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <InstagramIcon className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
              <div>
                <h2 className="font-pothi text-lg leading-tight" style={{ color: "var(--ink-primary)" }}>
                  Instagram Post (1080×1080)
                </h2>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  1:1 Square • फ़ोटो के नीचे लिंक व QR सहित
                </p>
              </div>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleDownload("instagram", "png")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload("instagram", "jpg")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>JPG</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border bg-[#FAF6EE]" style={{ borderColor: "var(--border-subtle)" }}>
            <canvas ref={igCanvasRef} className="w-full h-auto block" />
          </div>
        </div>

        {/* Output 2: Facebook Landscape + Ready Caption */}
        <div className="space-y-6">
          <div className="rounded-2xl p-4 sm:p-5 pothi-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FacebookIcon className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                <div>
                  <h2 className="font-pothi text-lg leading-tight" style={{ color: "var(--ink-primary)" }}>
                    Facebook Post (1200×630)
                  </h2>
                  <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    1.91:1 Wide • फ़ेसबुक पेज व ग्रुप शेयर के लिए
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDownload("facebook", "png")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload("facebook", "jpg")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JPG</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border bg-[#FAF6EE]" style={{ borderColor: "var(--border-subtle)" }}>
              <canvas ref={fbCanvasRef} className="w-full h-auto block" />
            </div>
          </div>

          {/* Ready Caption Box */}
          <div className="rounded-2xl p-4 sm:p-5 pothi-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
                तैयार कैप्शन व हैशटैग (Meta Business Suite में पेस्ट करें)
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
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)" }}
                >
                  {copiedCaption ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCaption ? "कॉपी हो गया ✓" : "कॉपी करें"}</span>
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={captionLang === "hi" ? captionHi : captionMr}
              onChange={(e) =>
                captionLang === "hi" ? setCaptionHi(e.target.value) : setCaptionMr(e.target.value)
              }
              className="w-full px-3 py-2 rounded-xl border text-xs leading-relaxed"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
        </div>
      </section>

      {/* Step 4: Management of All Previous Pages Created */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              पहले बनाए गए सभी पोस्टर — इतिहास एवं प्रबंधन ({history.length})
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              यहाँ से आप देख सकते हैं कि कौन-सा पेज पहले ही बन/शेड्यूल हो चुका है, या १ क्लिक में दोबारा डाउनलोड कर सकते हैं।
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
              <option value="all">सभी स्थिति ({history.length})</option>
              <option value="ready">तैयार (Ready)</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">पब्लिश हो चुका</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-xl p-8 text-center sandal-surface text-xs" style={{ color: "var(--ink-muted)" }}>
            अभी कोई पोस्टर इतिहास में नहीं है। ऊपर URL चुनकर <strong>&quot;इतिहास में सहेजें (Approve)&quot;</strong> दबाएँ।
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredHistory.map((item) => {
              const badge = STATUS_LABELS[item.status];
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
                      </span>
                      {item.scheduledDate && (
                        <span className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                          • 📅 {item.scheduledDate}
                        </span>
                      )}
                    </div>
                    <p className="font-pothi text-base truncate" style={{ color: "var(--ink-primary)" }}>
                      {item.title}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: "var(--ink-muted)" }}>
                      {item.url}
                    </p>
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
                      <option value="scheduled">Scheduled</option>
                      <option value="published">Published</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleLoadFromHistory(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                      style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>लोड व डाउनलोड</span>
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
    </div>
  );
}
