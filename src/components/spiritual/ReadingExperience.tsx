"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Download,
  MessageCircle,
  Share2,
  Type,
  Play,
  Pause,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Link2,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
} from "lucide-react";
import {
  getLocalizedText,
  type ContentBlock,
  type ContentItem,
} from "@/lib/schemas/spiritual";
import { resolveMediaUrl } from "@/lib/firebase/media";
import { isSafeHttpUrl } from "@/lib/security/sanitize";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { KavachMandalaOverlay } from "@/components/spiritual/KavachMandalaOverlay";
import { YouTubeIcon } from "@/components/spiritual/SpiritualIcons";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** Official DivyaPrabhaVani YouTube video links mapped to matching reading pages */
const CONTENT_YOUTUBE_LINKS: Record<string, { url: string; label: string }> = {
  "gayatri-mantra": {
    url: "https://www.youtube.com/shorts/3-1GlHJFHPo",
    label: "YouTube पर गायत्री मंत्र सुनें",
  },
};

export interface SavedBookmark {
  slug: string;
  moduleId: string;
  title: string;
  summary: string;
  savedAt: string;
}

const BOOKMARKS_KEY = "tirthvani-bookmarks";

export function ReadingExperience({
  item,
  isPreview = false,
}: {
  item: ContentItem;
  isPreview?: boolean;
}) {
  const { locale, t } = useLanguage();
  const [fontSize, setFontSize] = useState<number>(25);
  const [showMeaning, setShowMeaning] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState<boolean>(false);
  const [scrollHidden, setScrollHidden] = useState<boolean>(false);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const lastScrollY = useRef<number>(0);

  // Use 30px default on desktop/tablet (>=640px) and 25px on mobile for generous reading space
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 640) {
      setFontSize(30);
    }
  }, []);

  // Smart Auto-Hide on Scroll (Reading Mode) for mobile
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollY.current = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (currentY < 80) {
          setScrollHidden(false);
        } else if (delta > 14 && currentY > 120) {
          setScrollHidden(true);
          setMobileToolsOpen(false);
        } else if (delta < -14) {
          setScrollHidden(false);
        }

        lastScrollY.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sync immersive/focus reading attributes to <html> so MobileBottomNav & SiteHeader smoothly hide
  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    if (scrollHidden && !mobileToolsOpen) {
      html.setAttribute("data-reading-immersive", "true");
    } else {
      html.removeAttribute("data-reading-immersive");
    }
    if (focusMode) {
      html.setAttribute("data-reading-focus", "true");
    } else {
      html.removeAttribute("data-reading-focus");
    }
    return () => {
      html.removeAttribute("data-reading-immersive");
      html.removeAttribute("data-reading-focus");
    };
  }, [scrollHidden, focusMode, mobileToolsOpen]);

  const title = getLocalizedText(item.title, locale);
  const subtitle = getLocalizedText(item.subtitle, locale);
  const heroUrl = resolveMediaUrl(item.heroImage);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const list = JSON.parse(raw) as SavedBookmark[];
        setIsSaved(list.some((b) => b.slug === item.slug && b.moduleId === item.moduleId));
      }
    } catch {
      // ignore
    }
  }, [item.slug, item.moduleId]);

  useEffect(() => {
    if (!autoScroll) return;
    // +25% faster smooth auto-scroll (36ms interval vs previous 45ms) for web & mobile
    const timer = window.setInterval(() => {
      window.scrollBy({ top: 1, behavior: "auto" });
    }, 36);
    return () => window.clearInterval(timer);
  }, [autoScroll]);

  const toggleSave = () => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      const list: SavedBookmark[] = raw ? JSON.parse(raw) : [];
      const exists = list.some((b) => b.slug === item.slug && b.moduleId === item.moduleId);
      const next = exists
        ? list.filter((b) => !(b.slug === item.slug && b.moduleId === item.moduleId))
        : [
            {
              slug: item.slug,
              moduleId: item.moduleId,
              title,
              summary: getLocalizedText(item.summary, "hi"),
              savedAt: new Date().toISOString(),
            },
            ...list,
          ];
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      setIsSaved(!exists);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `${title} — दिव्य प्रभा वाणी (DivyaPrabhaVani) पर पढ़ें`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleWhatsAppShare = () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://divyaprabhavani.com/${item.moduleId}/${item.slug}`;
    const firstVerse = item.blocks.find((b) => b.type === "verse_block");
    const snippet =
      firstVerse && firstVerse.type === "verse_block"
        ? firstVerse.originalText.split("\n").slice(0, 2).join("\n")
        : "";
    const msg = [
      `🙏 *${title}*`,
      snippet ? `\n${snippet}` : "",
      `\n📖 संपूर्ण शुद्ध पाठ, भावार्थ एवं निःशुल्क A4 PDF पढ़ें:\n🌐 ${shareUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof window !== "undefined") {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      w.gtag?.("event", "whatsapp_share", {
        content_slug: item.slug,
        content_module: item.moduleId,
      });
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    }
  };

  const canDownloadPdf =
    !isPreview &&
    ["mantra", "aarti", "chalisa", "stotra"].includes(item.moduleId);

  const handleDownloadPdf = async () => {
    if (pdfProgress) return;
    setPdfError(null);
    setPdfProgress("PDF...");
    try {
      const { generateAndDownloadPothiPdf } = await import("@/lib/pdf/pothi-pdf-generator");
      await generateAndDownloadPothiPdf({
        item,
        includeMeaning: showMeaning,
        locale,
        onProgress: (cur, tot) => setPdfProgress(`${cur}/${tot}`),
      });
      if (typeof window !== "undefined") {
        const w = window as unknown as { gtag?: (...args: unknown[]) => void };
        w.gtag?.("event", "pdf_download", {
          content_slug: item.slug,
          content_module: item.moduleId,
          with_meaning: showMeaning,
        });
      }
    } catch {
      setPdfError("PDF तैयार करने में त्रुटि आई — कृपया पुनः प्रयास करें।");
    } finally {
      setPdfProgress(null);
    }
  };

  return (
    <article className="max-w-3xl mx-auto px-2.5 sm:px-4 py-3 sm:py-6">
      {isPreview && (
        <div
          className="mb-5 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between border"
          style={{
            backgroundColor: "var(--accent-kumkum-soft)",
            borderColor: "var(--accent-kumkum)",
            color: "var(--accent-kumkum)",
          }}
        >
          <span className="font-semibold">
            प्रीव्यू मोड (Draft Preview) — यह पृष्ठ अभी लाइव प्रकाशित नहीं है।
          </span>
          <span className="uppercase tracking-wider">{item.status}</span>
        </div>
      )}

      {/* Title Header */}
      <header className="text-center space-y-2.5">
        {item.deity && (
          <p
            className="text-xs tracking-widest uppercase"
            style={{ color: "var(--accent-brass)" }}
          >
            {item.deity}
          </p>
        )}
        <h1
          className="font-pothi text-3xl sm:text-4xl leading-snug"
          style={{ color: "var(--ink-primary)" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base" style={{ color: "var(--ink-secondary)" }}>
            {subtitle}
          </p>
        )}
      </header>

      <OrnamentDivider symbol="ॐ" />

      {/* Optional Hero Devotional Artwork or Original Photograph */}
      {heroUrl && item.heroImage && (
        <figure className="mb-6 rounded-2xl overflow-hidden pothi-card">
          <div
            className="relative flex items-center justify-center"
            style={{ backgroundColor: "var(--bg-parchment)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroUrl}
              alt={getLocalizedText(item.heroImage.alt, "hi")}
              className="w-auto max-w-full max-h-[580px] object-contain block mx-auto"
            />
            <KavachMandalaOverlay slug={item.slug} />
            {(item.heroImage.isRealPhoto || item.heroImage.isAiGenerated) && (
              <span
                className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide pointer-events-none select-none backdrop-blur-sm"
                style={{
                  backgroundColor: "rgba(38, 24, 16, 0.58)",
                  color: "#FAF6EE",
                  border: "1px solid rgba(250, 246, 238, 0.25)",
                }}
              >
                {item.heroImage.isRealPhoto ? t("badgeRealPhoto") : t("badgeArtistic")}
              </span>
            )}
          </div>
          <figcaption
            className="px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
            style={{ color: "var(--ink-muted)" }}
          >
            <span>
              {getLocalizedText(item.heroImage.caption, locale) || title}
              {item.heroImage.credit ? ` • साभार: ${item.heroImage.credit}` : ""}
              {item.heroImage.license ? ` (${item.heroImage.license})` : ""}
            </span>
            {item.heroImage.isRealPhoto ? (
              <span className="px-2 py-0.5 rounded-full border text-[10px]">
                {t("captionRealPhoto")}
              </span>
            ) : item.heroImage.isAiGenerated ? (
              <span className="px-2 py-0.5 rounded-full border text-[10px]">
                {t("captionArtistic")}
              </span>
            ) : null}
          </figcaption>
        </figure>
      )}

      {/* Reading Controls Bar — Guaranteed single slim row on mobile, auto-hides on scroll-down */}
      <div
        className={`sticky top-[56px] sm:top-16 z-30 mb-4 sm:mb-6 rounded-2xl px-2 sm:px-3.5 py-1.5 sm:py-2.5 pothi-card shadow-xs transition-all duration-200 ease-out ${
          focusMode
            ? "-translate-y-[160%] opacity-0 pointer-events-none"
            : scrollHidden && !mobileToolsOpen
              ? "-translate-y-[140%] opacity-0 pointer-events-none lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto"
              : "translate-y-0 opacity-100"
        }`}
      >
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1 sm:gap-2">
          {/* View toggle: Pure Path (Default) vs With Meaning — compact on mobile so row never wraps */}
          <div
            className="inline-flex rounded-full p-0.5 border text-[10.5px] sm:text-xs shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => setShowMeaning(false)}
              className="px-2 sm:px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: !showMeaning ? "var(--accent-kumkum)" : "transparent",
                color: !showMeaning ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              <span className="sm:hidden">{locale === "en" ? "Text" : "पाठ"}</span>
              <span className="hidden sm:inline">{t("readingPure")}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMeaning(true)}
              className="px-2 sm:px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: showMeaning ? "var(--accent-kumkum)" : "transparent",
                color: showMeaning ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              <span className="sm:hidden">{locale === "en" ? "+ Meaning" : "+ भावार्थ"}</span>
              <span className="hidden sm:inline">{t("readingWithMeaning")}</span>
            </button>
          </div>

          {/* Mobile Quick Strip: always-visible PDF + Tools Drawer Toggle + Focus Mode (single row) */}
          <div className="flex sm:hidden items-center gap-1 shrink-0">
            {canDownloadPdf && (
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={Boolean(pdfProgress)}
                className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-[10.5px] font-medium border cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
                style={{
                  borderColor: "var(--accent-brass)",
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--accent-kumkum)",
                }}
                aria-label="A4 पोथी PDF डाउनलोड करें"
              >
                <Download className="w-3 h-3 shrink-0" />
                <span>{pdfProgress ? pdfProgress : "PDF"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileToolsOpen((v) => !v)}
              aria-expanded={mobileToolsOpen}
              aria-label="पठन विकल्प (अक्षर आकार, शेयर, स्क्रॉल)"
              className="p-1.5 rounded-full border cursor-pointer shrink-0"
              style={{
                borderColor: mobileToolsOpen ? "var(--accent-kumkum)" : "var(--border-subtle)",
                backgroundColor: mobileToolsOpen ? "var(--accent-kumkum-soft)" : "transparent",
                color: mobileToolsOpen ? "var(--accent-kumkum)" : "var(--ink-secondary)",
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false);
                setFocusMode(true);
              }}
              aria-label="पूर्ण स्क्रीन पठन (Focus Mode)"
              title="पूर्ण स्क्रीन पठन"
              className="p-1.5 rounded-full border cursor-pointer shrink-0"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Desktop Tools Row (sm+): stays inline on the same row */}
          <div className="hidden sm:flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(20, s - 2))}
                className="px-2.5 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="अक्षर छोटे करें"
              >
                A-
              </button>
              <span className="text-[11px] px-1 flex items-center gap-0.5 shrink-0" style={{ color: "var(--ink-muted)" }}>
                <Type className="w-3 h-3" />
                {fontSize}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(42, s + 2))}
                className="px-2.5 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="अक्षर बड़े करें"
              >
                A+
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoScroll((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{
                  borderColor: autoScroll ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  backgroundColor: autoScroll ? "var(--accent-kumkum-soft)" : "transparent",
                  color: autoScroll ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                }}
                title="स्वतः स्क्रॉल (Auto Scroll)"
              >
                {autoScroll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoScroll ? t("autoScrollPause") : t("autoScrollStart")}</span>
              </button>

              <button
                type="button"
                onClick={toggleSave}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{
                  borderColor: isSaved ? "var(--accent-brass)" : "var(--border-subtle)",
                  color: isSaved ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                }}
                title={isSaved ? t("saveTooltipRemove") : t("saveTooltipAdd")}
                aria-label="बुकमार्क करें"
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer shrink-0"
                style={{
                  borderColor: "#16A34A",
                  backgroundColor: "var(--bg-surface)",
                  color: "#15803D",
                }}
                title="WhatsApp पर साझा करें"
                aria-label="WhatsApp पर साझा करें"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                title="शेयर करें (WhatsApp / Link)"
                aria-label="शेयर करें"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {canDownloadPdf && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={Boolean(pdfProgress)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer disabled:opacity-60 shrink-0"
                  style={{
                    borderColor: "var(--accent-brass)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent-kumkum)",
                  }}
                  title={
                    showMeaning
                      ? "A4 पोथी PDF डाउनलोड करें (भावार्थ सहित)"
                      : "A4 पोथी PDF डाउनलोड करें (शुद्ध पाठ)"
                  }
                  aria-label="A4 पोथी PDF डाउनलोड करें"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{pdfProgress ? `PDF ${pdfProgress}` : "PDF"}</span>
                </button>
              )}

              {CONTENT_YOUTUBE_LINKS[item.slug] && (
                <a
                  href={CONTENT_YOUTUBE_LINKS[item.slug].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
                      w.gtag?.("event", "youtube_content_click", {
                        content_slug: item.slug,
                        video_url: CONTENT_YOUTUBE_LINKS[item.slug].url,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer shrink-0 transition-opacity hover:opacity-90"
                  style={{
                    borderColor: "var(--accent-kumkum)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent-kumkum)",
                  }}
                  title={CONTENT_YOUTUBE_LINKS[item.slug].label}
                  aria-label={CONTENT_YOUTUBE_LINKS[item.slug].label}
                >
                  <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>YouTube</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Expandable Tools Drawer (only appears when user taps Tools icon) */}
        {mobileToolsOpen && (
          <div
            className="flex sm:hidden flex-wrap items-center justify-between gap-1.5 pt-1.5 mt-1.5 border-t"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(20, s - 2))}
                className="px-2 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="अक्षर छोटे करें"
              >
                A-
              </button>
              <span className="text-[11px] px-0.5 flex items-center gap-0.5 shrink-0" style={{ color: "var(--ink-muted)" }}>
                <Type className="w-3 h-3" />
                {fontSize}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(42, s + 2))}
                className="px-2 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                aria-label="अक्षर बड़े करें"
              >
                A+
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoScroll((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border cursor-pointer shrink-0"
                style={{
                  borderColor: autoScroll ? "var(--accent-kumkum)" : "var(--border-subtle)",
                  backgroundColor: autoScroll ? "var(--accent-kumkum-soft)" : "transparent",
                  color: autoScroll ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                }}
                title="स्वतः स्क्रॉल (Auto Scroll)"
              >
                {autoScroll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={toggleSave}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{
                  borderColor: isSaved ? "var(--accent-brass)" : "var(--border-subtle)",
                  color: isSaved ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                }}
                title={isSaved ? t("saveTooltipRemove") : t("saveTooltipAdd")}
                aria-label="बुकमार्क करें"
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{
                  borderColor: "#16A34A",
                  backgroundColor: "var(--bg-surface)",
                  color: "#15803D",
                }}
                title="WhatsApp पर साझा करें"
                aria-label="WhatsApp पर साझा करें"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
                title="शेयर करें (WhatsApp / Link)"
                aria-label="शेयर करें"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {CONTENT_YOUTUBE_LINKS[item.slug] && (
                <a
                  href={CONTENT_YOUTUBE_LINKS[item.slug].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
                      w.gtag?.("event", "youtube_content_click", {
                        content_slug: item.slug,
                        video_url: CONTENT_YOUTUBE_LINKS[item.slug].url,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border cursor-pointer shrink-0"
                  style={{
                    borderColor: "var(--accent-kumkum)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent-kumkum)",
                  }}
                  title={CONTENT_YOUTUBE_LINKS[item.slug].label}
                  aria-label={CONTENT_YOUTUBE_LINKS[item.slug].label}
                >
                  <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Exit Pill when Full-Screen Focus Reading Mode is Active */}
      {focusMode && (
        <button
          type="button"
          onClick={() => setFocusMode(false)}
          className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border shadow-lg cursor-pointer"
          style={{
            backgroundColor: "var(--accent-kumkum)",
            borderColor: "var(--accent-brass)",
            color: "#FAF6EE",
          }}
          aria-label="पूर्ण स्क्रीन पठन बंद करें"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>नियंत्रण दिखाएँ</span>
        </button>
      )}

      {pdfError && (
        <p className="text-center text-xs mb-4" style={{ color: "var(--accent-kumkum)" }}>
          {pdfError}
        </p>
      )}

      {copiedNotice && (
        <p className="text-center text-xs mb-4" style={{ color: "var(--accent-kumkum)" }}>
          लिंक कॉपी हो गया — अब आप इसे WhatsApp पर साझा कर सकते हैं।
        </p>
      )}

      {/* Dynamic Content Blocks */}
      <div className="space-y-3.5 sm:space-y-6">
        {item.blocks.map((block) => (
          <BlockRenderer
            key={block.id}
            block={block}
            fontSize={fontSize}
            showMeaning={showMeaning}
          />
        ))}
      </div>

      {/* Editorial Verification Footer */}
      <footer
        className="mt-10 rounded-2xl p-4 sandal-surface text-xs space-y-2"
        style={{ color: "var(--ink-secondary)" }}
      >
        <div className="flex items-center gap-2 font-medium" style={{ color: "var(--ink-primary)" }}>
          <CheckCircle2 className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
          <span>
            {item.verification.isVerified ? t("verifiedLabel") : t("reviewLabel")}
          </span>
        </div>
        <p style={{ color: "var(--ink-muted)" }}>{t("verifiedFooterNote")}</p>
      </footer>
    </article>
  );
}

function BlockRenderer({
  block,
  fontSize,
  showMeaning,
}: {
  block: ContentBlock;
  fontSize: number;
  showMeaning: boolean;
}) {
  switch (block.type) {
    case "verse_block": {
      const meaning = getLocalizedText(block.meaning, "hi");
      const copyVerseLink = () => {
        if (typeof window === "undefined") return;
        const url = `${window.location.origin}${window.location.pathname}#${block.id}`;
        window.history.replaceState(null, "", `#${block.id}`);
        navigator.clipboard?.writeText(url).catch(() => {});
      };
      return (
        <section
          id={block.id}
          className="rounded-2xl px-3.5 py-4 sm:p-7 pothi-card space-y-3 sm:space-y-4 scroll-mt-24 sm:scroll-mt-28"
        >
          {block.label && (
            <div className="flex items-center justify-center gap-2">
              <span
                className="text-xs px-3 py-0.5 rounded-full border tracking-wide"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--accent-kumkum)",
                }}
              >
                ॥ {block.label} ॥
              </span>
              <button
                type="button"
                onClick={copyVerseLink}
                title="इस पद का सीधा लिंक कॉपी करें"
                aria-label={`${block.label} का सीधा लिंक कॉपी करें`}
                className="p-1 rounded-full opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                style={{ color: "var(--ink-muted)" }}
              >
                <Link2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <p
            className="verse-text text-center"
            style={{
              fontSize: `${fontSize}px`,
              color: "var(--ink-primary)",
            }}
          >
            {block.originalText}
          </p>

          {block.pronunciationHint && (
            <p
              className="text-center text-xs sm:text-sm px-3 py-1.5 rounded-xl mx-auto max-w-xl"
              style={{
                backgroundColor: "var(--bg-surface)",
                color: "var(--ink-secondary)",
              }}
            >
              <strong style={{ color: "var(--accent-brass)" }}>पठन-सहायता: </strong>
              {block.pronunciationHint}
            </p>
          )}

          {showMeaning && meaning && (
            <div
              className="pt-4 border-t text-lg sm:text-xl leading-relaxed text-justify"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              <span
                className="font-semibold text-xs uppercase tracking-wider mr-2"
                style={{ color: "var(--accent-brass)" }}
              >
                भावार्थ:
              </span>
              {meaning}
            </div>
          )}
        </section>
      );
    }

    case "rich_text": {
      const heading = getLocalizedText(block.heading, "hi");
      const body = getLocalizedText(block.body, "hi");
      return (
        <section id={block.id} className="rounded-2xl px-3.5 py-4 sm:p-6 pothi-card space-y-2 scroll-mt-24 sm:scroll-mt-28">
          {heading && (
            <h2
              className="font-pothi text-xl flex items-center gap-2"
              style={{ color: "var(--accent-kumkum)" }}
            >
              <BookOpen className="w-4 h-4" />
              {heading}
            </h2>
          )}
          <p className="text-lg leading-relaxed whitespace-pre-line text-justify" style={{ color: "var(--ink-secondary)" }}>
            {body}
          </p>
        </section>
      );
    }

    case "illustration": {
      const url = resolveMediaUrl(block.media);
      if (!url) return null;
      return (
        <figure className="rounded-2xl overflow-hidden pothi-card">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={getLocalizedText(block.media.alt, "hi")}
              className="w-full max-h-96 object-cover block"
            />
            {(block.media.isRealPhoto || block.media.isAiGenerated) && (
              <span
                className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide pointer-events-none select-none backdrop-blur-sm"
                style={{
                  backgroundColor: "rgba(38, 24, 16, 0.58)",
                  color: "#FAF6EE",
                  border: "1px solid rgba(250, 246, 238, 0.25)",
                }}
              >
                {block.media.isRealPhoto ? "वास्तविक छायाचित्र" : "कलात्मक चित्रण"}
              </span>
            )}
          </div>
          <figcaption
            className="px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
            style={{ color: "var(--ink-muted)" }}
          >
            <span>{getLocalizedText(block.media.caption, "hi")}</span>
            {block.media.isRealPhoto ? (
              <span className="px-2 py-0.5 rounded-full border text-[10px]">
                वास्तविक छायाचित्र · दिव्य प्रभा वाणी
              </span>
            ) : block.media.isAiGenerated ? (
              <span className="px-2 py-0.5 rounded-full border text-[10px]">
                कलात्मक चित्रण · दिव्य प्रभा वाणी
              </span>
            ) : null}
          </figcaption>
        </figure>
      );
    }

    case "callout": {
      return (
        <aside
          className="rounded-2xl p-5 border-l-4 space-y-1.5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--accent-brass)",
          }}
        >
          <h3
            className="font-pothi text-lg flex items-center gap-2"
            style={{ color: "var(--ink-primary)" }}
          >
            <Sparkles className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
            {getLocalizedText(block.title, "hi")}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-justify" style={{ color: "var(--ink-secondary)" }}>
            {getLocalizedText(block.body, "hi")}
          </p>
        </aside>
      );
    }

    case "references": {
      return (
        <section className="rounded-2xl p-5 pothi-card space-y-2">
          <h3 className="font-pothi text-base" style={{ color: "var(--ink-primary)" }}>
            प्रमाणित संदर्भ (Authentic References)
          </h3>
          <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1" style={{ color: "var(--ink-secondary)" }}>
            {block.items.map((ref, idx) => (
              <li key={idx}>
                {isSafeHttpUrl(ref.url) ? (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    {ref.title}
                  </a>
                ) : (
                  ref.title
                )}
                {ref.author ? ` — ${ref.author}` : ""}
              </li>
            ))}
          </ul>
        </section>
      );
    }

    case "audio_block":
    case "video_block":
      // Phase 2+ media blocks — gracefully dormant in Phase 1
      return null;
  }
}
