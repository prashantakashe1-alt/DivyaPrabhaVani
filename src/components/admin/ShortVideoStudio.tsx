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
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Lock,
  Music,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Square,
  Upload,
  Video as VideoIcon,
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
import { POSTER_THEMES, type PosterThemeId } from "@/lib/admin/social-poster-canvas";
import {
  AUDIO_PRESETS,
  VIDEO_H,
  VIDEO_W,
  exportShortVideo,
  getTotalTimelineDuration,
  preloadVideoMedia,
  renderVideoFrameAtTime,
  startLivePreviewAudio,
  type ShortVideoConfig,
  type VideoAudioPresetId,
  type VideoExportProgress,
  type VideoSourceMode,
} from "@/lib/admin/short-video-engine";

function sanitizeFilename(input: string): string {
  const ascii = input
    .toLowerCase()
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || "divyaprabhavani-short";
}

export function ShortVideoStudio() {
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

  // Studio Configuration State
  const [mode, setMode] = useState<VideoSourceMode>("page");
  const [themeId, setThemeId] = useState<PosterThemeId>("pothi-cream");
  const [sectionKind, setSectionKind] = useState<PosterSectionKind>("arunodaya");
  const [sectionLabel, setSectionLabel] = useState("अरुणोदय पाठ");
  const [title, setTitle] = useState("श्री हनुमान चालीसा");
  const [subtitle, setSubtitle] = useState("");
  const [verseChoices, setVerseChoices] = useState<PosterVerseChoice[]>([]);
  const [selectedChoiceId, setSelectedChoiceId] = useState("");
  const [partLabel, setPartLabel] = useState("");
  const [verseText, setVerseText] = useState("");
  const [meaningText, setMeaningText] = useState("");
  const [optionalPagePhotoUrl, setOptionalPagePhotoUrl] = useState<string | undefined>(undefined);
  const [usePagePhoto, setUsePagePhoto] = useState(false);

  // Uploaded Media State
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | undefined>(undefined);
  const [uploadedPhotoName, setUploadedPhotoName] = useState<string>("");
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | undefined>(undefined);
  const [uploadedVideoName, setUploadedVideoName] = useState<string>("");
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | undefined>(undefined);
  const [uploadedAudioName, setUploadedAudioName] = useState<string>("");
  const [useUploadedVideoAudio, setUseUploadedVideoAudio] = useState(true);
  const [videoFit, setVideoFit] = useState<"cover" | "contain">("cover");
  const [showTextOnUploadedMedia, setShowTextOnUploadedMedia] = useState(false);

  // Timings & Audio
  const [mainDurationSec, setMainDurationSec] = useState(10);
  const [watermarkPosition, setWatermarkPosition] = useState<"bottom" | "top">("bottom");
  const [audioPreset, setAudioPreset] = useState<VideoAudioPresetId>("bell-drone");

  // Preview & Export State
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaCacheRef = useRef<{
    pageImage: HTMLImageElement | null;
    uploadedPhoto: HTMLImageElement | null;
    uploadedVideo: HTMLVideoElement | null;
  }>({ pageImage: null, uploadedPhoto: null, uploadedVideo: null });

  const [previewTime, setPreviewTime] = useState(3.2);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const previewAudioRef = useRef<{ stop: () => void } | null>(null);

  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<VideoExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const [exportedFile, setExportedFile] = useState<{
    url: string;
    extension: "mp4" | "webm";
    sizeMb: string;
    durationSec: number;
  } | null>(null);

  const [copiedMeta, setCopiedMeta] = useState(false);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);

  const selectablePages = useMemo(() => listSelectableSitePages(liveContents), [liveContents]);

  const applyPageSource = useCallback(
    (rawUrl: string, pool: ContentItem[]) => {
      const resolved = resolvePageForPoster(rawUrl, pool);
      if (!resolved) {
        setStudioNotice("यह लिंक वेबसाइट सूची में नहीं मिला — कृपया सही लिंक डालें या ड्रॉपडाउन से चुनें।");
        return;
      }
      setCanonicalUrl(resolved.canonicalUrl);
      setUrlInput(resolved.canonicalUrl);
      setSectionKind(resolved.sectionKind);
      setSectionLabel(resolved.sectionLabel);
      setTitle(resolved.title);
      setSubtitle(resolved.subtitle);
      setVerseChoices(resolved.verseChoices);
      const first = resolved.verseChoices[0];
      setSelectedChoiceId(first?.id || "");
      setPartLabel(first?.partLabel || "");
      setVerseText(first?.verseText || "");
      setMeaningText(first?.meaningText || "");
      setOptionalPagePhotoUrl(resolved.optionalPhotoUrl);
      setUsePagePhoto(Boolean(resolved.optionalPhotoUrl && resolved.sectionKind === "temples"));
      setStudioNotice(null);
    },
    []
  );

  // Firebase Auth & Custom Claims Gate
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
          const contents = await getAllContentsForAdmin();
          setLiveContents(contents);
          applyPageSource("https://divyaprabhavani.com/chalisa/hanuman-chalisa", contents);
        } else {
          setUserRole("none");
        }
      } catch {
        setUserRole("none");
      } finally {
        setAuthLoading(false);
      }
    });
  }, [applyPageSource]);

  const videoConfig: ShortVideoConfig = useMemo(
    () => ({
      mode,
      themeId,
      introDurationSec: 2.5,
      mainDurationSec,
      outroDurationSec: 2.8,
      transitionSec: 0.4,
      sectionKind,
      sectionLabel,
      title,
      partLabel: partLabel || undefined,
      subtitle,
      verseText,
      meaningText,
      showTextOnUploadedMedia,
      watermarkPosition,
      optionalPagePhotoUrl: usePagePhoto ? optionalPagePhotoUrl : undefined,
      uploadedPhotoUrl,
      uploadedVideoUrl,
      videoFit,
      audioPreset,
      uploadedAudioUrl,
      useUploadedVideoAudio,
    }),
    [
      mode,
      themeId,
      mainDurationSec,
      sectionKind,
      sectionLabel,
      title,
      partLabel,
      subtitle,
      verseText,
      meaningText,
      showTextOnUploadedMedia,
      watermarkPosition,
      usePagePhoto,
      optionalPagePhotoUrl,
      uploadedPhotoUrl,
      uploadedVideoUrl,
      videoFit,
      audioPreset,
      uploadedAudioUrl,
      useUploadedVideoAudio,
    ]
  );

  const totalSec = useMemo(() => getTotalTimelineDuration(videoConfig), [videoConfig]);

  // Preload active image/video media for instant preview scrubbing
  useEffect(() => {
    if (userRole === "none") return;
    let cancelled = false;
    preloadVideoMedia(videoConfig).then((loaded) => {
      if (cancelled) return;
      mediaCacheRef.current = loaded;
      const canvas = previewCanvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        renderVideoFrameAtTime(ctx, videoConfig, Math.min(previewTime, totalSec), loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userRole, videoConfig, previewTime, totalSec]);

  // Repaint frame when scrubbing when not actively playing
  useEffect(() => {
    if (isPlayingPreview || userRole === "none") return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      renderVideoFrameAtTime(ctx, videoConfig, Math.min(previewTime, totalSec), mediaCacheRef.current);
    }
  }, [isPlayingPreview, previewTime, totalSec, userRole, videoConfig]);

  // Live Play Preview Animation Loop
  useEffect(() => {
    if (!isPlayingPreview) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const startWall = performance.now();
    const vid = mediaCacheRef.current.uploadedVideo;
    const overlap = Math.min(videoConfig.transitionSec, 0.7);
    const mainStart = Math.max(0, videoConfig.introDurationSec - overlap);
    let vidPlayed = false;

    previewAudioRef.current?.stop();
    previewAudioRef.current = startLivePreviewAudio(videoConfig);

    let rafId = 0;
    const tick = () => {
      const elapsed = (performance.now() - startWall) / 1000;
      if (elapsed >= totalSec) {
        setPreviewTime(totalSec);
        setIsPlayingPreview(false);
        return;
      }
      if (videoConfig.mode === "video" && vid && !vidPlayed && elapsed >= mainStart) {
        vidPlayed = true;
        vid.currentTime = 0;
        vid.loop = true;
        vid.muted = !videoConfig.useUploadedVideoAudio;
        vid.play().catch(() => {});
      }
      setPreviewTime(elapsed);
      renderVideoFrameAtTime(ctx, videoConfig, elapsed, mediaCacheRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      previewAudioRef.current?.stop();
      previewAudioRef.current = null;
      if (vid) vid.pause();
    };
  }, [isPlayingPreview, totalSec, videoConfig]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
      if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
      if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
      if (exportedFile?.url) URL.revokeObjectURL(exportedFile.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase Auth प्रारंभ नहीं हो सका।");
      return;
    }
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthError("ईमेल या पासवर्ड गलत है अथवा आपका इंटरनेट कनेक्शन बाधित है।");
    } finally {
      setSigningIn(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
    setUploadedPhotoName(file.name);
    setMode("photo");
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
    setUploadedVideoName(file.name);
    setMode("video");

    // Inspect uploaded video duration so main duration auto-fits up to 15s
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        const clamped = Math.max(6, Math.min(15, Math.round(probe.duration)));
        setMainDurationSec(clamped);
      }
    };
    probe.src = url;
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
    const url = URL.createObjectURL(file);
    setUploadedAudioUrl(url);
    setUploadedAudioName(file.name);
  };

  const handleGenerateAndExport = async () => {
    setIsPlayingPreview(false);
    setExportError(null);

    if (mode === "photo" && !uploadedPhotoUrl) {
      setExportError("कृपया पहले कोई फ़ोटो चुनें या वेबसाइट पाठ मोड का उपयोग करें।");
      return;
    }
    if (mode === "video" && !uploadedVideoUrl) {
      setExportError("कृपया पहले कोई शॉर्ट वीडियो (MP4/WebM) चुनें।");
      return;
    }

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setExporting(true);
    setExportProgress({ phase: "preparing", percent: 2, elapsedSec: 0, totalSec });

    try {
      const result = await exportShortVideo(
        videoConfig,
        (prog) => setExportProgress(prog),
        controller.signal
      );
      if (exportedFile?.url) URL.revokeObjectURL(exportedFile.url);
      const url = URL.createObjectURL(result.blob);
      const sizeMb = (result.blob.size / (1024 * 1024)).toFixed(2);
      setExportedFile({
        url,
        extension: result.extension,
        sizeMb,
        durationSec: result.durationSec,
      });

      // Trigger automatic download immediately
      const a = document.createElement("a");
      a.href = url;
      a.download = `DivyaPrabhaVani-${sanitizeFilename(canonicalUrl)}-Short.${result.extension}`;
      a.click();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "वीडियो निर्माण में त्रुटि आई।");
    } finally {
      setExporting(false);
      exportAbortRef.current = null;
    }
  };

  const shortsTitleAndDesc = useMemo(() => {
    const cleanTitle = partLabel ? `${title} (${partLabel})` : title;
    const excerpt = (verseText || meaningText || "").trim().slice(0, 180);
    return `🙏 ${cleanTitle} | दिव्य प्रभा वाणी #Shorts

${excerpt ? `${excerpt}\n\n` : ""}🌐 संपूर्ण शुद्ध पाठ, आरती, मंत्र एवं भावार्थ निःशुल्क व विज्ञापन-मुक्त पढ़ें:
👉 ${canonicalUrl}

▶️ YouTube Subscribe करें: @DivyaPrabhaVaniOfficial
📸 Instagram: @divyaprabhavani
📘 Facebook: दिव्य प्रभा वाणी (Divyaprabhavani)

#DivyaPrabhaVani #दिव्यप्रभावाणी #SanatanDharma #BhaktiShorts #DailyMantra #ArunodayaPath #SandhyaDeep`;
  }, [canonicalUrl, meaningText, partLabel, title, verseText]);

  const currentStageLabel = useMemo(() => {
    const overlap = Math.min(videoConfig.transitionSec, 0.7);
    const mainStart = videoConfig.introDurationSec - overlap;
    const outroStart = mainStart + videoConfig.mainDurationSec - overlap;
    if (previewTime < mainStart) return "भाग १: आधिकारिक लोगो ज़ूम-आउट परिचय";
    if (previewTime < outroStart) return "भाग २: मुख्य वीडियो + divyaprabhavani.com वॉटरमार्क";
    return "भाग ३: चैनल Subscribe व Follow निवेदन (Outro)";
  }, [previewTime, videoConfig.introDurationSec, videoConfig.mainDurationSec, videoConfig.transitionSec]);

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm" style={{ color: "var(--ink-muted)" }}>
        शॉर्ट वीडियो स्टूडियो सत्र जाँचा जा रहा है...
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
              शॉर्ट वीडियो स्टूडियो — लॉगिन
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              यह अनुभाग केवल अधिकृत दिव्य प्रभा वाणी एडमिन / संपादक खातों के लिए है।
            </p>
          </div>

          {user && userRole === "none" && (
            <div
              className="rounded-xl p-3 text-xs flex items-start gap-2 border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-kumkum)",
                color: "var(--accent-kumkum)",
              }}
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
      {/* Top Studio Navigation */}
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
                href="/admin/social-studio"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--accent-gold)",
                  color: "var(--accent-kumkum)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>सोशल मीडिया स्टूडियो</span>
              </Link>
            </div>
            <h1 className="font-pothi text-2xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
              <Film className="w-6 h-6" style={{ color: "var(--accent-kumkum)" }} />
              <span>शॉर्ट वीडियो स्टूडियो (1080×1920 YouTube Shorts / Reels)</span>
            </h1>
          </div>

          <AdminProfileMenu user={user} role={userRole === "editor" ? "editor" : "admin"} />
        </div>

        {/* Simple 3-Step Indicator */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t text-xs" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="px-3 py-2 rounded-xl flex items-center gap-2" style={{ backgroundColor: "var(--bg-surface)" }}>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}>१</span>
            <span style={{ color: "var(--ink-primary)" }}>वेबसाइट पेज, फ़ोटो या वीडियो चुनें</span>
          </div>
          <div className="px-3 py-2 rounded-xl flex items-center gap-2" style={{ backgroundColor: "var(--bg-surface)" }}>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}>२</span>
            <span style={{ color: "var(--ink-primary)" }}>स्वतः Intro + वॉटरमार्क + Outro जुड़ेंगे</span>
          </div>
          <div className="px-3 py-2 rounded-xl flex items-center gap-2" style={{ backgroundColor: "var(--bg-surface)" }}>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}>३</span>
            <span style={{ color: "var(--ink-primary)" }}>प्रीव्यू सुनकर 1080×1920 डाउनलोड करें</span>
          </div>
        </div>
      </header>

      {studioNotice && (
        <div
          className="rounded-xl px-4 py-2.5 text-xs border"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-kumkum)", color: "var(--accent-kumkum)" }}
        >
          {studioNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Mode Switcher */}
          <section className="rounded-2xl p-4 pothi-card space-y-3">
            <p className="text-xs font-semibold" style={{ color: "var(--accent-kumkum)" }}>
              १. मुख्य 10 सेकंड क्लिप का स्रोत चुनें
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode("page")}
                className="px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: mode === "page" ? "var(--accent-kumkum)" : "var(--bg-surface)",
                  borderColor: mode === "page" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  color: mode === "page" ? "#FAF6EE" : "var(--ink-primary)",
                }}
              >
                <Sparkles className="w-4 h-4" />
                <span>वेबसाइट पाठ / मंत्र</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("photo")}
                className="px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: mode === "photo" ? "var(--accent-kumkum)" : "var(--bg-surface)",
                  borderColor: mode === "photo" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  color: mode === "photo" ? "#FAF6EE" : "var(--ink-primary)",
                }}
              >
                <ImageIcon className="w-4 h-4" />
                <span>मेरी फ़ोटो अपलोड</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("video")}
                className="px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: mode === "video" ? "var(--accent-kumkum)" : "var(--bg-surface)",
                  borderColor: mode === "video" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  color: mode === "video" ? "#FAF6EE" : "var(--ink-primary)",
                }}
              >
                <VideoIcon className="w-4 h-4" />
                <span>मेरा वीडियो अपलोड</span>
              </button>
            </div>

            {/* Mode A: Website Page */}
            {mode === "page" && (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                      वेबसाइट पेज चुनें ({selectablePages.length} पेज)
                    </label>
                    <select
                      value={canonicalUrl.replace("https://divyaprabhavani.com", "") || "/"}
                      onChange={(e) => applyPageSource(e.target.value, liveContents)}
                      className="w-full px-3 py-2 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    >
                      {selectablePages.map((p) => (
                        <option key={p.path} value={p.path}>
                          [{p.group}] {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                      अंश / श्लोक / दोहा चुनें
                    </label>
                    <select
                      value={selectedChoiceId}
                      onChange={(e) => {
                        const found = verseChoices.find((v) => v.id === e.target.value);
                        setSelectedChoiceId(e.target.value);
                        if (found) {
                          setPartLabel(found.partLabel || "");
                          setVerseText(found.verseText);
                          setMeaningText(found.meaningText);
                        }
                      }}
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
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://divyaprabhavani.com/..."
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                  <button
                    type="button"
                    onClick={() => applyPageSource(urlInput, liveContents)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
                    style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)", border: "1px solid var(--border-subtle)" }}
                  >
                    लिंक लोड करें
                  </button>
                </div>

                {/* Theme Picker */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                    वीडियो कार्ड थीम रंग
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {POSTER_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className="px-2.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: themeId === t.id ? "var(--bg-surface)" : "transparent",
                          borderColor: themeId === t.id ? "var(--accent-kumkum)" : "var(--border-subtle)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        <span
                          className="w-4 h-4 rounded-full border shrink-0"
                          style={{ backgroundColor: t.swatchBg, borderColor: t.swatchAccent }}
                        />
                        <span className="truncate">{t.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editable Verse Text */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>शीर्षक</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>भाग / क्रमांक बैज (वैकल्पिक)</label>
                    <input
                      type="text"
                      value={partLabel}
                      onChange={(e) => setPartLabel(e.target.value)}
                      placeholder="जैसे: चौपाई १–२ (४० में से)"
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>मुख्य श्लोक / पाठ</label>
                  <textarea
                    rows={3}
                    value={verseText}
                    onChange={(e) => setVerseText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>सरल हिंदी भावार्थ / सार</label>
                  <textarea
                    rows={2}
                    value={meaningText}
                    onChange={(e) => setMeaningText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  />
                </div>

                {optionalPagePhotoUrl && (
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--ink-primary)" }}>
                    <input
                      type="checkbox"
                      checked={usePagePhoto}
                      onChange={(e) => setUsePagePhoto(e.target.checked)}
                    />
                    <span>मंदिर / संबंधित फ़ोटो कार्ड के ऊपर शामिल करें (हल्के ज़ूम के साथ)</span>
                  </label>
                )}
              </div>
            )}

            {/* Mode B: Upload Photo */}
            {mode === "photo" && (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed cursor-pointer hover:opacity-90" style={{ borderColor: "var(--accent-gold)", backgroundColor: "var(--bg-surface)" }}>
                  <Upload className="w-6 h-6" style={{ color: "var(--accent-kumkum)" }} />
                  <span className="text-xs font-medium" style={{ color: "var(--ink-primary)" }}>
                    {uploadedPhotoName ? `चयनित फ़ोटो: ${uploadedPhotoName}` : "यहाँ क्लिक कर फ़ोटो चुनें (JPG / PNG / WebP)"}
                  </span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showTextOnUploadedMedia}
                      onChange={(e) => setShowTextOnUploadedMedia(e.target.checked)}
                    />
                    <span>फ़ोटो पर शीर्षक / मंत्र कार्ड दिखाएँ</span>
                  </label>

                  <select
                    value={videoFit}
                    onChange={(e) => setVideoFit(e.target.value as "cover" | "contain")}
                    className="px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <option value="cover">पूरी स्क्रीन भरें (Cover)</option>
                    <option value="contain">पूरा फ़ोटो दिखाएँ (Contain)</option>
                  </select>
                </div>

                {showTextOnUploadedMedia && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="शीर्षक"
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                    <textarea
                      rows={2}
                      value={verseText}
                      onChange={(e) => setVerseText(e.target.value)}
                      placeholder="मंत्र या श्लोक पंक्तियाँ"
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Mode C: Upload Video */}
            {mode === "video" && (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed cursor-pointer hover:opacity-90" style={{ borderColor: "var(--accent-gold)", backgroundColor: "var(--bg-surface)" }}>
                  <Upload className="w-6 h-6" style={{ color: "var(--accent-kumkum)" }} />
                  <span className="text-xs font-medium" style={{ color: "var(--ink-primary)" }}>
                    {uploadedVideoName
                      ? `चयनित वीडियो: ${uploadedVideoName}`
                      : "यहाँ क्लिक कर अपना शॉर्ट वीडियो चुनें (MP4 / WebM)"}
                  </span>
                  <span className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    स्टूडियो इसके आगे दिव्य प्रभा वाणी लोगो Intro व पीछे Subscribe Outro स्वतः जोड़ेगा
                  </span>
                  <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                </label>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useUploadedVideoAudio}
                      onChange={(e) => setUseUploadedVideoAudio(e.target.checked)}
                    />
                    <span>अपलोड वीडियो की मूल ध्वनि रखें</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showTextOnUploadedMedia}
                      onChange={(e) => setShowTextOnUploadedMedia(e.target.checked)}
                    />
                    <span>वीडियो पर श्लोक कार्ड दिखाएँ</span>
                  </label>

                  <select
                    value={videoFit}
                    onChange={(e) => setVideoFit(e.target.value as "cover" | "contain")}
                    className="px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <option value="cover">पूरी स्क्रीन (Cover 9:16)</option>
                    <option value="contain">पूरा फ़्रेम (Contain)</option>
                  </select>
                </div>

                {showTextOnUploadedMedia && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="शीर्षक"
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                    <textarea
                      rows={2}
                      value={verseText}
                      onChange={(e) => setVerseText(e.target.value)}
                      placeholder="मंत्र या श्लोक पंक्तियाँ"
                      className="w-full px-3 py-1.5 rounded-xl border text-xs"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Audio, Duration & Watermark Settings */}
          <section className="rounded-2xl p-4 pothi-card space-y-3">
            <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: "var(--accent-kumkum)" }}>
              <Music className="w-4 h-4" />
              <span>२. ध्वनि (Audio), अवधि व divyaprabhavani.com वॉटरमार्क</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  मुख्य क्लिप की अवधि: <strong style={{ color: "var(--ink-primary)" }}>{mainDurationSec} सेकंड</strong> (कुल ~{totalSec.toFixed(1)}s)
                </label>
                <input
                  type="range"
                  min={6}
                  max={15}
                  step={1}
                  value={mainDurationSec}
                  onChange={(e) => setMainDurationSec(Number(e.target.value))}
                  className="w-full accent-[#8E281B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  divyaprabhavani.com वॉटरमार्क स्थान
                </label>
                <select
                  value={watermarkPosition}
                  onChange={(e) => setWatermarkPosition(e.target.value as "bottom" | "top")}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <option value="bottom">नीचे पट्टी पर (Recommended)</option>
                  <option value="top">ऊपर शीर्ष पर</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                अंतर्निहित ध्वनि (Royalty-Free Web Audio)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {AUDIO_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAudioPreset(p.id)}
                    className="p-2.5 rounded-xl border text-left space-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor: audioPreset === p.id ? "var(--bg-surface)" : "transparent",
                      borderColor: audioPreset === p.id ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    }}
                  >
                    <p className="text-[11px] font-semibold" style={{ color: "var(--ink-primary)" }}>
                      {p.label}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                      {p.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)", color: "var(--ink-primary)" }}>
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadedAudioName ? `कस्टम ऑडियो: ${uploadedAudioName}` : "अलग MP3/WAV ऑडियो जोड़ें (वैकल्पिक)"}</span>
                <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
              </label>

              {uploadedAudioUrl && (
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(uploadedAudioUrl);
                    setUploadedAudioUrl(undefined);
                    setUploadedAudioName("");
                  }}
                  className="text-xs underline cursor-pointer"
                  style={{ color: "var(--accent-kumkum)" }}
                >
                  कस्टम ऑडियो हटाएँ
                </button>
              )}
            </div>
          </section>

          {/* Copyable YouTube Shorts / Reels Title & Description */}
          <section className="rounded-2xl p-4 pothi-card space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                YouTube Shorts / Reels शीर्षक, विवरण एवं #Tags (तैयार कॉपी)
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(shortsTitleAndDesc);
                  setCopiedMeta(true);
                  setTimeout(() => setCopiedMeta(false), 2000);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium cursor-pointer"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                {copiedMeta ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMeta ? "कॉपी हुआ" : "कॉपी करें"}</span>
              </button>
            </div>
            <textarea
              readOnly
              rows={6}
              value={shortsTitleAndDesc}
              className="w-full px-3 py-2 rounded-xl border text-xs leading-relaxed"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            />
          </section>
        </div>

        {/* Right Column: Live 9:16 Preview & Export */}
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-2xl p-4 pothi-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                9:16 लाइव प्रीव्यू (1080×1920)
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-kumkum)" }}>
                {previewTime.toFixed(1)}s / {totalSec.toFixed(1)}s
              </span>
            </div>

            <p className="text-[11px] text-center font-medium" style={{ color: "var(--accent-kumkum)" }}>
              {currentStageLabel}
            </p>

            {/* Portrait Canvas Preview */}
            <div className="flex justify-center">
              <canvas
                ref={previewCanvasRef}
                width={VIDEO_W}
                height={VIDEO_H}
                className="rounded-2xl shadow-lg border w-auto h-auto max-h-[490px] aspect-[9/16]"
                style={{ borderColor: "var(--accent-gold)" }}
              />
            </div>

            {/* Scrubber & Segment Jump Buttons */}
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={totalSec}
                step={0.1}
                value={previewTime}
                onChange={(e) => {
                  setIsPlayingPreview(false);
                  setPreviewTime(Number(e.target.value));
                }}
                className="w-full accent-[#8E281B]"
              />

              <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingPreview(false);
                    setPreviewTime(1.1);
                  }}
                  className="py-1.5 rounded-lg border font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                >
                  Intro
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingPreview(false);
                    setPreviewTime(3.5);
                  }}
                  className="py-1.5 rounded-lg border font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                >
                  Main
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingPreview(false);
                    setPreviewTime(Math.max(0, totalSec - 1.2));
                  }}
                  className="py-1.5 rounded-lg border font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                >
                  Outro
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlayingPreview) {
                      setPreviewTime(0);
                    }
                    setIsPlayingPreview((prev) => !prev);
                  }}
                  className="py-1.5 rounded-lg font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                >
                  {isPlayingPreview ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlayingPreview ? "रोकें" : "चलाएँ"}</span>
                </button>
              </div>
            </div>

            {exportError && (
              <div className="rounded-xl p-2.5 text-xs border" style={{ backgroundColor: "#FEE2E2", borderColor: "#FCA5A5", color: "#991B1B" }}>
                {exportError}
              </div>
            )}

            {/* Export Button + Progress */}
            {!exporting ? (
              <button
                type="button"
                onClick={handleGenerateAndExport}
                className="w-full py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer hover:opacity-95"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <Download className="w-4 h-4" />
                <span>वीडियो बनाएं व डाउनलोड करें (1080×1920)</span>
              </button>
            ) : (
              <div className="space-y-2 p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-gold)" }}>
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-primary)" }}>
                  <span>वीडियो तैयार हो रहा है ({exportProgress?.percent ?? 0}%)...</span>
                  <button
                    type="button"
                    onClick={() => exportAbortRef.current?.abort()}
                    className="inline-flex items-center gap-1 text-xs underline cursor-pointer"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    <Square className="w-3 h-3" />
                    रद्द करें
                  </button>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--border-subtle)" }}>
                  <div
                    className="h-full transition-all"
                    style={{ width: `${exportProgress?.percent ?? 5}%`, backgroundColor: "var(--accent-kumkum)" }}
                  />
                </div>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  कृपया ~{Math.ceil(totalSec)} सेकंड तक यह टैब खुला रखें (रियल-टाइम HD रिकॉर्डिंग जारी है)।
                </p>
              </div>
            )}

            {/* Finished Export Playback + Re-download */}
            {exportedFile && (
              <div className="rounded-xl p-3 border space-y-2" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-gold)" }}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                    वीडियो तैयार है (.{exportedFile.extension.toUpperCase()} • {exportedFile.sizeMb} MB)
                  </span>
                  <a
                    href={exportedFile.url}
                    download={`DivyaPrabhaVani-${sanitizeFilename(canonicalUrl)}-Short.${exportedFile.extension}`}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-medium"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>पुनः डाउनलोड</span>
                  </a>
                </div>
                <video
                  controls
                  src={exportedFile.url}
                  className="w-full max-h-[320px] rounded-xl bg-black"
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
