import QRCode from "qrcode";
import type { ContentItem } from "@/lib/schemas/spiritual";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { SITE_URL } from "@/lib/seo/site-config";
import type { PosterSectionKind } from "@/lib/admin/social-poster-resolver";
import {
  drawBrandMedallion,
  drawRoundedRect,
  drawSectionSymbol,
  FONT_SANS,
  FONT_SERIF,
  loadImageSafe,
  THEME_PALETTES,
  type PosterThemeId,
} from "@/lib/admin/social-poster-canvas";

export type MultiPageFormat = "ig-reel" | "ig-portrait" | "a4-pothi" | "fb-square";

export interface MultiPageFormatMeta {
  id: MultiPageFormat;
  label: string;
  dimensionsLabel: string;
  description: string;
  width: number;
  height: number;
}

export const MULTIPAGE_FORMATS: MultiPageFormatMeta[] = [
  {
    id: "ig-reel",
    label: "Instagram / FB रील वीडियो (9:16)",
    dimensionsLabel: "1080×1920",
    description: "6–8 पृष्ठों के पोथी वीडियो रील व मोबाइल पाठ के लिए सर्वोत्तम",
    width: 1080,
    height: 1920,
  },
  {
    id: "ig-portrait",
    label: "Instagram / FB कैरोसेल (4:5)",
    dimensionsLabel: "1080×1350",
    description: "Instagram स्वाइप कैरोसेल और Facebook पोर्ट्रेट एल्बम के लिए सर्वोत्तम",
    width: 1080,
    height: 1350,
  },
  {
    id: "a4-pothi",
    label: "A4 पोथी पृष्ठ (प्रिंट / PDF)",
    dimensionsLabel: "1240×1754",
    description: "२–३ पृष्ठों में संपूर्ण चालीसा/स्तोत्र, WhatsApp व PDF प्रिंट के लिए आदर्श",
    width: 1240,
    height: 1754,
  },
  {
    id: "fb-square",
    label: "वर्गाकार कैरोसेल (1:1)",
    dimensionsLabel: "1080×1080",
    description: "Facebook व Instagram स्क्वायर मल्टी-फ़ोटो पोस्ट के लिए",
    width: 1080,
    height: 1080,
  },
];

export interface MultiPageContentSource {
  id: string;
  slug: string;
  canonicalUrl: string;
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  subtitle: string;
  deityPhotoUrl?: string;
  stanzas: Array<{
    heading?: string;
    verse: string;
    meaning?: string;
    isChaupai?: boolean;
  }>;
}

export interface MultiPageRenderConfig {
  canonicalUrl: string;
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  subtitle: string;
  pageNumber: number;
  totalPages: number;
  pageText: string;
  themeId: PosterThemeId;
  format: MultiPageFormat;
  showDeityPhoto: boolean;
  deityPhotoUrl?: string;
  showQrOnLastPage: boolean;
  columns: 1 | 2;
  isCoverPage?: boolean;
}

export function toHindiDigits(input: number | string): string {
  const digits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  return String(input).replace(/\d/g, (d) => digits[Number(d)] || d);
}

function matchDeityPhotoForItem(item: ContentItem): string | undefined {
  if (item.heroImage?.externalUrl) return item.heroImage.externalUrl;
  if (item.heroImage?.publicPath) return item.heroImage.publicPath;
  const haystack = `${item.slug} ${item.deity || ""} ${item.categoryIds.join(" ")}`.toLowerCase();
  if (haystack.includes("shiv") || haystack.includes("mahamrityunjaya") || haystack.includes("kalabhairav") || haystack.includes("nirvan")) {
    return "/images/deities/bhagwan-shiv.jpg?v=2";
  }
  if (haystack.includes("hanuman") || haystack.includes("sundarkand") || haystack.includes("bajrang") || haystack.includes("maruti")) {
    return "/images/deities/shri-hanuman.jpg?v=2";
  }
  if (haystack.includes("ganesh") || haystack.includes("ganpati") || haystack.includes("sukhkarta") || haystack.includes("shendur")) {
    return "/images/deities/shri-ganesh.jpg?v=2";
  }
  if (haystack.includes("durga") || haystack.includes("ambe") || haystack.includes("santoshi") || haystack.includes("saptashati")) {
    return "/images/deities/maa-durga.jpg?v=2";
  }
  if (haystack.includes("lakshmi") || haystack.includes("kanakadhara") || haystack.includes("kuber")) {
    return "/images/deities/maa-lakshmi.jpg?v=2";
  }
  if (haystack.includes("surya") || haystack.includes("aditya") || haystack.includes("gayatri")) {
    return "/images/deities/bhagwan-surya.jpg?v=2";
  }
  if (haystack.includes("gauri") || haystack.includes("गौरी")) {
    return "/images/deities/jyeshtha-gauri-original.jpg?v=2";
  }
  return undefined;
}

function detectSectionKind(item: ContentItem): { kind: PosterSectionKind; label: string } {
  if (item.moduleId === "manohar-prasang") return { kind: "manohar", label: "मनोहर संग्रह" };
  if (item.moduleId === "aarti") return { kind: "sandhya", label: "संध्या दीप" };
  if (item.ritualSlot?.includes("sandhya") && !item.ritualSlot?.includes("arunodaya")) {
    return { kind: "sandhya", label: "संध्या दीप" };
  }
  return { kind: "arunodaya", label: "अरुणोदय पाठ" };
}

/**
 * Extracts a complete ContentItem (e.g. श्री शिव चालीसा, श्री हनुमान चालीसा, आरती, स्तोत्र)
 * into structured stanzas ready for multi-page Pothi / Carousel layout.
 */
export function extractFullContentForMultiPage(item: ContentItem): MultiPageContentSource {
  const { kind, label } = detectSectionKind(item);
  const title = getLocalizedText(item.title, "hi");
  const subtitle = getLocalizedText(item.subtitle, "hi") || item.deity || label;
  const canonicalUrl = `${SITE_URL}/${item.moduleId}/${item.slug}`;

  const stanzas: MultiPageContentSource["stanzas"] = [];
  let seenChaupaiHeader = false;

  for (const block of item.blocks) {
    if (block.type === "verse_block") {
      const rawLabel = (block.label || "").trim();
      let heading: string | undefined;

      // For Chalisas with repeated "चौपाई १–२", "चौपाई ३–४" labels, emit a clean "॥ चौपाई ॥" header once
      // so the multi-page Pothi reads like a traditional printed devotional booklet.
      const isChaupai = /^चौपाई/i.test(rawLabel);
      if (isChaupai) {
        if (!seenChaupaiHeader) {
          heading = "॥ चौपाई ॥";
          seenChaupaiHeader = true;
        }
      } else if (rawLabel) {
        heading = rawLabel.startsWith("॥") ? rawLabel : `॥ ${rawLabel} ॥`;
      }

      stanzas.push({
        heading,
        verse: block.originalText.replace(/\r\n/g, "\n").trim(),
        meaning: getLocalizedText(block.meaning, "hi")?.trim() || undefined,
        isChaupai,
      });
    } else if (block.type === "rich_text") {
      const rawHeading = getLocalizedText(block.heading, "hi")?.trim();
      const body = getLocalizedText(block.body, "hi")?.replace(/\r\n/g, "\n").trim();
      if (body) {
        stanzas.push({
          heading: rawHeading ? (rawHeading.startsWith("॥") ? rawHeading : `॥ ${rawHeading} ॥`) : undefined,
          verse: body,
        });
      }
    }
  }

  return {
    id: item.id,
    slug: item.slug,
    canonicalUrl,
    sectionKind: kind,
    sectionLabel: label,
    title,
    subtitle,
    deityPhotoUrl: matchDeityPhotoForItem(item),
    stanzas,
  };
}

/**
 * Converts structured stanzas into an array of stanza text blocks.
 * When `numberChaupais` is true, appends traditional Pothi numbering (॥ १ ॥ .. ॥ ४० ॥)
 * to every Chaupai line.
 */
export function buildStanzaBlocks(
  stanzas: MultiPageContentSource["stanzas"],
  includeMeaning: boolean,
  numberChaupais = true
): string[] {
  const blocks: string[] = [];
  let chaupaiNum = 1;

  for (const s of stanzas) {
    const parts: string[] = [];
    if (s.heading) parts.push(s.heading);
    if (s.verse) {
      if (numberChaupais && s.isChaupai) {
        const numberedLines = s.verse.split("\n").map((rawLine) => {
          const line = rawLine.trim();
          if (!line) return "";
          // Avoid double-numbering if already numbered
          if (/॥\s*[०-९0-9]+\s*॥$/.test(line)) {
            chaupaiNum++;
            return line;
          }
          const numHi = toHindiDigits(chaupaiNum++);
          if (line.endsWith("॥")) {
            return `${line} ${numHi} ॥`;
          }
          return `${line} ॥ ${numHi} ॥`;
        });
        parts.push(numberedLines.join("\n"));
      } else {
        parts.push(s.verse);
      }
    }
    if (includeMeaning && s.meaning) {
      parts.push(`❖ ${s.meaning}`);
    }
    if (parts.length > 0) {
      blocks.push(parts.join("\n"));
    }
  }
  return blocks;
}

function estimateBlockWeight(block: string): number {
  const lines = block.split("\n").filter((l) => l.trim().length > 0);
  let weight = 0;
  for (const line of lines) {
    if (line.startsWith("॥") && line.endsWith("॥")) {
      weight += 1.25;
    } else if (line.startsWith("❖")) {
      weight += Math.max(1, Math.ceil(line.length / 54)) * 0.9;
    } else {
      weight += Math.max(1, Math.ceil(line.length / 46));
    }
  }
  return weight + 0.45; // stanza spacing
}

/**
 * Evenly distributes atomic stanza blocks (each Pad + its own Bhavarth kept strictly together!)
 * across pages. Never splits a Pad from its Bhavarth.
 */
export function paginateBlocksIntoPages(
  blocks: string[],
  targetPages: number | "auto",
  format: MultiPageFormat
): string[] {
  const cleanBlocks = blocks.map((b) => b.trim()).filter(Boolean);
  if (cleanBlocks.length === 0) return [""];

  const weights = cleanBlocks.map(estimateBlockWeight);
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let pageCount: number;
  if (targetPages === "auto") {
    const avgBlockWeight = totalWeight / cleanBlocks.length;
    // For Aartis / Stotras with 2–6 full Pads (each >= 4.5 weight), 1 Pad (+ its Bhavarth) per page is cleanest
    if (cleanBlocks.length <= 6 && avgBlockWeight >= 4.5) {
      pageCount = cleanBlocks.length;
    } else {
      const idealPerPage =
        format === "a4-pothi" ? 18 : format === "fb-square" ? 9 : format === "ig-reel" ? 8 : 10;
      pageCount = Math.max(2, Math.min(10, Math.round(totalWeight / idealPerPage)));
    }
  } else {
    pageCount = Math.max(1, Math.min(12, targetPages));
  }

  // Strictly keep every (Pad + Bhavarth) block atomic — NEVER split a Pad from its own Bhavarth!
  // If requested pages exceed available atomic blocks, cleanly cap to cleanBlocks.length.
  const workingBlocks = cleanBlocks;
  pageCount = Math.max(1, Math.min(pageCount, workingBlocks.length));

  if (pageCount === 1) {
    return [workingBlocks.join("\n\n")];
  }

  // Exact 1-to-1 match: 1 Pad (+ its Bhavarth) on each page
  if (pageCount === workingBlocks.length) {
    return workingBlocks;
  }

  const wWeights = workingBlocks.map(estimateBlockWeight);
  const wTotal = wWeights.reduce((a, b) => a + b, 0);

  // Page 1 has a slightly smaller body area because of the main title header
  const pageCapacities = Array.from({ length: pageCount }, (_, idx) => (idx === 0 ? 0.88 : 1.0));
  const capSum = pageCapacities.reduce((a, b) => a + b, 0);
  const pageTargets = pageCapacities.map((c) => (wTotal * c) / capSum);

  const pages: string[] = [];
  let cursor = 0;

  for (let p = 0; p < pageCount; p++) {
    const remainingPages = pageCount - p;
    if (remainingPages === 1) {
      pages.push(workingBlocks.slice(cursor).join("\n\n"));
      break;
    }

    const target = pageTargets[p];
    const bucket: string[] = [];
    let acc = 0;

    while (cursor < workingBlocks.length) {
      const remainingBlocksAfterThis = workingBlocks.length - (cursor + 1);
      if (remainingBlocksAfterThis < remainingPages - 1) {
        break;
      }
      const nextW = wWeights[cursor];
      if (bucket.length > 0 && acc + nextW * 0.55 > target) {
        break;
      }
      bucket.push(workingBlocks[cursor]);
      acc += nextW;
      cursor++;
    }

    if (bucket.length === 0 && cursor < workingBlocks.length) {
      bucket.push(workingBlocks[cursor]);
      cursor++;
    }

    pages.push(bucket.join("\n\n"));
  }

  return pages;
}

/**
 * Splits arbitrary user-pasted raw devotional text into balanced pages.
 */
export function paginateRawTextIntoPages(
  rawText: string,
  targetPages: number | "auto",
  format: MultiPageFormat
): string[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [""];

  // Prefer double-newline stanzas; if none, group every 2 lines (couplets)
  const doubleSplit = normalized
    .split(/\n\s*\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (doubleSplit.length >= 2) {
    return paginateBlocksIntoPages(doubleSplit, targetPages, format);
  }

  const lines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);
  const couplets: string[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    couplets.push(lines.slice(i, i + 2).join("\n"));
  }
  return paginateBlocksIntoPages(couplets, targetPages, format);
}

export function buildMultiPageCaptions(
  title: string,
  sectionLabel: string,
  totalPages: number,
  canonicalUrl: string,
  mode: "video" | "carousel" = "video"
): { captionHi: string; captionMr: string } {
  const pagesHi = toHindiDigits(totalPages);
  const actionHi =
    mode === "video"
      ? `▶️ पूरा वीडियो देखकर संपूर्ण शुद्ध पाठ पढ़ें, सुनें और परिवार के साथ साझा करें।`
      : `👉 स्वाइप कर सभी ${pagesHi} पृष्ठों में संपूर्ण शुद्ध पाठ पढ़ें और सहेजें।`;
  const actionMr =
    mode === "video"
      ? `▶️ संपूर्ण व्हिडिओ पाहून शुद्ध पाठ वाचा, ऐका आणि परिवारासोबत नक्की शेअर करा.`
      : `👉 स्वाइप करून सर्व ${pagesHi} पृष्ठांतील शुद्ध पाठ वाचा व जतन करा.`;

  const captionHi = [
    `🙏 संपूर्ण ${title} — ${sectionLabel}`,
    actionHi,
    `📖 संपूर्ण पाठ, सरल भावार्थ व दैनिक आध्यात्मिक संगति के लिए (निःशुल्क एवं विज्ञापन-मुक्त):\n🔗 ${canonicalUrl}`,
    `#DivyaPrabhaVani #दिव्यप्रभावाणी #${title.replace(/[^\u0900-\u097Fa-zA-Z0-9]+/g, "")} #SanatanDharma #Bhakti #DailyPrayer`,
  ].join("\n\n");

  const captionMr = [
    `🙏 संपूर्ण ${title} — ${sectionLabel}`,
    actionMr,
    `📖 संपूर्ण पाठ, भावार्थ आणि दैनंदिन आध्यात्मिक वाचनासाठी (पूर्णपणे विनामूल्य व जाहिरात-मुक्त):\n🔗 ${canonicalUrl}`,
    `#DivyaPrabhaVani #दिव्यप्रभावाणी #Bhakti #MarathiBhakti #SanatanDharma`,
  ].join("\n\n");

  return { captionHi, captionMr };
}

interface ParsedRenderLine {
  kind: "heading" | "verse" | "meaning" | "spacer";
  text: string;
}

function parsePageLines(rawText: string): ParsedRenderLine[] {
  const raw = (rawText || "").replace(/\r\n/g, "\n").split("\n");
  const out: ParsedRenderLine[] = [];

  for (const line of raw) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (out.length > 0 && out[out.length - 1].kind !== "spacer") {
        out.push({ kind: "spacer", text: "" });
      }
      continue;
    }
    if (
      (trimmed.startsWith("॥") && trimmed.endsWith("॥") && trimmed.length <= 42) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      const clean = trimmed.startsWith("[") ? `॥ ${trimmed.slice(1, -1).trim()} ॥` : trimmed;
      out.push({ kind: "heading", text: clean });
    } else if (trimmed.startsWith("❖") || trimmed.startsWith("अर्थ:") || trimmed.startsWith("भावार्थ:")) {
      out.push({ kind: "meaning", text: trimmed });
    } else {
      out.push({ kind: "verse", text: trimmed });
    }
  }

  while (out.length > 0 && out[out.length - 1].kind === "spacer") {
    out.pop();
  }
  return out;
}

function glueOrphanPunctuation(text: string): string {
  // Prevent trailing "॥ १ ॥", "॥ ध्रु० ॥", "।", "॥" from ever wrapping alone onto a new line
  return text
    .replace(/\s+॥\s*([०-९0-9]+|ध्रु०?|ध्रु\.)\s*॥/g, "\u00A0॥\u00A0$1\u00A0॥")
    .replace(/\s+(॥|।)/g, "\u00A0$1");
}

function wrapSingleLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const glued = glueOrphanPunctuation(text);
  if (ctx.measureText(glued).width <= maxWidth) return [glued];
  const words = glued.split(/ +/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface LayoutRow {
  kind: "heading" | "verse" | "meaning" | "spacer";
  text: string;
  height: number;
  fontSize: number;
}

function measureColumnLayout(
  ctx: CanvasRenderingContext2D,
  parsed: ParsedRenderLine[],
  colWidth: number,
  baseVerseFont: number,
  spacingBoost = 1.0
): { rows: LayoutRow[]; totalHeight: number } {
  const rows: LayoutRow[] = [];
  const headingFont = Math.round(baseVerseFont * 0.84);
  const meaningFont = Math.max(16, Math.round(baseVerseFont * 0.68));
  let prevKind: ParsedRenderLine["kind"] | null = null;

  for (const item of parsed) {
    if (item.kind === "spacer") {
      rows.push({
        kind: "spacer",
        text: "",
        height: Math.round(baseVerseFont * 0.6 * spacingBoost),
        fontSize: baseVerseFont,
      });
      prevKind = "spacer";
      continue;
    }
    if (item.kind === "heading") {
      ctx.font = `700 ${headingFont}px ${FONT_SANS}`;
      const wrapped = wrapSingleLine(ctx, item.text, colWidth);
      for (const w of wrapped) {
        rows.push({
          kind: "heading",
          text: w,
          height: Math.round(headingFont * 1.68 * spacingBoost),
          fontSize: headingFont,
        });
      }
      prevKind = "heading";
      continue;
    }
    if (item.kind === "meaning") {
      // Add clean separation before meaning block
      if (prevKind === "verse") {
        rows.push({
          kind: "spacer",
          text: "",
          height: Math.round(baseVerseFont * 0.45 * spacingBoost),
          fontSize: baseVerseFont,
        });
      }
      ctx.font = `500 ${meaningFont}px ${FONT_SANS}`;
      const wrapped = wrapSingleLine(ctx, item.text, colWidth);
      for (const w of wrapped) {
        rows.push({
          kind: "meaning",
          text: w,
          height: Math.round(meaningFont * 1.5 * spacingBoost),
          fontSize: meaningFont,
        });
      }
      prevKind = "meaning";
      continue;
    }
    // verse
    ctx.font = `700 ${baseVerseFont}px ${FONT_SERIF}`;
    const wrapped = wrapSingleLine(ctx, item.text, colWidth);
    for (const w of wrapped) {
      rows.push({
        kind: "verse",
        text: w,
        height: Math.round(baseVerseFont * 1.56 * spacingBoost),
        fontSize: baseVerseFont,
      });
    }
    prevKind = "verse";
  }

  const totalHeight = rows.reduce((sum, r) => sum + r.height, 0);
  return { rows, totalHeight };
}

async function buildQrCanvas(url: string, size: number, qrInk: string): Promise<HTMLCanvasElement | null> {
  try {
    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, url, {
      width: size,
      margin: 1,
      color: { dark: qrInk, light: "#FFFFFF" },
    });
    return qrCanvas;
  } catch {
    return null;
  }
}

/**
 * Renders a single page of a Multi-Page Pothi / Social Carousel onto an HTMLCanvasElement
 * using the official DivyaPrabhaVani website theme palette & typography.
 */
export async function renderMultiPageToCanvas(
  canvas: HTMLCanvasElement,
  config: MultiPageRenderConfig
): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  const fmtMeta = MULTIPAGE_FORMATS.find((f) => f.id === config.format) || MULTIPAGE_FORMATS[0];
  const W = fmtMeta.width;
  const H = fmtMeta.height;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const theme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES["pothi-cream"];
  const isFirstPage = config.pageNumber === 1;
  const isLastPage = config.pageNumber === config.totalPages;
  const isA4 = config.format === "a4-pothi";
  const isReel = config.format === "ig-reel";
  const scale = W / 1080;

  // 1. Pothi Radial Parchment / Theme Background
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, H * 0.72);
  bgGrad.addColorStop(0, theme.bgCenter);
  bgGrad.addColorStop(0.65, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgEdge);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Ornate Antique Brass / Gold Double Border
  const pad = Math.round(32 * scale);
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 3 * scale;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 22 * scale);
  ctx.stroke();

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1.5 * scale;
  drawRoundedRect(ctx, pad + 8 * scale, pad + 8 * scale, W - (pad + 8 * scale) * 2, H - (pad + 8 * scale) * 2, 16 * scale);
  ctx.stroke();

  const innerX = pad + Math.round(18 * scale);
  const innerW = W - innerX * 2;

  // Preload optional deity artwork once so it can be used on the Cover Page, Page 1 header,
  // AND automatically inside any page that has ample extra space after prioritizing text.
  let deityImg: HTMLImageElement | null = null;
  if (config.showDeityPhoto && config.deityPhotoUrl) {
    const loaded = await loadImageSafe(config.deityPhotoUrl);
    deityImg = loaded.img;
  }

  // --- DEDICATED GRAND POTHI COVER PAGE (मुखपृष्ठ) ---
  // Designed strictly inside the center 1:1 / 4:5 safe zone so WhatsApp thumbnails,
  // Instagram Profile Grid (3:4), and Instagram Home Feed (4:5) look like a museum-grade book cover!
  if (config.isCoverPage) {
    const safeTopY = isReel ? Math.round(H * 0.19) : pad + Math.round(44 * scale);
    const safeBottomY = isReel ? Math.round(H * 0.81) : H - pad - Math.round(44 * scale);
    const safeH = safeBottomY - safeTopY;

    // Inner Cover Pothi Card (centered inside IG 4:5 & WhatsApp 1:1 safe area)
    const cX = innerX + Math.round(14 * scale);
    const cW = innerW - Math.round(28 * scale);
    drawRoundedRect(ctx, cX, safeTopY, cW, safeH, 26 * scale);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.strokeStyle = theme.outerBorder;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();

    drawRoundedRect(ctx, cX + 10 * scale, safeTopY + 10 * scale, cW - 20 * scale, safeH - 20 * scale, 18 * scale);
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();

    // Top Brand Header inside Safe Cover Card
    let curY = safeTopY + Math.round(44 * scale);
    const medR = Math.round(28 * scale);
    drawBrandMedallion(ctx, W / 2 - Math.round(142 * scale), curY + medR * 0.4, medR);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme.headerTitle;
    ctx.font = `700 ${Math.round(34 * scale)}px ${FONT_SERIF}`;
    ctx.fillText("दिव्य प्रभा वाणी", W / 2 - Math.round(102 * scale), curY + Math.round(14 * scale));
    ctx.fillStyle = theme.headerSubtitle;
    ctx.font = `600 ${Math.round(16 * scale)}px ${FONT_SANS}`;
    ctx.fillText("DivyaPrabhaVani • निर्मल व विज्ञापन-मुक्त", W / 2 - Math.round(102 * scale), curY + Math.round(36 * scale));

    curY += Math.round(64 * scale);

    // Large Framed Deity Artwork (if available)
    if (deityImg) {
      const photoH = Math.round(Math.min(safeH * 0.42, 430 * scale));
      const photoW = Math.min(cW - Math.round(80 * scale), Math.round(photoH * 1.45));
      const photoX = Math.round((W - photoW) / 2);

      ctx.save();
      drawRoundedRect(ctx, photoX, curY, photoW, photoH, 22 * scale);
      ctx.clip();
      const imgScale = Math.max(photoW / deityImg.width, photoH / deityImg.height);
      const dw = deityImg.width * imgScale;
      const dh = deityImg.height * imgScale;
      ctx.drawImage(deityImg, photoX + (photoW - dw) / 2, curY + (photoH - dh) * 0.25, dw, dh);
      ctx.restore();

      drawRoundedRect(ctx, photoX, curY, photoW, photoH, 22 * scale);
      ctx.strokeStyle = theme.outerBorder;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      drawRoundedRect(ctx, photoX + 6 * scale, curY + 6 * scale, photoW - 12 * scale, photoH - 12 * scale, 16 * scale);
      ctx.strokeStyle = theme.innerBorder;
      ctx.lineWidth = 1.3 * scale;
      ctx.stroke();

      curY += photoH + Math.round(34 * scale);
    } else {
      curY += Math.round(36 * scale);
    }

    // Section Pill
    const secPill = `✦  ${config.sectionLabel}  •  संपूर्ण शुद्ध पाठ  ✦`;
    ctx.font = `700 ${Math.round(21 * scale)}px ${FONT_SANS}`;
    const spW = Math.min(cW - 60 * scale, ctx.measureText(secPill).width + 38 * scale);
    const spH = Math.round(42 * scale);
    drawRoundedRect(ctx, (W - spW) / 2, curY, spW, spH, spH / 2);
    ctx.fillStyle = theme.dayBadgeBg;
    ctx.fill();
    ctx.strokeStyle = theme.dayBadgeBorder;
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();
    ctx.fillStyle = theme.dayBadgeText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(secPill, W / 2, curY + spH / 2 + 1, spW - 20 * scale);
    curY += spH + Math.round(36 * scale);

    // Grand Centered Pothi Title (Auto-wrapped up to 2 lines)
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = theme.mainTitle;
    let titleFont = Math.round(54 * scale);
    ctx.font = `700 ${titleFont}px ${FONT_SERIF}`;
    let tLines = wrapSingleLine(ctx, config.title, cW - Math.round(80 * scale));
    if (tLines.length > 2) {
      titleFont = Math.round(44 * scale);
      ctx.font = `700 ${titleFont}px ${FONT_SERIF}`;
      tLines = wrapSingleLine(ctx, config.title, cW - Math.round(80 * scale)).slice(0, 2);
    }
    for (const tl of tLines) {
      ctx.fillText(tl, W / 2, curY);
      curY += Math.round(titleFont * 1.26);
    }

    // Subtitle
    if (config.subtitle.trim()) {
      curY += Math.round(8 * scale);
      ctx.fillStyle = theme.mainSubtitle;
      ctx.font = `500 ${Math.round(24 * scale)}px ${FONT_SANS}`;
      const sLines = wrapSingleLine(ctx, config.subtitle, cW - Math.round(90 * scale)).slice(0, 2);
      for (const sl of sLines) {
        ctx.fillText(sl, W / 2, curY);
        curY += Math.round(34 * scale);
      }
    }

    // Bottom Website CTA Pill inside Safe Cover Card
    const ctaPillH = Math.round(62 * scale);
    const ctaPillW = cW - Math.round(64 * scale);
    const ctaPillX = Math.round((W - ctaPillW) / 2);
    const ctaPillY = safeBottomY - ctaPillH - Math.round(28 * scale);

    drawRoundedRect(ctx, ctaPillX, ctaPillY, ctaPillW, ctaPillH, 14 * scale);
    ctx.fillStyle = theme.ctaBg;
    ctx.fill();
    ctx.strokeStyle = theme.ctaBorder;
    ctx.lineWidth = 1.6 * scale;
    ctx.stroke();

    ctx.fillStyle = theme.ctaUrlText;
    ctx.font = `700 ${Math.round(24 * scale)}px ${FONT_SANS}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("🌐  divyaprabhavani.com", ctaPillX + 24 * scale, ctaPillY + ctaPillH / 2);

    ctx.fillStyle = theme.ctaTagText;
    ctx.font = `600 ${Math.round(19 * scale)}px ${FONT_SANS}`;
    ctx.textAlign = "right";
    ctx.fillText(`संपूर्ण ${toHindiDigits(config.totalPages)} पृष्ठ  →`, ctaPillX + ctaPillW - 24 * scale, ctaPillY + ctaPillH / 2);

    return;
  }

  // 3. Bottom CTA Bar (Respect Instagram 4:5 Feed Safe Zone on 9:16 Reels!)
  const reelSafeBottomPad = isReel ? Math.round(220 * scale) : 0;
  const reelSafeTopPad = isReel ? Math.round(165 * scale) : 0;
  const ctaH = Math.round(72 * scale);
  const ctaY = H - pad - Math.round(12 * scale) - ctaH - reelSafeBottomPad;

  ctx.save();
  drawRoundedRect(ctx, innerX, ctaY, innerW, ctaH, 12 * scale);
  ctx.fillStyle = theme.ctaBg;
  ctx.fill();
  ctx.strokeStyle = theme.ctaBorder;
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  ctx.fillStyle = theme.ctaUrlText;
  ctx.font = `700 ${Math.round(24 * scale)}px ${FONT_SANS}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("🌐  divyaprabhavani.com", innerX + 22 * scale, ctaY + ctaH / 2);

  const rightFooter = isLastPage
    ? "॥ इति संपूर्णम् ॥  •  निःशुल्क व विज्ञापन-मुक्त"
    : `आगे पढ़ें  →  पृष्ठ ${toHindiDigits(config.pageNumber + 1)} / ${toHindiDigits(config.totalPages)}`;
  ctx.fillStyle = theme.ctaTagText;
  ctx.font = `600 ${Math.round(19 * scale)}px ${FONT_SANS}`;
  ctx.textAlign = "right";
  ctx.fillText(rightFooter, innerX + innerW - 22 * scale, ctaY + ctaH / 2);
  ctx.restore();

  // 4. Header Zone (Full Brand + Title on Page 1; Compact Running Header on Pages 2..N)
  const topY = pad + Math.round(22 * scale) + reelSafeTopPad;
  let cardTopY = topY;

  const pageBadgeText = `पृष्ठ ${toHindiDigits(config.pageNumber)} / ${toHindiDigits(config.totalPages)}`;

  if (isFirstPage) {
    const medR = Math.round(30 * scale);
    drawBrandMedallion(ctx, innerX + medR + 6 * scale, topY + medR, medR);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme.headerTitle;
    ctx.font = `700 ${Math.round(32 * scale)}px ${FONT_SERIF}`;
    ctx.fillText("दिव्य प्रभा वाणी", innerX + medR * 2 + 18 * scale, topY + Math.round(28 * scale));

    ctx.fillStyle = theme.headerSubtitle;
    ctx.font = `600 ${Math.round(17 * scale)}px ${FONT_SANS}`;
    ctx.fillText("DivyaPrabhaVani • निर्मल व विज्ञापन-मुक्त मंच", innerX + medR * 2 + 18 * scale, topY + Math.round(52 * scale));

    // Page Badge Pill on top right
    ctx.font = `700 ${Math.round(19 * scale)}px ${FONT_SANS}`;
    const pW = ctx.measureText(pageBadgeText).width + 30 * scale;
    const pH = Math.round(38 * scale);
    const pX = innerX + innerW - pW - 4 * scale;
    const pY = topY + (medR - pH / 2);
    drawRoundedRect(ctx, pX, pY, pW, pH, pH / 2);
    ctx.fillStyle = theme.dayBadgeBg;
    ctx.fill();
    ctx.strokeStyle = theme.dayBadgeBorder;
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();
    ctx.fillStyle = theme.dayBadgeText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pageBadgeText, pX + pW / 2, pY + pH / 2 + 1);

    const dividerY = topY + medR * 2 + Math.round(14 * scale);
    ctx.beginPath();
    ctx.moveTo(innerX + 8 * scale, dividerY);
    ctx.lineTo(innerX + innerW - 8 * scale, dividerY);
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    const titleAreaTop = dividerY + Math.round(18 * scale);

    if (deityImg) {
      const imgR = Math.round(44 * scale);
      const imgCx = innerX + imgR + 14 * scale;
      const imgCy = titleAreaTop + imgR;
      ctx.save();
      ctx.beginPath();
      ctx.arc(imgCx, imgCy, imgR, 0, Math.PI * 2);
      ctx.clip();
      const s = Math.max((imgR * 2) / deityImg.width, (imgR * 2) / deityImg.height);
      const dw = deityImg.width * s;
      const dh = deityImg.height * s;
      ctx.drawImage(deityImg, imgCx - dw / 2, imgCy - dh / 2, dw, dh);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(imgCx, imgCy, imgR, 0, Math.PI * 2);
      ctx.strokeStyle = theme.outerBorder;
      ctx.lineWidth = 2.5 * scale;
      ctx.stroke();

      const textStartX = imgCx + imgR + 20 * scale;
      const availTitleW = innerX + innerW - textStartX - 12 * scale;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = theme.sectionText;
      ctx.font = `700 ${Math.round(19 * scale)}px ${FONT_SANS}`;
      ctx.fillText(`✦  ${config.sectionLabel}`, textStartX, titleAreaTop + Math.round(22 * scale));

      ctx.fillStyle = theme.mainTitle;
      ctx.font = `700 ${Math.round(42 * scale)}px ${FONT_SERIF}`;
      ctx.fillText(config.title, textStartX, titleAreaTop + Math.round(64 * scale), availTitleW);

      if (config.subtitle.trim()) {
        ctx.fillStyle = theme.mainSubtitle;
        ctx.font = `500 ${Math.round(19 * scale)}px ${FONT_SANS}`;
        ctx.fillText(config.subtitle, textStartX, titleAreaTop + Math.round(90 * scale), availTitleW);
      }
      cardTopY = titleAreaTop + imgR * 2 + Math.round(16 * scale);
    } else {
      // Centered Pothi Title Header
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      drawSectionSymbol(ctx, config.sectionKind, W / 2 - 90 * scale, titleAreaTop + 12 * scale, 11 * scale, theme.sectionIcon);
      ctx.fillStyle = theme.sectionText;
      ctx.font = `700 ${Math.round(20 * scale)}px ${FONT_SANS}`;
      ctx.fillText(config.sectionLabel, W / 2 + 10 * scale, titleAreaTop + Math.round(19 * scale));

      ctx.fillStyle = theme.mainTitle;
      ctx.font = `700 ${Math.round(46 * scale)}px ${FONT_SERIF}`;
      ctx.fillText(config.title, W / 2, titleAreaTop + Math.round(68 * scale), innerW - 32 * scale);

      if (config.subtitle.trim()) {
        ctx.fillStyle = theme.mainSubtitle;
        ctx.font = `500 ${Math.round(20 * scale)}px ${FONT_SANS}`;
        ctx.fillText(config.subtitle, W / 2, titleAreaTop + Math.round(96 * scale), innerW - 48 * scale);
        cardTopY = titleAreaTop + Math.round(112 * scale);
      } else {
        cardTopY = titleAreaTop + Math.round(86 * scale);
      }
    }
  } else {
    // Compact Running Header for Pages 2..N
    const medR = Math.round(21 * scale);
    drawBrandMedallion(ctx, innerX + medR + 4 * scale, topY + medR, medR);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.mainTitle;
    ctx.font = `700 ${Math.round(26 * scale)}px ${FONT_SERIF}`;
    ctx.fillText(config.title, innerX + medR * 2 + 14 * scale, topY + medR - Math.round(7 * scale));

    ctx.fillStyle = theme.headerSubtitle;
    ctx.font = `600 ${Math.round(15 * scale)}px ${FONT_SANS}`;
    ctx.fillText(`दिव्य प्रभा वाणी  •  ${config.sectionLabel}`, innerX + medR * 2 + 14 * scale, topY + medR + Math.round(15 * scale));

    // Page Badge on right
    ctx.font = `700 ${Math.round(19 * scale)}px ${FONT_SANS}`;
    const pW = ctx.measureText(pageBadgeText).width + 28 * scale;
    const pH = Math.round(36 * scale);
    const pX = innerX + innerW - pW - 4 * scale;
    const pY = topY + (medR - pH / 2);
    drawRoundedRect(ctx, pX, pY, pW, pH, pH / 2);
    ctx.fillStyle = theme.dayBadgeBg;
    ctx.fill();
    ctx.strokeStyle = theme.dayBadgeBorder;
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();
    ctx.fillStyle = theme.dayBadgeText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pageBadgeText, pX + pW / 2, pY + pH / 2 + 1);

    const dividerY = topY + medR * 2 + Math.round(12 * scale);
    ctx.beginPath();
    ctx.moveTo(innerX + 8 * scale, dividerY);
    ctx.lineTo(innerX + innerW - 8 * scale, dividerY);
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();

    cardTopY = dividerY + Math.round(14 * scale);
  }

  // 5. Optional QR Strip on Final Page
  const qrSize = Math.round(96 * scale);
  const qrCanvas =
    isLastPage && config.showQrOnLastPage
      ? await buildQrCanvas(config.canonicalUrl, qrSize, theme.qrInk)
      : null;

  const qrStripH = qrCanvas ? qrSize + Math.round(28 * scale) : 0;

  // 6. Main Pothi Content Card
  const cardX = innerX + Math.round(8 * scale);
  const cardW = innerW - Math.round(16 * scale);
  const cardBottomY = ctaY - Math.round(14 * scale) - qrStripH;
  const cardH = Math.max(260, cardBottomY - cardTopY);

  drawRoundedRect(ctx, cardX, cardTopY, cardW, cardH, 20 * scale);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2 * scale;
  ctx.stroke();

  // Top & Bottom ornamental brass bars inside card
  drawRoundedRect(ctx, cardX + 32 * scale, cardTopY + 12 * scale, cardW - 64 * scale, 4 * scale, 2 * scale);
  ctx.fillStyle = theme.cardAccentBar;
  ctx.fill();

  drawRoundedRect(ctx, cardX + 64 * scale, cardTopY + cardH - 14 * scale, cardW - 128 * scale, 3 * scale, 1.5 * scale);
  ctx.fillStyle = theme.divider;
  ctx.fill();

  // 7. Auto-Fit Devanagari Verse Body (Text Priority First -> Smart Space-Aware Photo -> Standardized Spacing)
  const parsed = parsePageLines(config.pageText);
  const padX = Math.round(36 * scale);
  const padY = Math.round(34 * scale);
  const availH = cardH - padY * 2;
  const availW = cardW - padX * 2;

  const useTwoCol = config.columns === 2 && parsed.length >= 10;
  const colGap = Math.round(28 * scale);
  const colW = useTwoCol ? (availW - colGap) / 2 : availW;

  // Priority to BIG, generous, elder-readable Devanagari text first
  const candidateSizes = isReel
    ? [64, 60, 56, 52, 48, 44, 40, 36, 33, 30, 27, 24, 21, 18]
    : isA4
    ? [56, 52, 48, 44, 40, 36, 33, 30, 28, 26, 24, 22, 20, 18]
    : [54, 50, 46, 42, 38, 35, 32, 29, 26, 24, 22, 20, 18, 16];

  if (!useTwoCol) {
    let bestSize = candidateSizes[candidateSizes.length - 1];
    let bestRows: LayoutRow[] = [];
    let bestTotalH = 0;

    for (const sz of candidateSizes) {
      const scaledSz = Math.round(sz * scale);
      const measured = measureColumnLayout(ctx, parsed, colW, scaledSz, 1.0);
      bestSize = scaledSz;
      bestRows = measured.rows;
      bestTotalH = measured.totalHeight;
      if (measured.totalHeight <= availH || sz === candidateSizes[candidateSizes.length - 1]) {
        break;
      }
    }

    // Check remaining vertical space AFTER giving text maximum readable size
    let remainingH = availH - bestTotalH;
    let bodyStartY = cardTopY + padY;
    let bodyAvailH = availH;

    // Smart Space-Aware Photo: ONLY insert inside card when ample space remains (>= 250px)
    const minSpaceForPhoto = Math.round(250 * scale);
    if (deityImg && remainingH >= minSpaceForPhoto) {
      const photoGap = Math.round(34 * scale);
      const photoH = Math.min(
        Math.round(420 * scale),
        Math.max(Math.round(200 * scale), Math.round((remainingH - photoGap) * 0.72))
      );
      const photoW = Math.min(availW - Math.round(24 * scale), Math.round(photoH * 1.65));
      const photoX = Math.round((W - photoW) / 2);
      const photoY = cardTopY + padY + Math.round(6 * scale);

      // Framed Sacred Deity Artwork Banner (focus upper-center so faces are never clipped)
      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 18 * scale);
      ctx.clip();
      const imgScale = Math.max(photoW / deityImg.width, photoH / deityImg.height);
      const dw = deityImg.width * imgScale;
      const dh = deityImg.height * imgScale;
      const dx = photoX + (photoW - dw) / 2;
      const dy = photoY + (photoH - dh) * 0.28;
      ctx.drawImage(deityImg, dx, dy, dw, dh);
      ctx.restore();

      // Double Antique Brass Frame around Photo
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 18 * scale);
      ctx.strokeStyle = theme.outerBorder;
      ctx.lineWidth = 2.5 * scale;
      ctx.stroke();

      drawRoundedRect(
        ctx,
        photoX + 5 * scale,
        photoY + 5 * scale,
        photoW - 10 * scale,
        photoH - 10 * scale,
        13 * scale
      );
      ctx.strokeStyle = theme.innerBorder;
      ctx.lineWidth = 1.2 * scale;
      ctx.stroke();

      // Subtle ornamental divider below photo
      const ornY = photoY + photoH + Math.round(18 * scale);
      ctx.beginPath();
      ctx.moveTo(W / 2 - 120 * scale, ornY);
      ctx.lineTo(W / 2 - 22 * scale, ornY);
      ctx.moveTo(W / 2 + 22 * scale, ornY);
      ctx.lineTo(W / 2 + 120 * scale, ornY);
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();
      ctx.fillStyle = theme.sectionText;
      ctx.font = `700 ${Math.round(18 * scale)}px ${FONT_SERIF}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", W / 2, ornY + 1);

      bodyStartY = ornY + Math.round(18 * scale);
      bodyAvailH = Math.max(bestTotalH, cardTopY + cardH - padY - bodyStartY);
      remainingH = bodyAvailH - bestTotalH;
    }

    // Standardize breathing room: gently expand line spacing (up to 1.18x) if extra space remains
    if (remainingH > Math.round(50 * scale) && bestTotalH > 0) {
      const targetBoost = Math.min(1.18, (bodyAvailH * 0.9) / bestTotalH);
      if (targetBoost > 1.03) {
        const boosted = measureColumnLayout(ctx, parsed, colW, bestSize, targetBoost);
        if (boosted.totalHeight <= bodyAvailH) {
          bestRows = boosted.rows;
          bestTotalH = boosted.totalHeight;
        }
      }
    }

    let y = bodyStartY + Math.max(0, (bodyAvailH - bestTotalH) / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (const row of bestRows) {
      if (y + row.height > cardTopY + cardH - 18 * scale) break;
      if (row.kind === "spacer") {
        y += row.height;
        continue;
      }
      if (row.kind === "heading") {
        ctx.fillStyle = theme.sectionText;
        ctx.font = `700 ${row.fontSize}px ${FONT_SANS}`;
        ctx.fillText(row.text, W / 2, y + 2);
      } else if (row.kind === "meaning") {
        ctx.fillStyle = theme.meaningText;
        ctx.font = `500 ${row.fontSize}px ${FONT_SANS}`;
        ctx.fillText(row.text, W / 2, y + 2);
      } else {
        ctx.fillStyle = theme.verseText;
        ctx.font = `700 ${row.fontSize}px ${FONT_SERIF}`;
        ctx.fillText(row.text, W / 2, y + 2);
      }
      y += row.height;
    }
  } else {
    // 2-Column Pothi layout: split parsed lines roughly in half at a spacer/verse boundary
    const mid = Math.ceil(parsed.length / 2);
    let splitIdx = mid;
    for (let offset = 0; offset <= 4; offset++) {
      if (mid + offset < parsed.length && parsed[mid + offset].kind === "spacer") {
        splitIdx = mid + offset + 1;
        break;
      }
      if (mid - offset > 0 && parsed[mid - offset].kind === "spacer") {
        splitIdx = mid - offset + 1;
        break;
      }
    }
    const leftParsed = parsed.slice(0, splitIdx);
    const rightParsed = parsed.slice(splitIdx);

    let bestLeft: LayoutRow[] = [];
    let bestRight: LayoutRow[] = [];
    let bestMaxH = 0;

    for (const sz of candidateSizes) {
      const scaledSz = Math.round(sz * scale);
      const mL = measureColumnLayout(ctx, leftParsed, colW, scaledSz);
      const mR = measureColumnLayout(ctx, rightParsed, colW, scaledSz);
      bestLeft = mL.rows;
      bestRight = mR.rows;
      bestMaxH = Math.max(mL.totalHeight, mR.totalHeight);
      if (bestMaxH <= availH || sz === candidateSizes[candidateSizes.length - 1]) {
        break;
      }
    }

    // Center vertical divider line between columns
    ctx.beginPath();
    ctx.moveTo(W / 2, cardTopY + padY);
    ctx.lineTo(W / 2, cardTopY + cardH - padY);
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();

    const drawCol = (rows: LayoutRow[], centerX: number, colHeight: number) => {
      let y = cardTopY + padY + Math.max(0, (availH - colHeight) / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const row of rows) {
        if (y + row.height > cardTopY + cardH - 18 * scale) break;
        if (row.kind === "spacer") {
          y += row.height;
          continue;
        }
        if (row.kind === "heading") {
          ctx.fillStyle = theme.sectionText;
          ctx.font = `700 ${row.fontSize}px ${FONT_SANS}`;
        } else if (row.kind === "meaning") {
          ctx.fillStyle = theme.meaningText;
          ctx.font = `500 ${row.fontSize}px ${FONT_SANS}`;
        } else {
          ctx.fillStyle = theme.verseText;
          ctx.font = `700 ${row.fontSize}px ${FONT_SERIF}`;
        }
        ctx.fillText(row.text, centerX, y + 2);
        y += row.height;
      }
    };

    const leftH = bestLeft.reduce((s, r) => s + r.height, 0);
    const rightH = bestRight.reduce((s, r) => s + r.height, 0);
    drawCol(bestLeft, cardX + padX + colW / 2, leftH);
    drawCol(bestRight, cardX + padX + colW + colGap + colW / 2, rightH);
  }

  // 8. Final Page QR & Callout Strip
  if (qrCanvas) {
    const stripY = cardBottomY + Math.round(10 * scale);
    const qX = cardX + cardW - qrSize - Math.round(10 * scale);
    const qY = stripY;

    drawRoundedRect(ctx, qX - 6 * scale, qY - 4 * scale, qrSize + 12 * scale, qrSize + 12 * scale, 10 * scale);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();
    ctx.drawImage(qrCanvas, qX, qY + 2 * scale, qrSize, qrSize);

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.mainTitle;
    ctx.font = `700 ${Math.round(22 * scale)}px ${FONT_SERIF}`;
    ctx.fillText("संपूर्ण पाठ, सरल भावार्थ व अन्य स्तोत्र पढ़ें", qX - 20 * scale, qY + qrSize * 0.36);

    ctx.fillStyle = theme.mainSubtitle;
    ctx.font = `500 ${Math.round(17 * scale)}px ${FONT_SANS}`;
    ctx.fillText("QR कोड स्कैन करें या divyaprabhavani.com पर जाएँ", qX - 20 * scale, qY + qrSize * 0.68);
  }
}
