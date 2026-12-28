"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Columns2,
  Copy,
  Download,
  Edit3,
  FileText,
  Film,
  Layers,
  Music,
  Palette,
  Pause,
  Play,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import type { ContentItem } from "@/lib/schemas/spiritual";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { STARTER_CONTENTS } from "@/lib/seed/starter-data";
import { SITE_URL } from "@/lib/seo/site-config";
import type { PosterSectionKind } from "@/lib/admin/social-poster-resolver";
import {
  canvasToBlob,
  POSTER_THEMES,
  type PosterThemeId,
} from "@/lib/admin/social-poster-canvas";
import {
  buildMultiPageCaptions,
  buildStanzaBlocks,
  extractFullContentForMultiPage,
  MULTIPAGE_FORMATS,
  paginateBlocksIntoPages,
  paginateRawTextIntoPages,
  renderMultiPageToCanvas,
  toHindiDigits,
  type MultiPageFormat,
} from "@/lib/admin/social-multipage-canvas";
import { uploadMultiPageSetToStorage } from "@/lib/admin/social-poster-store";
import {
  AUDIO_PRESETS,
  type VideoAudioPresetId,
  type VideoExportProgress,
} from "@/lib/admin/short-video-engine";
import {
  exportPothiPageTurnVideo,
  getPothiTotalDuration,
  renderPothiVideoFrameAtTime,
  startPothiPreviewAudio,
  type PothiTransitionStyle,
  type PothiVideoConfig,
  type PothiVideoQuality,
} from "@/lib/admin/pothi-video-engine";

interface SocialMultiPageStudioProps {
  liveContents: ContentItem[];
}

const FEATURED_SLUGS = [
  "shiv-chalisa",
  "lavthavati-vikrala-shankarachi-aarti",
  "hanuman-chalisa",
  "durga-chalisa",
  "sankat-mochan-hanumanashtak",
  "sukhkarta-dukhharta",
];

function sanitizeSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "divyaprabhavani-pothi";
}

function downloadCanvas(canvas: HTMLCanvasElement | null, filename: string, ext: "png" | "jpg") {
  if (!canvas) return;
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  const url = canvas.toDataURL(mime, 0.95);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.${ext}`;
  a.click();
}

export function SocialMultiPageStudio({ liveContents }: SocialMultiPageStudioProps) {
  // Merge liveContents + STARTER_CONTENTS (preferring liveContents on matching slug)
  const allContents = useMemo(() => {
    const bySlug = new Map<string, ContentItem>();
    for (const item of STARTER_CONTENTS) {
      bySlug.set(item.slug, item);
    }
    for (const item of liveContents) {
      bySlug.set(item.slug, item);
    }
    return Array.from(bySlug.values()).sort((a, b) => {
      const aFeatured = FEATURED_SLUGS.indexOf(a.slug);
      const bFeatured = FEATURED_SLUGS.indexOf(b.slug);
      if (aFeatured !== -1 && bFeatured !== -1) return aFeatured - bFeatured;
      if (aFeatured !== -1) return -1;
      if (bFeatured !== -1) return 1;
      return getLocalizedText(a.title, "hi").localeCompare(getLocalizedText(b.title, "hi"), "hi");
    });
  }, [liveContents]);

  const [sourceMode, setSourceMode] = useState<"library" | "custom">("library");
  const [selectedSlug, setSelectedSlug] = useState<string>("shiv-chalisa");
  const [contentSearch, setContentSearch] = useState<string>("");
  const [searchDropdownOpen, setSearchDropdownOpen] = useState<boolean>(false);
  const [targetPages, setTargetPages] = useState<number | "auto">("auto");
  const [format, setFormat] = useState<MultiPageFormat>("ig-reel");
  const [themeId, setThemeId] = useState<PosterThemeId>("pothi-cream");
  const [columns, setColumns] = useState<1 | 2>(1);
  const [includeMeaning, setIncludeMeaning] = useState(false);
  const [numberChaupais, setNumberChaupais] = useState(true);
  const [includeCoverPage, setIncludeCoverPage] = useState(true);
  const [showDeityPhoto, setShowDeityPhoto] = useState(true);
  const [showQrOnLastPage, setShowQrOnLastPage] = useState(true);
  const [captionMode, setCaptionMode] = useState<"video" | "carousel">("video");

  // Continuous Pothi Page-Turn Video State
  const [secondsPerPage, setSecondsPerPage] = useState<number>(8);
  const [transitionStyle, setTransitionStyle] = useState<PothiTransitionStyle>("page-flip");
  const [videoQuality, setVideoQuality] = useState<PothiVideoQuality>("whatsapp-compact");
  const [audioPreset, setAudioPreset] = useState<VideoAudioPresetId>("bell-drone");
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | undefined>(undefined);
  const [uploadedAudioName, setUploadedAudioName] = useState<string>("");
  const [showProgressBar, setShowProgressBar] = useState<boolean>(true);
  const [previewPlaying, setPreviewPlaying] = useState<boolean>(false);
  const [previewTimeSec, setPreviewTimeSec] = useState<number>(0);
  const [renderVersion, setRenderVersion] = useState<number>(0);
  const [exportingVideo, setExportingVideo] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<VideoExportProgress | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);
  const [exportedVideoExt, setExportedVideoExt] = useState<"mp4" | "webm">("mp4");
  const [exportedVideoSizeMb, setExportedVideoSizeMb] = useState<string>("");

  const [title, setTitle] = useState("श्री शिव चालीसा");
  const [subtitle, setSubtitle] = useState("अयोध्यादास विरचित — संपूर्ण ४० चौपाइयाँ, दोहे");
  const [sectionKind, setSectionKind] = useState<PosterSectionKind>("arunodaya");
  const [sectionLabel, setSectionLabel] = useState("अरुणोदय पाठ");
  const [canonicalUrl, setCanonicalUrl] = useState(`${SITE_URL}/chalisa/shiv-chalisa`);
  const [deityPhotoUrl, setDeityPhotoUrl] = useState<string | undefined>("/images/deities/bhagwan-shiv.jpg?v=2");

  const [customRawText, setCustomRawText] = useState("");
  const [pages, setPages] = useState<string[]>([]);
  const [editingPageIdx, setEditingPageIdx] = useState<number | null>(null);

  const [captionLang, setCaptionLang] = useState<"hi" | "mr">("hi");
  const [captionHi, setCaptionHi] = useState("");
  const [captionMr, setCaptionMr] = useState("");
  const [copiedCaption, setCopiedCaption] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<Array<{ pageNumber: number; url: string }>>([]);
  const [copiedUrlIdx, setCopiedUrlIdx] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const coverCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const videoPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewAudioRef = useRef<{ stop: () => void } | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  const videoConfig: PothiVideoConfig = useMemo(
    () => ({
      secondsPerPage,
      coverDurationSec: includeCoverPage ? 3 : 0,
      transitionSec: 0.85,
      transitionStyle,
      audioPreset,
      uploadedAudioUrl,
      themeId,
      showProgressBar,
      quality: videoQuality,
    }),
    [
      secondsPerPage,
      includeCoverPage,
      transitionStyle,
      audioPreset,
      uploadedAudioUrl,
      themeId,
      showProgressBar,
      videoQuality,
    ]
  );

  const totalSlideCount = pages.length + (includeCoverPage && pages.length > 0 ? 1 : 0);

  const totalVideoSec = useMemo(
    () => getPothiTotalDuration(totalSlideCount, videoConfig),
    [totalSlideCount, videoConfig]
  );

  // Load selected website content & paginate
  const loadContentBySlug = useCallback(
    (
      slug: string,
      pageChoice: number | "auto",
      fmt: MultiPageFormat,
      withMeaning: boolean,
      withChaupaiNumbers: boolean
    ) => {
      const found = allContents.find((c) => c.slug === slug) || allContents[0];
      if (!found) return;

      const extracted = extractFullContentForMultiPage(found);
      const blocks = buildStanzaBlocks(extracted.stanzas, withMeaning, withChaupaiNumbers);
      const paginated = paginateBlocksIntoPages(blocks, pageChoice, fmt);

      setTitle(extracted.title);
      setSubtitle(extracted.subtitle);
      setSectionKind(extracted.sectionKind);
      setSectionLabel(extracted.sectionLabel);
      setCanonicalUrl(extracted.canonicalUrl);
      setDeityPhotoUrl(extracted.deityPhotoUrl);
      setPages(paginated);
      setEditingPageIdx(null);
      setUploadedUrls([]);

      const caps = buildMultiPageCaptions(
        extracted.title,
        extracted.sectionLabel,
        paginated.length,
        extracted.canonicalUrl,
        captionMode
      );
      setCaptionHi(caps.captionHi);
      setCaptionMr(caps.captionMr);
    },
    [allContents, captionMode]
  );

  // Initial load & re-paginate when library source or pagination settings change
  useEffect(() => {
    if (sourceMode === "library") {
      loadContentBySlug(selectedSlug, targetPages, format, includeMeaning, numberChaupais);
    }
  }, [sourceMode, selectedSlug, targetPages, format, includeMeaning, numberChaupais, loadContentBySlug]);

  // Render cover canvas + all page canvases whenever pages or visual settings change
  useEffect(() => {
    let cancelled = false;
    const renderAll = async () => {
      if (includeCoverPage && coverCanvasRef.current && pages.length > 0) {
        await renderMultiPageToCanvas(coverCanvasRef.current, {
          canonicalUrl,
          sectionKind,
          sectionLabel,
          title,
          subtitle,
          pageNumber: 0,
          totalPages: pages.length,
          pageText: "",
          themeId,
          format,
          showDeityPhoto,
          deityPhotoUrl,
          showQrOnLastPage: false,
          columns: 1,
          isCoverPage: true,
        });
      }
      for (let i = 0; i < pages.length; i++) {
        if (cancelled) return;
        const canvas = canvasRefs.current[i];
        if (!canvas) continue;
        await renderMultiPageToCanvas(canvas, {
          canonicalUrl,
          sectionKind,
          sectionLabel,
          title,
          subtitle,
          pageNumber: i + 1,
          totalPages: pages.length,
          pageText: pages[i],
          themeId,
          format,
          showDeityPhoto,
          deityPhotoUrl,
          showQrOnLastPage,
          columns,
        });
      }
      if (!cancelled) {
        setRenderVersion((v) => v + 1);
      }
    };
    renderAll();
    return () => {
      cancelled = true;
    };
  }, [
    includeCoverPage,
    pages,
    canonicalUrl,
    sectionKind,
    sectionLabel,
    title,
    subtitle,
    themeId,
    format,
    showDeityPhoto,
    deityPhotoUrl,
    showQrOnLastPage,
    columns,
  ]);

  const handleApplyCustomSplit = () => {
    if (!customRawText.trim()) {
      setNotice("कृपया पहले पूरा पाठ पेस्ट या टाइप करें।");
      return;
    }
    const paginated = paginateRawTextIntoPages(customRawText, targetPages, format);
    setPages(paginated);
    setEditingPageIdx(null);
    setUploadedUrls([]);
    const caps = buildMultiPageCaptions(title || "पावन पाठ", sectionLabel, paginated.length, canonicalUrl);
    setCaptionHi(caps.captionHi);
    setCaptionMr(caps.captionMr);
    setNotice(`पाठ को ${toHindiDigits(paginated.length)} सुव्यवस्थित पृष्ठों में विभाजित किया गया।`);
  };

  const handleSwitchToCustomFromCurrent = () => {
    setSourceMode("custom");
    if (!customRawText.trim() && pages.length > 0) {
      setCustomRawText(pages.join("\n\n"));
    }
  };

  const handleDownloadAll = async (ext: "png" | "jpg") => {
    const base = sanitizeSlug(sourceMode === "library" ? selectedSlug : title);
    if (includeCoverPage && coverCanvasRef.current) {
      downloadCanvas(coverCanvasRef.current, `${base}-00-cover`, ext);
      await new Promise((r) => setTimeout(r, 260));
    }
    for (let i = 0; i < pages.length; i++) {
      downloadCanvas(canvasRefs.current[i], `${base}-page-${i + 1}-of-${pages.length}`, ext);
      await new Promise((r) => setTimeout(r, 260));
    }
    setNotice(
      `सभी ${toHindiDigits(totalSlideCount)} पृष्ठ (${ext.toUpperCase()}) डाउनलोड के लिए भेजे गए — अब आप इन्हें Instagram Carousel या Facebook Album में एक साथ अपलोड कर सकते हैं।`
    );
  };

  const handlePrintOrPdf = () => {
    const dataUrls: string[] = [];
    if (includeCoverPage && coverCanvasRef.current) {
      dataUrls.push(coverCanvasRef.current.toDataURL("image/png", 1.0));
    }
    for (let i = 0; i < pages.length; i++) {
      const c = canvasRefs.current[i];
      if (c) dataUrls.push(c.toDataURL("image/png", 1.0));
    }
    if (dataUrls.length === 0) return;

    const win = window.open("", "_blank", "width=920,height=1100");
    if (!win) {
      setNotice("ब्राउज़र ने प्रिंट विंडो ब्लॉक कर दी — कृपया पॉप-अप अनुमति दें या PNG डाउनलोड करें।");
      return;
    }

    const html = `<!doctype html>
<html lang="hi">
<head>
  <meta charset="utf-8" />
  <title>${title} — DivyaPrabhaVani</title>
  <style>
    @page { margin: 0; size: auto; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #faf6ee; display: flex; flex-direction: column; align-items: center; }
    .page { width: 100%; max-width: 100vw; page-break-after: always; break-after: page; display: flex; justify-content: center; align-items: center; padding: 0; }
    .page:last-child { page-break-after: auto; break-after: auto; }
    img { width: 100%; height: auto; max-height: 100vh; object-fit: contain; display: block; }
  </style>
</head>
<body>
  ${dataUrls.map((src, i) => `<div class="page"><img src="${src}" alt="Page ${i + 1}" /></div>`).join("\n")}
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };</script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  const handleUploadSetToCloud = async () => {
    if (pages.length === 0) return;
    setUploading(true);
    setNotice(null);
    try {
      const blobs: Array<{ pageNumber: number; blob: Blob }> = [];
      let slideNum = 1;
      if (includeCoverPage && coverCanvasRef.current) {
        const cBlob = await canvasToBlob(coverCanvasRef.current, "image/png", 0.95);
        if (cBlob) blobs.push({ pageNumber: slideNum++, blob: cBlob });
      }
      for (let i = 0; i < pages.length; i++) {
        const c = canvasRefs.current[i];
        if (!c) continue;
        const blob = await canvasToBlob(c, "image/png", 0.95);
        if (blob) blobs.push({ pageNumber: slideNum++, blob });
      }
      if (blobs.length === 0) {
        setNotice("पृष्ठ छवियाँ तैयार नहीं हो सकीं।");
        return;
      }
      const base = sanitizeSlug(sourceMode === "library" ? selectedSlug : title);
      const res = await uploadMultiPageSetToStorage(base, blobs);
      if (res.error) {
        setNotice(`क्लाउड अपलोड त्रुटि: ${res.error}`);
      } else {
        setUploadedUrls(res.urls);
        setNotice(
          `सभी ${toHindiDigits(res.urls.length)} पृष्ठ Firebase Storage में सुरक्षित अपलोड हो गए! नीचे दिए लिंक कॉपी कर साझा करें।`
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCopyCaption = async () => {
    const text = captionLang === "hi" ? captionHi : captionMr;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // ignore
    }
  };

  // Helper to collect active page canvases (including Cover Page as Slide 0 when enabled)
  const getActivePageCanvases = useCallback((): HTMLCanvasElement[] => {
    const out: HTMLCanvasElement[] = [];
    if (includeCoverPage && coverCanvasRef.current && coverCanvasRef.current.width > 0) {
      out.push(coverCanvasRef.current);
    }
    for (let i = 0; i < pages.length; i++) {
      const c = canvasRefs.current[i];
      if (c && c.width > 0 && c.height > 0) out.push(c);
    }
    return out;
  }, [includeCoverPage, pages.length]);

  // Draw current preview frame whenever paused/scrubbed or pages re-rendered
  useEffect(() => {
    if (previewPlaying) return;
    const previewCanvas = videoPreviewCanvasRef.current;
    const pageCanvases = getActivePageCanvases();
    if (!previewCanvas || pageCanvases.length === 0) return;

    previewCanvas.width = pageCanvases[0].width;
    previewCanvas.height = pageCanvases[0].height;
    const ctx = previewCanvas.getContext("2d");
    if (!ctx) return;
    renderPothiVideoFrameAtTime(ctx, pageCanvases, videoConfig, previewTimeSec);
  }, [previewPlaying, previewTimeSec, renderVersion, videoConfig, getActivePageCanvases]);

  // Animated live preview loop
  useEffect(() => {
    if (!previewPlaying) return;
    const previewCanvas = videoPreviewCanvasRef.current;
    const pageCanvases = getActivePageCanvases();
    if (!previewCanvas || pageCanvases.length === 0 || totalVideoSec <= 0) {
      setPreviewPlaying(false);
      return;
    }

    previewCanvas.width = pageCanvases[0].width;
    previewCanvas.height = pageCanvases[0].height;
    const ctx = previewCanvas.getContext("2d");
    if (!ctx) return;

    previewAudioRef.current?.stop();
    previewAudioRef.current = startPothiPreviewAudio(videoConfig, pageCanvases.length);

    const startOffset = previewTimeSec >= totalVideoSec - 0.15 ? 0 : previewTimeSec;
    const startMs = performance.now();
    let rafId = 0;

    const tick = () => {
      const elapsed = startOffset + (performance.now() - startMs) / 1000;
      if (elapsed >= totalVideoSec) {
        setPreviewTimeSec(0);
        setPreviewPlaying(false);
        return;
      }
      setPreviewTimeSec(elapsed);
      renderPothiVideoFrameAtTime(ctx, pageCanvases, videoConfig, elapsed);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      previewAudioRef.current?.stop();
      previewAudioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewPlaying]);

  const slideStartTimes = useMemo(() => {
    const starts: number[] = [];
    let t = 0;
    if (includeCoverPage && pages.length > 0) {
      starts.push(t);
      t += 3;
    }
    for (let i = 0; i < pages.length; i++) {
      starts.push(t);
      t += secondsPerPage;
    }
    return starts;
  }, [includeCoverPage, pages.length, secondsPerPage]);

  const currentSlideIndex = useMemo(() => {
    if (slideStartTimes.length === 0) return 0;
    let idx = 0;
    for (let i = 0; i < slideStartTimes.length; i++) {
      if (previewTimeSec >= slideStartTimes[i] - 0.02) {
        idx = i;
      }
    }
    return idx;
  }, [slideStartTimes, previewTimeSec]);

  const handleJumpPreviewPage = (delta: number) => {
    if (slideStartTimes.length === 0) return;
    setPreviewPlaying(false);
    const nextIdx = Math.max(0, Math.min(slideStartTimes.length - 1, currentSlideIndex + delta));
    setPreviewTimeSec(slideStartTimes[nextIdx] + 0.05);
  };

  const handleUploadCustomAudio = (file: File | null) => {
    if (!file) return;
    if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
    const url = URL.createObjectURL(file);
    setUploadedAudioUrl(url);
    setUploadedAudioName(file.name);
  };

  const handleExportPothiVideo = async () => {
    const pageCanvases = getActivePageCanvases();
    if (pageCanvases.length === 0) {
      setNotice("कृपया पहले पृष्ठ तैयार होने दें।");
      return;
    }
    setPreviewPlaying(false);
    setExportingVideo(true);
    setExportProgress({ phase: "preparing", percent: 2, elapsedSec: 0, totalSec: totalVideoSec });
    setNotice(null);

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const res = await exportPothiPageTurnVideo(
        pageCanvases,
        videoConfig,
        (prog) => setExportProgress(prog),
        controller.signal
      );

      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
      const url = URL.createObjectURL(res.blob);
      const sizeMb = (res.blob.size / (1024 * 1024)).toFixed(2);
      setExportedVideoUrl(url);
      setExportedVideoExt(res.extension);
      setExportedVideoSizeMb(sizeMb);

      const base = sanitizeSlug(sourceMode === "library" ? selectedSlug : title);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${base}-${pages.length}-pages-pothi.${res.extension}`;
      a.click();

      setNotice(
        `संपूर्ण ${toHindiDigits(pages.length)} पृष्ठों का निरंतर पोथी वीडियो (${Math.round(res.durationSec)} सेकंड, ${sizeMb} MB, .${res.extension}) तैयार होकर डाउनलोड हो गया! अब आप इसे WhatsApp, Instagram Reel या Facebook पर आसानी से साझा कर सकते हैं।`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "वीडियो निर्माण विफल रहा।";
      setNotice(msg);
    } finally {
      setExportingVideo(false);
      setExportProgress(null);
      exportAbortRef.current = null;
    }
  };

  const featuredItems = useMemo(
    () =>
      FEATURED_SLUGS.map((s) => allContents.find((c) => c.slug === s)).filter(
        (c): c is ContentItem => Boolean(c)
      ),
    [allContents]
  );

  const filteredContents = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    if (!q) return allContents;
    return allContents.filter((item) => {
      const hay = [
        item.title.hi || "",
        item.title.mr || "",
        item.title.en || "",
        item.deity || "",
        item.moduleId || "",
        item.slug || "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allContents, contentSearch]);

  return (
    <div className="space-y-5">
      {/* Intro & Controls Card */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
              <BookOpen className="w-5 h-5" style={{ color: "var(--accent-kumkum)" }} />
              <span>संपूर्ण पाठ — बहु-पृष्ठ पोथी एवं कैरोसेल स्टूडियो (२–३+ पृष्ठ)</span>
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
              उदाहरण: संपूर्ण <strong>श्री शिव चालीसा</strong>, हनुमान चालीसा, दुर्गा चालीसा या कोई भी स्तोत्र हमारी वेबसाइट की शास्त्रीय पोथी थीम में २, ३ या अधिक पृष्ठों में तैयार करें — Instagram Carousel, Facebook Album या PDF के लिए सीधे डाउनलोड/अपलोड करें।
            </p>
          </div>

          <div
            className="inline-flex rounded-full p-0.5 border text-xs shrink-0"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={() => setSourceMode("library")}
              className="px-3 py-1 rounded-full cursor-pointer font-medium"
              style={{
                backgroundColor: sourceMode === "library" ? "var(--accent-kumkum)" : "transparent",
                color: sourceMode === "library" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              वेबसाइट संग्रह से चुनें
            </button>
            <button
              type="button"
              onClick={handleSwitchToCustomFromCurrent}
              className="px-3 py-1 rounded-full cursor-pointer font-medium"
              style={{
                backgroundColor: sourceMode === "custom" ? "var(--accent-kumkum)" : "transparent",
                color: sourceMode === "custom" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              कस्टम पाठ पेस्ट करें
            </button>
          </div>
        </div>

        {notice && (
          <div
            className="rounded-xl px-4 py-2.5 text-xs border flex items-center justify-between gap-2"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--accent-brass)",
              color: "var(--ink-primary)",
            }}
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="underline cursor-pointer text-[11px] shrink-0"
              style={{ color: "var(--ink-muted)" }}
            >
              बंद करें
            </button>
          </div>
        )}

        {/* Quick Presets + Library Selector OR Custom Text Input */}
        {sourceMode === "library" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold mr-1" style={{ color: "var(--ink-muted)" }}>
                लोकप्रिय पूर्ण पाठ:
              </span>
              {featuredItems.map((item) => {
                const active = selectedSlug === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(item.slug);
                      setTargetPages("auto");
                      setPreviewPlaying(false);
                      setPreviewTimeSec(0);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-surface)",
                      borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: active ? "#FAF6EE" : "var(--ink-primary)",
                    }}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{getLocalizedText(item.title, "hi")}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1 relative">
                <div className="flex items-center justify-between gap-1">
                  <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                    संपूर्ण वेबसाइट पाठ चुनें ({contentSearch.trim() ? `${filteredContents.length} / ${allContents.length}` : allContents.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setContentSearch("");
                      setSearchDropdownOpen(false);
                    }}
                    disabled={!contentSearch && !searchDropdownOpen}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-default"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    <X className="w-3 h-3" />
                    <span>रद्द करें (Cancel)</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: "var(--accent-kumkum)" }}
                    />
                    <input
                      type="text"
                      value={contentSearch}
                      onFocus={() => setSearchDropdownOpen(true)}
                      onClick={() => setSearchDropdownOpen(true)}
                      onChange={(e) => {
                        setContentSearch(e.target.value);
                        setSearchDropdownOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setContentSearch("");
                          setSearchDropdownOpen(false);
                        }
                      }}
                      placeholder={`पाठ खोजें... (अभी: ${getLocalizedText(allContents.find((c) => c.slug === selectedSlug)?.title || { hi: "श्री शिव चालीसा" }, "hi")})`}
                      className="w-full pl-8 pr-8 py-2 rounded-xl border text-xs"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: searchDropdownOpen ? "var(--accent-kumkum)" : "var(--accent-brass)",
                      }}
                    />
                    <button
                      type="button"
                      aria-label={searchDropdownOpen ? "सूची बंद करें" : "सूची खोलें"}
                      onClick={() => setSearchDropdownOpen((o) => !o)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/5 cursor-pointer"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      <ChevronDown
                        className="w-3.5 h-3.5 transition-transform"
                        style={{ transform: searchDropdownOpen ? "rotate(180deg)" : "none" }}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setContentSearch("");
                      setSearchDropdownOpen(false);
                    }}
                    title="खोज रद्द करें (Cancel)"
                    className="px-2.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: contentSearch || searchDropdownOpen ? "var(--accent-kumkum-soft)" : "var(--bg-surface)",
                      borderColor: contentSearch || searchDropdownOpen ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: "var(--accent-kumkum)",
                    }}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Cancel</span>
                  </button>
                </div>

                {searchDropdownOpen && (
                  <div
                    className="absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-xl border shadow-lg divide-y"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--accent-brass)",
                    }}
                  >
                    {filteredContents.length === 0 ? (
                      <div className="p-3 text-xs text-center" style={{ color: "var(--ink-muted)" }}>
                        &quot;{contentSearch}&quot; से कोई पाठ नहीं मिला।
                      </div>
                    ) : (
                      filteredContents.map((item) => {
                        const isSelected = item.slug === selectedSlug;
                        return (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => {
                              setSelectedSlug(item.slug);
                              setTargetPages("auto");
                              setContentSearch("");
                              setSearchDropdownOpen(false);
                              setPreviewPlaying(false);
                              setPreviewTimeSec(0);
                            }}
                            className="w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-[#F2E8D5]"
                            style={{
                              backgroundColor: isSelected ? "var(--accent-kumkum-soft)" : "transparent",
                              color: isSelected ? "var(--accent-kumkum)" : "var(--ink-primary)",
                            }}
                          >
                            <span className="truncate font-medium">
                              {getLocalizedText(item.title, "hi")}
                            </span>
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded shrink-0"
                              style={{ backgroundColor: "var(--bg-surface)", color: "var(--ink-muted)" }}
                            >
                              {item.moduleId}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  पोथी शीर्षक (संपादन योग्य)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  उप-शीर्षक (पृष्ठ १ पर)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded-xl p-4 sandal-surface">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  शीर्षक
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="जैसे: श्री शिव चालीसा"
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  उप-शीर्षक
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="संपूर्ण शुद्ध पाठ"
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  वेबसाइट लिंक (QR के लिए)
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                संपूर्ण पाठ यहाँ पेस्ट करें (उप-शीर्षक के लिए <code>॥ दोहा ॥</code> या <code>॥ चौपाई ॥</code> लिख सकते हैं)
              </label>
              <textarea
                rows={6}
                value={customRawText}
                onChange={(e) => setCustomRawText(e.target.value)}
                placeholder="॥ प्रारंभिक दोहा ॥&#10;जय गणेश गिरिजा सुवन..."
                className="w-full px-3 py-2 rounded-xl border text-xs leading-relaxed"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <button
              type="button"
              onClick={handleApplyCustomSplit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>चयनित पृष्ठों में विभाजित करें</span>
            </button>
          </div>
        )}

        {/* Layout, Page Count, Format & Website Theme Strip */}
        <div className="grid gap-3 pt-2 border-t md:grid-cols-2 lg:grid-cols-4" style={{ borderColor: "var(--border-subtle)" }}>
          {/* Page Count */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: "var(--ink-secondary)" }}>
              <Layers className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
              <span>कितने पृष्ठ बनाएँ? (पद + भावार्थ साथ रहेंगे)</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {(["auto", 2, 3, 4, 5, 6, 7, 8] as const).map((cnt) => {
                const active = targetPages === cnt;
                return (
                  <button
                    key={String(cnt)}
                    type="button"
                    onClick={() => {
                      setPreviewPlaying(false);
                      setPreviewTimeSec(0);
                      setTargetPages(cnt);
                    }}
                    className="px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: active ? "#FAF6EE" : "var(--ink-primary)",
                    }}
                  >
                    {cnt === "auto" ? `ऑटो (${toHindiDigits(pages.length)})` : `${toHindiDigits(cnt)} पृष्ठ`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: "var(--ink-secondary)" }}>
              <FileText className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
              <span>पृष्ठ आकार (Format)</span>
            </span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as MultiPageFormat)}
              className="w-full px-2.5 py-1.5 rounded-xl border text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {MULTIPAGE_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} ({f.dimensionsLabel})
                </option>
              ))}
            </select>
          </div>

          {/* Website Theme */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: "var(--ink-secondary)" }}>
              <Palette className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
              <span>वेबसाइट थीम</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {POSTER_THEMES.map((t) => {
                const active = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: active ? "#FAF6EE" : "var(--ink-primary)",
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border"
                      style={{ backgroundColor: t.swatchBg, borderColor: t.swatchAccent }}
                    />
                    <span>{t.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Columns & Toggles */}
          <div className="space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: "var(--ink-secondary)" }}>
              <Columns2 className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
              <span>पृष्ठ विकल्प</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setColumns(columns === 1 ? 2 : 1)}
                className="px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer"
                style={{
                  backgroundColor: columns === 2 ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                  borderColor: columns === 2 ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  color: "var(--ink-primary)",
                }}
              >
                {columns === 1 ? "१ कॉलम (केंद्रित)" : "२ कॉलम (पोथी)"}
              </button>
              <label className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCoverPage}
                  onChange={(e) => {
                    setPreviewPlaying(false);
                    setPreviewTimeSec(0);
                    setIncludeCoverPage(e.target.checked);
                  }}
                />
                <span>मुखपृष्ठ (Cover)</span>
              </label>
              <label className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDeityPhoto}
                  onChange={(e) => setShowDeityPhoto(e.target.checked)}
                />
                <span>देव चित्र</span>
              </label>
              <label className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showQrOnLastPage}
                  onChange={(e) => setShowQrOnLastPage(e.target.checked)}
                />
                <span>अंत में QR</span>
              </label>
              {sourceMode === "library" && (
                <>
                  <label className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={numberChaupais}
                      onChange={(e) => setNumberChaupais(e.target.checked)}
                    />
                    <span>चौपाई क्रमांक (१–४०)</span>
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeMeaning}
                      onChange={(e) => setIncludeMeaning(e.target.checked)}
                    />
                    <span>भावार्थ</span>
                  </label>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Continuous Pothi Page-Turn Video / Reel Studio */}
      <section className="rounded-2xl p-5 pothi-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-pothi text-xl flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
              <Film className="w-5 h-5" style={{ color: "var(--accent-kumkum)" }} />
              <span>निरंतर पोथी पेज-टर्न वीडियो (Instagram Reel / Facebook Video)</span>
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
              सभी {toHindiDigits(pages.length)} पृष्ठ एक ही वीडियो में अपने आप पन्ना पलटते हुए चलेंगे — भक्त आराम से पढ़ सकते हैं या पॉज़ कर पाठ कर सकते हैं। कुल अवधि:{" "}
              <strong>{toHindiDigits(Math.round(totalVideoSec))} सेकंड</strong>।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {exportingVideo ? (
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: "#FEE2E2",
                  borderColor: "#FCA5A5",
                  color: "#991B1B",
                }}
              >
                <Square className="w-3.5 h-3.5" />
                <span>रद्द करें</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleExportPothiVideo}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                <Film className="w-4 h-4" />
                <span>पोथी वीडियो डाउनलोड करें (MP4 / WebM)</span>
              </button>
            )}
          </div>
        </div>

        {exportingVideo && exportProgress && (
          <div className="rounded-xl p-3 sandal-surface space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span style={{ color: "var(--accent-kumkum)" }}>
                पृष्ठ पलटते हुए पोथी वीडियो रिकॉर्ड हो रहा है ({exportProgress.percent}%)...
              </span>
              <span style={{ color: "var(--ink-muted)" }}>
                {Math.round(exportProgress.elapsedSec)}s / {Math.round(exportProgress.totalSec)}s
              </span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden bg-[#E3D5BC]">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${exportProgress.percent}%`,
                  backgroundColor: "var(--accent-kumkum)",
                }}
              />
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[300px_1fr] items-start">
          {/* Interactive Live Page-Turn Preview Player */}
          <div className="space-y-2.5">
            <div
              className="rounded-2xl overflow-hidden border bg-[#FAF6EE] mx-auto max-w-[300px]"
              style={{ borderColor: "var(--accent-brass)" }}
            >
              <canvas ref={videoPreviewCanvasRef} className="w-full h-auto block" />
            </div>

            <div className="flex items-center justify-between gap-1.5 max-w-[300px] mx-auto">
              <button
                type="button"
                onClick={() => handleJumpPreviewPage(-1)}
                className="p-2 rounded-xl border cursor-pointer"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                title="पिछला पृष्ठ"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setPreviewPlaying((p) => !p)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
              >
                {previewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>
                  {previewPlaying ? "रोकें (Pause)" : "पेज-टर्न प्रीव्यू चलाएँ"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleJumpPreviewPage(1)}
                className="p-2 rounded-xl border cursor-pointer"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                title="अगला पृष्ठ"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="max-w-[300px] mx-auto space-y-1">
              <input
                type="range"
                min={0}
                max={Math.max(1, totalVideoSec)}
                step={0.1}
                value={Math.min(previewTimeSec, totalVideoSec)}
                onChange={(e) => {
                  setPreviewPlaying(false);
                  setPreviewTimeSec(Number(e.target.value));
                }}
                className="w-full accent-[#8e281b] cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--ink-muted)" }}>
                <span>
                  {includeCoverPage && currentSlideIndex === 0
                    ? `मुखपृष्ठ (Cover)`
                    : `पृष्ठ ${toHindiDigits(
                        includeCoverPage ? currentSlideIndex : currentSlideIndex + 1
                      )} / ${toHindiDigits(pages.length)}`}
                </span>
                <span>
                  {Math.floor(previewTimeSec)}s / {Math.round(totalVideoSec)}s
                </span>
              </div>
            </div>
          </div>

          {/* Video Settings Panel */}
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  प्रति पृष्ठ पढ़ने का समय (Reading Pace)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[6, 8, 10, 12].map((sec) => {
                    const active = secondsPerPage === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setPreviewPlaying(false);
                          setSecondsPerPage(sec);
                        }}
                        className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                          borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                          color: active ? "#FAF6EE" : "var(--ink-primary)",
                        }}
                      >
                        {toHindiDigits(sec)} सेकंड
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  ७ पृष्ठ × ८ सेकंड = ५६ सेकंड (Instagram व Facebook Reel के ६० सेकंड दायरे में सटीक)।
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  पृष्ठ बदलने की शैली (Transition)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTransitionStyle("page-flip")}
                    className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: transitionStyle === "page-flip" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      borderColor: transitionStyle === "page-flip" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: transitionStyle === "page-flip" ? "#FAF6EE" : "var(--ink-primary)",
                    }}
                  >
                    पुस्तक पन्ना पलटना (Page Flip)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransitionStyle("slide")}
                    className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: transitionStyle === "slide" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                      borderColor: transitionStyle === "slide" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: transitionStyle === "slide" ? "#FAF6EE" : "var(--ink-primary)",
                    }}
                  >
                    स्मूथ स्लाइड (Slide)
                  </button>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showProgressBar}
                    onChange={(e) => setShowProgressBar(e.target.checked)}
                  />
                  <span>नीचे सुनहरी पठन प्रगति पट्टी (Progress Bar) दिखाएँ</span>
                </label>
              </div>
            </div>

            {/* Video File Size / Quality Preset */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold" style={{ color: "var(--ink-secondary)" }}>
                वीडियो फ़ाइल आकार (File Size / Quality)
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setVideoQuality("whatsapp-compact")}
                  className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: videoQuality === "whatsapp-compact" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                    borderColor: videoQuality === "whatsapp-compact" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: videoQuality === "whatsapp-compact" ? "#FAF6EE" : "var(--ink-primary)",
                  }}
                >
                  WhatsApp + सोशल कॉम्पैक्ट (~2–3 MB • अनुशंसित)
                </button>
                <button
                  type="button"
                  onClick={() => setVideoQuality("hd-social")}
                  className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: videoQuality === "hd-social" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                    borderColor: videoQuality === "hd-social" ? "var(--accent-kumkum)" : "var(--border-subtle)",
                    color: videoQuality === "hd-social" ? "#FAF6EE" : "var(--ink-primary)",
                  }}
                >
                  उच्च गुणवत्ता HD 1080p (~6–10 MB)
                </button>
              </div>
            </div>

            {/* Audio Preset + Optional Custom Recitation MP3 */}
            <div className="rounded-xl p-3.5 sandal-surface space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: "var(--ink-primary)" }}>
                  <Music className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
                  <span>भक्ति ध्वनि / ऑडियो (Audio)</span>
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium cursor-pointer bg-[#FFFDF8]">
                  <span>अपना MP3 / पाठ ऑडियो जोड़ें</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => handleUploadCustomAudio(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {AUDIO_PRESETS.map((ap) => {
                  const active = audioPreset === ap.id;
                  return (
                    <button
                      key={ap.id}
                      type="button"
                      onClick={() => setAudioPreset(ap.id)}
                      className="text-left p-2.5 rounded-xl border text-xs cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--accent-kumkum)" : "var(--bg-elevated)",
                        borderColor: active ? "var(--accent-kumkum)" : "var(--border-subtle)",
                        color: active ? "#FAF6EE" : "var(--ink-primary)",
                      }}
                    >
                      <p className="font-semibold text-[11px]">{ap.label}</p>
                      <p className="text-[10px] opacity-80 mt-0.5">{ap.description}</p>
                    </button>
                  );
                })}
              </div>

              {uploadedAudioName && (
                <div className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border" style={{ borderColor: "var(--border-subtle)" }}>
                  <span className="truncate">🎵 अपलोड ऑडियो: {uploadedAudioName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
                      setUploadedAudioUrl(undefined);
                      setUploadedAudioName("");
                    }}
                    className="p-0.5 cursor-pointer"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {exportedVideoUrl && (
              <div className="rounded-xl p-3 border space-y-2" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "#6EE7B7" }}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-800">
                    ✓ पोथी वीडियो तैयार है (.{exportedVideoExt}{exportedVideoSizeMb ? ` • ${exportedVideoSizeMb} MB` : ""})
                  </span>
                  <a
                    href={exportedVideoUrl}
                    download={`${sanitizeSlug(sourceMode === "library" ? selectedSlug : title)}-${pages.length}-pages-pothi.${exportedVideoExt}`}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  >
                    <Download className="w-3 h-3" />
                    <span>पुनः डाउनलोड करें</span>
                  </a>
                </div>
                <video
                  src={exportedVideoUrl}
                  controls
                  className="w-full max-h-[260px] rounded-lg bg-black"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bulk Export & Cloud Upload Action Bar */}
      <section className="rounded-2xl p-4 pothi-card flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
            तैयार पृष्ठ सेट: <strong>{title}</strong> ({toHindiDigits(pages.length)} पृष्ठ)
          </p>
          <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
            Instagram Carousel / Facebook Multi-Photo पोस्ट के लिए सभी PNG/JPG एक साथ डाउनलोड करें, PDF प्रिंट करें या क्लाउड में सहेजें।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleDownloadAll("png")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>सभी {toHindiDigits(pages.length)} PNG डाउनलोड</span>
          </button>

          <button
            type="button"
            onClick={() => handleDownloadAll("jpg")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>सभी JPG</span>
          </button>

          <button
            type="button"
            onClick={handlePrintOrPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--accent-brass)",
              color: "var(--accent-kumkum)",
            }}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>PDF / प्रिंट</span>
          </button>

          <button
            type="button"
            disabled={uploading}
            onClick={handleUploadSetToCloud}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          >
            <CloudUpload className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
            <span>{uploading ? "अपलोड हो रहा है..." : "क्लाउड में अपलोड करें"}</span>
          </button>
        </div>
      </section>

      {/* Uploaded Cloud URLs Panel (if uploaded) */}
      {uploadedUrls.length > 0 && (
        <section className="rounded-2xl p-4 pothi-card space-y-2.5">
          <h3 className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
            क्लाउड Storage में अपलोड हुए पृष्ठ लिंक (सीधे साझा या अपलोड हेतु)
          </h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {uploadedUrls.map((u, idx) => (
              <div
                key={u.pageNumber}
                className="rounded-xl p-2.5 border flex items-center justify-between gap-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                <a
                  href={u.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline truncate font-medium"
                  style={{ color: "var(--accent-kumkum)" }}
                >
                  पृष्ठ {toHindiDigits(u.pageNumber)} — खोलें
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(u.url);
                    setCopiedUrlIdx(idx);
                    setTimeout(() => setCopiedUrlIdx(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] shrink-0 cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                >
                  {copiedUrlIdx === idx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedUrlIdx === idx ? "कॉपी ✓" : "लिंक"}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Multi-Page Live Canvas Preview Grid */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 items-start">
        {includeCoverPage && pages.length > 0 && (
          <div className="rounded-2xl p-4 pothi-card space-y-3 border-2" style={{ borderColor: "var(--accent-brass)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: "var(--accent-brass)", color: "#FFFDF8" }}
                >
                  मुखपृष्ठ (Cover • 3s)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadCanvas(
                      coverCanvasRef.current,
                      `${sanitizeSlug(sourceMode === "library" ? selectedSlug : title)}-00-cover`,
                      "png"
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <Download className="w-3 h-3" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCanvas(
                      coverCanvasRef.current,
                      `${sanitizeSlug(sourceMode === "library" ? selectedSlug : title)}-00-cover`,
                      "jpg"
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <Download className="w-3 h-3" />
                  <span>JPG</span>
                </button>
              </div>
            </div>
            <div
              className="rounded-xl overflow-hidden border bg-[#FAF6EE]"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <canvas ref={coverCanvasRef} className="w-full h-auto block" />
            </div>
          </div>
        )}

        {pages.map((pageText, idx) => {
          const isEditing = editingPageIdx === idx;
          const fileBase = `${sanitizeSlug(sourceMode === "library" ? selectedSlug : title)}-page-${idx + 1}`;
          return (
            <div key={idx} className="rounded-2xl p-4 pothi-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  >
                    पृष्ठ {toHindiDigits(idx + 1)} / {toHindiDigits(pages.length)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingPageIdx(isEditing ? null : idx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                    style={{
                      backgroundColor: isEditing ? "var(--accent-kumkum-soft)" : "var(--bg-elevated)",
                      borderColor: isEditing ? "var(--accent-kumkum)" : "var(--border-subtle)",
                      color: "var(--ink-primary)",
                    }}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isEditing ? "बंद करें" : "संपादित"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCanvas(canvasRefs.current[idx], fileBase, "png")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <Download className="w-3 h-3" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCanvas(canvasRefs.current[idx], fileBase, "jpg")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <Download className="w-3 h-3" />
                    <span>JPG</span>
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="space-y-1">
                  <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    पृष्ठ {toHindiDigits(idx + 1)} का पाठ सीधे सुधारें (कैनवास तुरंत अपडेट होगा):
                  </label>
                  <textarea
                    rows={8}
                    value={pageText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPages((prev) => prev.map((p, pIdx) => (pIdx === idx ? val : p)));
                    }}
                    className="w-full px-2.5 py-2 rounded-xl border text-xs leading-relaxed"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--accent-brass)" }}
                  />
                </div>
              )}

              <div
                className="rounded-xl overflow-hidden border bg-[#FAF6EE]"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <canvas
                  ref={(el) => {
                    canvasRefs.current[idx] = el;
                  }}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Ready Carousel / Album Caption */}
      <section className="rounded-2xl p-4 pothi-card space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
            तैयार कैप्शन (WhatsApp, Instagram & Facebook के लिए)
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCaptionMode("video");
                const caps = buildMultiPageCaptions(title, sectionLabel, pages.length, canonicalUrl, "video");
                setCaptionHi(caps.captionHi);
                setCaptionMr(caps.captionMr);
              }}
              className="px-2.5 py-1 rounded-full text-xs border cursor-pointer"
              style={{
                backgroundColor: captionMode === "video" ? "var(--accent-brass)" : "var(--bg-elevated)",
                color: captionMode === "video" ? "#FFFDF8" : "var(--ink-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              वीडियो / WhatsApp
            </button>
            <button
              type="button"
              onClick={() => {
                setCaptionMode("carousel");
                const caps = buildMultiPageCaptions(title, sectionLabel, pages.length, canonicalUrl, "carousel");
                setCaptionHi(caps.captionHi);
                setCaptionMr(caps.captionMr);
              }}
              className="px-2.5 py-1 rounded-full text-xs border cursor-pointer"
              style={{
                backgroundColor: captionMode === "carousel" ? "var(--accent-brass)" : "var(--bg-elevated)",
                color: captionMode === "carousel" ? "#FFFDF8" : "var(--ink-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              कैरोसेल (Swipe)
            </button>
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
      </section>
    </div>
  );
}
