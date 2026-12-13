import QRCode from "qrcode";
import type { PosterSectionKind } from "@/lib/admin/social-poster-resolver";

export type PosterFormat = "instagram" | "facebook";
export type PosterThemeId = "pothi-cream" | "chandan-gold" | "sandhya-kumkum";

export interface PosterThemeMeta {
  id: PosterThemeId;
  label: string;
  shortLabel: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
}

export const POSTER_THEMES: PosterThemeMeta[] = [
  {
    id: "pothi-cream",
    label: "थीम १: शास्त्रीय पोथी क्रीम",
    shortLabel: "पोथी क्रीम",
    description: "प्रातःकाल व शास्त्र पाठ के लिए हल्का पार्चमेंट रूप",
    swatchBg: "#FAF6EE",
    swatchAccent: "#8E281B",
  },
  {
    id: "chandan-gold",
    label: "थीम २: चंदन-स्वर्ण प्रभा",
    shortLabel: "चंदन-स्वर्ण",
    description: "शुभ पर्व, मंत्र व बाल संस्कार के लिए उज्ज्वल केसरिया-स्वर्ण रूप",
    swatchBg: "#F5E5C5",
    swatchAccent: "#B28228",
  },
  {
    id: "sandhya-kumkum",
    label: "थीम ३: संध्या कुमकुम दीप",
    shortLabel: "संध्या कुमकुम",
    description: "संध्या आरती व मंदिर दर्शन के लिए भव्य कुमकुम-स्वर्ण रूप",
    swatchBg: "#6D1B11",
    swatchAccent: "#F2D18A",
  },
];

export interface PosterRenderConfig {
  canonicalUrl: string;
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  partLabel?: string;
  subtitle: string;
  verseText: string;
  meaningText: string;
  themeId?: PosterThemeId;
  showDayBadge: boolean;
  dayBadgeText: string;
  showQr: boolean;
  showPhoto: boolean;
  optionalPhotoUrl?: string;
  optionalPhotoCredit?: string;
}

interface ThemePalette {
  bgCenter: string;
  bgMid: string;
  bgEdge: string;
  outerBorder: string;
  innerBorder: string;
  divider: string;
  headerTitle: string;
  headerSubtitle: string;
  adFreeBg: string;
  adFreeBorder: string;
  adFreeText: string;
  sectionText: string;
  sectionIcon: string;
  dayBadgeBg: string;
  dayBadgeBorder: string;
  dayBadgeText: string;
  mainTitle: string;
  mainSubtitle: string;
  cardBg: string;
  cardBorder: string;
  cardAccentBar: string;
  verseText: string;
  meaningText: string;
  creditText: string;
  ctaBg: string;
  ctaBorder: string;
  ctaUrlText: string;
  ctaTagText: string;
  qrInk: string;
}

export const THEME_PALETTES: Record<PosterThemeId, ThemePalette> = {
  "pothi-cream": {
    bgCenter: "#FFFDF9",
    bgMid: "#FAF6EE",
    bgEdge: "#F2E8D5",
    outerBorder: "#B28228",
    innerBorder: "#F2D18A",
    divider: "#E3D5BC",
    headerTitle: "#241B15",
    headerSubtitle: "#7A6856",
    adFreeBg: "#F7E6E1",
    adFreeBorder: "#E3D5BC",
    adFreeText: "#8E281B",
    sectionText: "#B28228",
    sectionIcon: "#8E281B",
    dayBadgeBg: "#F2E8D5",
    dayBadgeBorder: "#B28228",
    dayBadgeText: "#8E281B",
    mainTitle: "#241B15",
    mainSubtitle: "#7A6856",
    cardBg: "#FFFDF8",
    cardBorder: "#E3D5BC",
    cardAccentBar: "#B28228",
    verseText: "#8E281B",
    meaningText: "#5C4B3C",
    creditText: "#7A6856",
    ctaBg: "#8E281B",
    ctaBorder: "#F2D18A",
    ctaUrlText: "#FAF6EE",
    ctaTagText: "#F2D18A",
    qrInk: "#241B15",
  },
  "chandan-gold": {
    bgCenter: "#FFF9EE",
    bgMid: "#F6E7C8",
    bgEdge: "#EAD09E",
    outerBorder: "#9A6712",
    innerBorder: "#D9A944",
    divider: "#D9BE87",
    headerTitle: "#3B1B0D",
    headerSubtitle: "#6E5236",
    adFreeBg: "#FFFDF8",
    adFreeBorder: "#C8922A",
    adFreeText: "#7A2416",
    sectionText: "#8A540E",
    sectionIcon: "#8E281B",
    dayBadgeBg: "#FFF5DF",
    dayBadgeBorder: "#B28228",
    dayBadgeText: "#7A2416",
    mainTitle: "#3B1B0D",
    mainSubtitle: "#6E5236",
    cardBg: "#FFFDF9",
    cardBorder: "#D6B77A",
    cardAccentBar: "#C88A1E",
    verseText: "#7A2416",
    meaningText: "#4D3B2A",
    creditText: "#6E5236",
    ctaBg: "#6D1B11",
    ctaBorder: "#F2D18A",
    ctaUrlText: "#FFF8EC",
    ctaTagText: "#F6D992",
    qrInk: "#241B15",
  },
  "sandhya-kumkum": {
    bgCenter: "#852216",
    bgMid: "#6D1B11",
    bgEdge: "#4A0E08",
    outerBorder: "#E6BF6B",
    innerBorder: "#C59332",
    divider: "rgba(242, 209, 138, 0.35)",
    headerTitle: "#FFF6E3",
    headerSubtitle: "#F2D18A",
    adFreeBg: "rgba(255, 248, 232, 0.14)",
    adFreeBorder: "#F2D18A",
    adFreeText: "#FFF5D6",
    sectionText: "#F2D18A",
    sectionIcon: "#F2D18A",
    dayBadgeBg: "rgba(255, 248, 232, 0.14)",
    dayBadgeBorder: "#F2D18A",
    dayBadgeText: "#FFF5D6",
    mainTitle: "#FFFDF8",
    mainSubtitle: "#F5DFB0",
    cardBg: "#FFFDF8",
    cardBorder: "#E6BF6B",
    cardAccentBar: "#8E281B",
    verseText: "#8E281B",
    meaningText: "#4D3D30",
    creditText: "#F5DFB0",
    ctaBg: "#3B0A05",
    ctaBorder: "#E6BF6B",
    ctaUrlText: "#FFF8EC",
    ctaTagText: "#F2D18A",
    qrInk: "#241B15",
  },
};

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/png" | "image/jpeg" = "image/png",
  quality = 0.94
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export const FONT_SERIF = '"Tiro Devanagari Hindi", "Kokila", Georgia, serif';
export const FONT_SANS = '"Noto Sans Devanagari", "Nirmala UI", system-ui, sans-serif';

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== "") {
        lines.push("");
      }
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  while (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  return lines.slice(0, maxLines);
}

/** Draws the official DivyaPrabhaVani Kumkum-Gold Om + Diya Medallion directly on Canvas */
export function drawBrandMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();
  // Outer Kumkum circle
  const grad = ctx.createRadialGradient(cx, cy - radius * 0.1, radius * 0.1, cx, cy, radius);
  grad.addColorStop(0, "#A83222");
  grad.addColorStop(1, "#6D1B11");
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Gold ring
  ctx.lineWidth = Math.max(2, radius * 0.08);
  ctx.strokeStyle = "#F2D18A";
  ctx.stroke();

  // Inner Om symbol
  ctx.fillStyle = "#FFF5D6";
  ctx.font = `700 ${Math.round(radius * 0.92)}px ${FONT_SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ॐ", cx, cy - radius * 0.14);

  // Small diya arc below Om
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.42, cy + radius * 0.42);
  ctx.quadraticCurveTo(cx, cy + radius * 0.68, cx + radius * 0.42, cy + radius * 0.42);
  ctx.quadraticCurveTo(cx, cy + radius * 0.5, cx - radius * 0.42, cy + radius * 0.42);
  ctx.fillStyle = "#F2D18A";
  ctx.fill();
  ctx.restore();
}

/** Draws crisp matching vector section badge icon on Canvas */
export function drawSectionSymbol(
  ctx: CanvasRenderingContext2D,
  kind: PosterSectionKind,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (kind === "arunodaya") {
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.15, r * 0.48, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy + r * 0.25);
    ctx.lineTo(cx + r * 0.85, cy + r * 0.25);
    ctx.moveTo(cx, cy - r * 0.72);
    ctx.lineTo(cx, cy - r * 0.48);
    ctx.stroke();
  } else if (kind === "sandhya") {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.78);
    ctx.quadraticCurveTo(cx + r * 0.35, cy - r * 0.25, cx, cy);
    ctx.quadraticCurveTo(cx - r * 0.35, cy - r * 0.25, cx, cy - r * 0.78);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.72, cy + r * 0.22);
    ctx.quadraticCurveTo(cx, cy + r * 0.8, cx + r * 0.72, cy + r * 0.22);
    ctx.closePath();
    ctx.stroke();
  } else if (kind === "temples") {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.75);
    ctx.lineTo(cx + r * 0.45, cy + r * 0.05);
    ctx.lineTo(cx - r * 0.45, cy + r * 0.05);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(cx - r * 0.55, cy + r * 0.05, r * 1.1, r * 0.58);
  } else if (kind === "dhyan") {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.1, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.1, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "bal-sanskar") {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.72, cy - r * 0.15);
    ctx.lineTo(cx, cy + r * 0.05);
    ctx.lineTo(cx + r * 0.72, cy - r * 0.15);
    ctx.lineTo(cx + r * 0.72, cy + r * 0.55);
    ctx.lineTo(cx, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.72, cy + r * 0.55);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.58, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Manohar lotus or home
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.12, r * 0.26, r * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.65, cy + r * 0.48);
    ctx.quadraticCurveTo(cx, cy + r * 0.72, cx + r * 0.65, cy + r * 0.48);
    ctx.stroke();
  }
  ctx.restore();
}

export async function loadImageSafe(url: string): Promise<{ img: HTMLImageElement | null; corsBlocked: boolean }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve({ img, corsBlocked: false });
    img.onerror = () => resolve({ img: null, corsBlocked: true });
    img.src = url;
  });
}

async function buildQrCanvas(url: string, size: number, qrInk: string): Promise<HTMLCanvasElement | null> {
  try {
    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, url, {
      width: size,
      margin: 1,
      color: {
        dark: qrInk,
        light: "#FFFFFF",
      },
    });
    return qrCanvas;
  } catch {
    return null;
  }
}

export async function renderSocialPosterToCanvas(
  canvas: HTMLCanvasElement,
  config: PosterRenderConfig,
  format: PosterFormat
): Promise<{ photoApplied: boolean; photoCorsBlocked: boolean }> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // continue
    }
  }

  const theme = THEME_PALETTES[config.themeId ?? "pothi-cream"] ?? THEME_PALETTES["pothi-cream"];
  const isIg = format === "instagram";
  const W = isIg ? 1080 : 1200;
  const H = isIg ? 1350 : 630;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) return { photoApplied: false, photoCorsBlocked: false };

  // 1. Theme Radial Background
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.72);
  bgGrad.addColorStop(0, theme.bgCenter);
  bgGrad.addColorStop(0.65, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgEdge);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Ornate Antique Brass / Gold Double Frame (36px safe margin on IG keeps 3:4 profile grid intact)
  const pad = isIg ? 36 : 18;
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 22);
  ctx.stroke();

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, pad + 8, pad + 8, W - (pad + 8) * 2, H - (pad + 8) * 2, 16);
  ctx.stroke();

  // 3. Bottom CTA Bar
  const ctaH = isIg ? 82 : 60;
  const innerX = pad + 16;
  const innerW = W - innerX * 2;
  const ctaY = H - pad - 10 - ctaH;

  ctx.save();
  drawRoundedRect(ctx, innerX, ctaY, innerW, ctaH, 12);
  ctx.fillStyle = theme.ctaBg;
  ctx.fill();
  ctx.strokeStyle = theme.ctaBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = theme.ctaUrlText;
  ctx.font = `700 ${isIg ? 28 : 23}px ${FONT_SANS}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("🌐  divyaprabhavani.com", innerX + 24, ctaY + ctaH / 2);

  ctx.fillStyle = theme.ctaTagText;
  ctx.font = `500 ${isIg ? 20 : 18}px ${FONT_SANS}`;
  ctx.textAlign = "right";
  ctx.fillText("निःशुल्क • बिना लॉगिन • हिंदी | मराठी | English", innerX + innerW - 24, ctaY + ctaH / 2);
  ctx.restore();

  // 4. Top Brand Header Strip
  const topY = pad + (isIg ? 26 : 16);
  const medR = isIg ? 38 : 26;
  drawBrandMedallion(ctx, innerX + medR + 8, topY + medR, medR);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = theme.headerTitle;
  ctx.font = `700 ${isIg ? 40 : 28}px ${FONT_SERIF}`;
  ctx.fillText("दिव्य प्रभा वाणी", innerX + medR * 2 + 22, topY + (isIg ? 36 : 25));

  ctx.fillStyle = theme.headerSubtitle;
  ctx.font = `600 ${isIg ? 21 : 15}px ${FONT_SANS}`;
  ctx.fillText("DivyaPrabhaVani", innerX + medR * 2 + 22, topY + (isIg ? 64 : 46));

  // Right Ad-Free Clean Badge
  const adFreeText = "निर्मल व विज्ञापन-मुक्त मंच";
  ctx.font = `600 ${isIg ? 19 : 15}px ${FONT_SANS}`;
  const pillW = ctx.measureText(adFreeText).width + 28;
  const pillH = isIg ? 40 : 32;
  const pillX = innerX + innerW - pillW - 6;
  const pillY = topY + (medR - pillH / 2);
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = theme.adFreeBg;
  ctx.fill();
  ctx.strokeStyle = theme.adFreeBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = theme.adFreeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(adFreeText, pillX + pillW / 2, pillY + pillH / 2 + 1);

  // Thin divider under Brand Strip
  const headerBottomY = topY + medR * 2 + (isIg ? 18 : 12);
  ctx.beginPath();
  ctx.moveTo(innerX + 10, headerBottomY);
  ctx.lineTo(innerX + innerW - 10, headerBottomY);
  ctx.strokeStyle = theme.divider;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Optional external/local photo + QR preloading
  let photoImg: HTMLImageElement | null = null;
  let photoCorsBlocked = false;
  if (config.showPhoto && config.optionalPhotoUrl) {
    const loaded = await loadImageSafe(config.optionalPhotoUrl);
    photoImg = loaded.img;
    photoCorsBlocked = loaded.corsBlocked;
  }
  const qrSize = isIg ? 104 : 108;
  const qrCanvas = config.showQr ? await buildQrCanvas(config.canonicalUrl, qrSize, theme.qrInk) : null;

  // 5. Layout Calculation (Content-First with High-Readability Elder Typography!)
  if (isIg) {
    // --- INSTAGRAM PORTRAIT 1080x1350 (4:5 + 3:4 Grid-Safe) ---
    const metaRowY = headerBottomY + 28;
    drawSectionSymbol(ctx, config.sectionKind, innerX + 26, metaRowY, 15, theme.sectionIcon);
    ctx.fillStyle = theme.sectionText;
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(config.sectionLabel, innerX + 52, metaRowY);

    if (config.showDayBadge && config.dayBadgeText.trim()) {
      ctx.font = `600 21px ${FONT_SANS}`;
      const badgeTxt = `✦ ${config.dayBadgeText.trim()}`;
      const bW = ctx.measureText(badgeTxt).width + 28;
      const bX = innerX + innerW - bW - 8;
      drawRoundedRect(ctx, bX, metaRowY - 19, bW, 38, 19);
      ctx.fillStyle = theme.dayBadgeBg;
      ctx.fill();
      ctx.strokeStyle = theme.dayBadgeBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = theme.dayBadgeText;
      ctx.textAlign = "center";
      ctx.fillText(badgeTxt, bX + bW / 2, metaRowY + 1);
    }

    // Main Title (Large Centered Pothi Heading)
    let titleFontSize = 56;
    ctx.font = `700 ${titleFontSize}px ${FONT_SERIF}`;
    let titleLines = wrapTextLines(ctx, config.title, innerW - 36, 2);
    if (titleLines.length > 1) {
      titleFontSize = 46;
      ctx.font = `700 ${titleFontSize}px ${FONT_SERIF}`;
      titleLines = wrapTextLines(ctx, config.title, innerW - 36, 2);
    }

    let cursorY = metaRowY + 56;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme.mainTitle;
    for (const line of titleLines) {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += titleFontSize * 1.22;
    }

    if (config.partLabel && config.partLabel.trim()) {
      ctx.font = `700 24px ${FONT_SANS}`;
      const pTxt = `❖  ${config.partLabel.trim()}`;
      const pW = Math.min(innerW - 40, ctx.measureText(pTxt).width + 36);
      const pH = 42;
      const pX = (W - pW) / 2;
      const pY = cursorY - 12;
      drawRoundedRect(ctx, pX, pY, pW, pH, pH / 2);
      ctx.fillStyle = theme.dayBadgeBg;
      ctx.fill();
      ctx.strokeStyle = theme.dayBadgeBorder;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = theme.dayBadgeText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pTxt, W / 2, pY + pH / 2 + 1, pW - 24);
      ctx.textBaseline = "alphabetic";
      cursorY += 42;
    } else if (config.subtitle.trim()) {
      ctx.fillStyle = theme.mainSubtitle;
      ctx.font = `500 25px ${FONT_SANS}`;
      const subLines = wrapTextLines(ctx, config.subtitle, innerW - 60, 1);
      if (subLines[0]) {
        ctx.fillText(subLines[0], W / 2, cursorY - 4);
        cursorY += 30;
      }
    }

    // Reserve optional bottom strip ONLY if photo or QR is enabled
    const hasBottomExtras = Boolean((config.showPhoto && photoImg) || qrCanvas);
    const extrasH = hasBottomExtras ? 128 : 0;
    const cardTop = cursorY + 10;
    const cardBottom = ctaY - 18 - extrasH;
    const cardH = Math.max(380, cardBottom - cardTop);
    const cardX = innerX + 12;
    const cardW = innerW - 24;

    // Content-First Card Box
    drawRoundedRect(ctx, cardX, cardTop, cardW, cardH, 22);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent bar inside top edge of content card
    drawRoundedRect(ctx, cardX + 28, cardTop + 14, cardW - 56, 5, 2.5);
    ctx.fillStyle = theme.cardAccentBar;
    ctx.fill();

    // Dynamic Auto-Fit for Large Readable Typography (62px -> 36px)
    const textMaxW = cardW - 56;
    const meaningFontSize = 30;
    const meaningLineH = 42;
    ctx.font = `500 ${meaningFontSize}px ${FONT_SANS}`;
    const meaningLines = config.meaningText.trim()
      ? wrapTextLines(ctx, `❖ भावार्थ / सार: ${config.meaningText}`, textMaxW, 5)
      : [];
    const totalMeaningH = meaningLines.length > 0 ? 46 + meaningLines.length * meaningLineH : 0;
    const maxBodyH = cardH - 56;

    let verseFont = 48;
    let verseLines: string[] = [];
    for (const sz of [60, 54, 48, 43, 38, 34]) {
      ctx.font = `700 ${sz}px ${FONT_SERIF}`;
      const candidateLines = wrapTextLines(ctx, config.verseText, textMaxW, 10);
      const neededH = candidateLines.length * (sz * 1.46) + totalMeaningH;
      verseFont = sz;
      verseLines = candidateLines;
      if (neededH <= maxBodyH || sz === 34) {
        break;
      }
    }

    const verseLineH = verseFont * 1.46;
    const totalVerseH = verseLines.length * verseLineH;
    let textY = cardTop + Math.max(54, (cardH - (totalVerseH + totalMeaningH)) / 2) + verseFont * 0.7;

    ctx.textAlign = "center";
    ctx.fillStyle = theme.verseText;
    ctx.font = `700 ${verseFont}px ${FONT_SERIF}`;
    for (const vl of verseLines) {
      if (vl === "") {
        textY += verseLineH * 0.45;
      } else {
        ctx.fillText(vl, W / 2, textY);
        textY += verseLineH;
      }
    }

    if (meaningLines.length > 0) {
      ctx.beginPath();
      ctx.moveTo(W / 2 - 110, textY + 6);
      ctx.lineTo(W / 2 + 110, textY + 6);
      ctx.strokeStyle = "#E3D5BC";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      textY += 44;
      ctx.fillStyle = theme.meaningText;
      ctx.font = `500 ${meaningFontSize}px ${FONT_SANS}`;
      for (const ml of meaningLines) {
        if (textY > cardTop + cardH - 14) break;
        ctx.fillText(ml, W / 2, textY);
        textY += meaningLineH;
      }
    }

    // Bottom Optional Zone (Thumbnail Photo & QR Code)
    if (hasBottomExtras) {
      const extrasY = ctaY - 14 - 114;
      if (config.showPhoto && photoImg) {
        const thumbW = 160;
        const thumbH = 100;
        ctx.save();
        drawRoundedRect(ctx, cardX, extrasY + 4, thumbW, thumbH, 12);
        ctx.clip();
        const scale = Math.max(thumbW / photoImg.width, thumbH / photoImg.height);
        const dw = photoImg.width * scale;
        const dh = photoImg.height * scale;
        ctx.drawImage(photoImg, cardX + (thumbW - dw) / 2, extrasY + 4 + (thumbH - dh) / 2, dw, dh);
        ctx.restore();

        drawRoundedRect(ctx, cardX, extrasY + 4, thumbW, thumbH, 12);
        ctx.strokeStyle = theme.outerBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (config.optionalPhotoCredit) {
          ctx.fillStyle = theme.creditText;
          ctx.font = `500 16px ${FONT_SANS}`;
          ctx.textAlign = "left";
          const creditLines = wrapTextLines(ctx, config.optionalPhotoCredit, 400, 2);
          creditLines.forEach((cl, idx) => {
            ctx.fillText(cl, cardX + thumbW + 14, extrasY + 44 + idx * 22);
          });
        }
      }

      if (qrCanvas) {
        const qX = cardX + cardW - qrSize - 4;
        const qY = extrasY;
        drawRoundedRect(ctx, qX - 6, qY - 4, qrSize + 12, qrSize + 26, 10);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.strokeStyle = theme.cardBorder;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.drawImage(qrCanvas, qX, qY);
        ctx.fillStyle = "#5C4B3C";
        ctx.font = `600 13px ${FONT_SANS}`;
        ctx.textAlign = "center";
        ctx.fillText("स्कैन कर पढ़ें", qX + qrSize / 2, qY + qrSize + 15);
      }
    }

    return { photoApplied: Boolean(photoImg), photoCorsBlocked };
  }

  // --- FACEBOOK LANDSCAPE 1200x630 ---
  const hasRightCol = Boolean((config.showPhoto && photoImg) || qrCanvas);
  const contentTop = headerBottomY + 16;
  const contentBottom = ctaY - 14;
  const rightColW = hasRightCol ? 190 : 0;
  const leftAreaW = innerW - 18 - (hasRightCol ? rightColW + 16 : 0);
  const leftX = innerX + 10;

  // Section + Day Badge row
  drawSectionSymbol(ctx, config.sectionKind, leftX + 14, contentTop + 12, 12, theme.sectionIcon);
  ctx.fillStyle = theme.sectionText;
  ctx.font = `700 21px ${FONT_SANS}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(config.sectionLabel, leftX + 36, contentTop + 12);

  if (config.showDayBadge && config.dayBadgeText.trim()) {
    ctx.font = `600 17px ${FONT_SANS}`;
    const badgeTxt = `✦ ${config.dayBadgeText.trim()}`;
    const bW = ctx.measureText(badgeTxt).width + 22;
    const bX = leftX + leftAreaW - bW;
    drawRoundedRect(ctx, bX, contentTop - 3, bW, 30, 15);
    ctx.fillStyle = theme.dayBadgeBg;
    ctx.fill();
    ctx.strokeStyle = theme.dayBadgeBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = theme.dayBadgeText;
    ctx.textAlign = "center";
    ctx.fillText(badgeTxt, bX + bW / 2, contentTop + 13);
  }

  // Title + Prominent Part Numbering (Larger for FB readability)
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = theme.mainTitle;
  let fbTitleFont = 38;
  ctx.font = `700 ${fbTitleFont}px ${FONT_SERIF}`;
  let fbTitle = wrapTextLines(ctx, config.title, leftAreaW, 1)[0] || config.title;
  if (ctx.measureText(config.title).width > leftAreaW) {
    fbTitleFont = 32;
    ctx.font = `700 ${fbTitleFont}px ${FONT_SERIF}`;
    fbTitle = wrapTextLines(ctx, config.title, leftAreaW, 1)[0] || config.title;
  }
  ctx.fillText(fbTitle, leftX + 4, contentTop + 54);

  let fbCardOffsetTop = 74;
  if (config.partLabel && config.partLabel.trim()) {
    ctx.font = `700 19px ${FONT_SANS}`;
    const partTxt = `❖ ${config.partLabel.trim()}`;
    ctx.fillStyle = theme.sectionText;
    ctx.fillText(partTxt, leftX + 6, contentTop + 82, leftAreaW - 12);
    fbCardOffsetTop = 94;
  }

  // Content Card Box (Vertically Centered Body!)
  const fbCardTop = contentTop + fbCardOffsetTop;
  const fbCardH = contentBottom - fbCardTop;
  drawRoundedRect(ctx, leftX, fbCardTop, leftAreaW, fbCardH, 16);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const fbTextW = leftAreaW - 44;
  const fbMeaningFont = 23;
  const fbMeaningLineH = 31;
  ctx.font = `500 ${fbMeaningFont}px ${FONT_SANS}`;
  const fbMeaningLines = config.meaningText.trim()
    ? wrapTextLines(ctx, `❖ ${config.meaningText}`, fbTextW, 3)
    : [];
  const fbMeaningH = fbMeaningLines.length > 0 ? 22 + fbMeaningLines.length * fbMeaningLineH : 0;
  const fbMaxBodyH = fbCardH - 36;

  let fbVerseFont = 34;
  let fbVerseLines: string[] = [];
  for (const sz of [42, 37, 33, 29, 25]) {
    ctx.font = `700 ${sz}px ${FONT_SERIF}`;
    const candidate = wrapTextLines(ctx, config.verseText, fbTextW, 6);
    const needed = candidate.length * (sz * 1.4) + fbMeaningH;
    fbVerseFont = sz;
    fbVerseLines = candidate;
    if (needed <= fbMaxBodyH || sz === 25) {
      break;
    }
  }

  const fbVerseLineH = fbVerseFont * 1.4;
  const fbTotalVerseH = fbVerseLines.length * fbVerseLineH;
  let fbY = fbCardTop + Math.max(36, (fbCardH - (fbTotalVerseH + fbMeaningH)) / 2) + fbVerseFont * 0.65;
  ctx.fillStyle = theme.verseText;
  ctx.font = `700 ${fbVerseFont}px ${FONT_SERIF}`;
  for (const vl of fbVerseLines) {
    if (vl === "") {
      fbY += fbVerseFont * 0.4;
    } else {
      ctx.fillText(vl, leftX + 22, fbY);
      fbY += fbVerseLineH;
    }
  }

  if (fbMeaningLines.length > 0 && fbY < fbCardTop + fbCardH - 18) {
    fbY += 6;
    ctx.fillStyle = theme.meaningText;
    ctx.font = `500 ${fbMeaningFont}px ${FONT_SANS}`;
    for (const ml of fbMeaningLines) {
      if (fbY > fbCardTop + fbCardH - 10) break;
      ctx.fillText(ml, leftX + 22, fbY);
      fbY += fbMeaningLineH;
    }
  }

  // Right Column (Optional QR & Optional Small Photo)
  if (hasRightCol) {
    const rX = innerX + innerW - rightColW - 4;
    let rY = fbCardTop;
    if (config.showPhoto && photoImg) {
      const pW = rightColW;
      const pH = 122;
      ctx.save();
      drawRoundedRect(ctx, rX, rY, pW, pH, 14);
      ctx.clip();
      const scale = Math.max(pW / photoImg.width, pH / photoImg.height);
      const dw = photoImg.width * scale;
      const dh = photoImg.height * scale;
      ctx.drawImage(photoImg, rX + (pW - dw) / 2, rY + (pH - dh) / 2, dw, dh);
      ctx.restore();
      drawRoundedRect(ctx, rX, rY, pW, pH, 14);
      ctx.strokeStyle = theme.outerBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (config.optionalPhotoCredit) {
        ctx.fillStyle = theme.creditText;
        ctx.font = `500 11px ${FONT_SANS}`;
        ctx.textAlign = "center";
        const cLines = wrapTextLines(ctx, config.optionalPhotoCredit, pW - 8, 2);
        cLines.forEach((cl, idx) => ctx.fillText(cl, rX + pW / 2, rY + pH + 14 + idx * 14));
      }
      rY += pH + 34;
    }

    if (qrCanvas) {
      const qBoxSize = 112;
      const qBoxX = rX + (rightColW - qBoxSize) / 2;
      const qBoxY = Math.min(rY, contentBottom - qBoxSize - 26);
      drawRoundedRect(ctx, qBoxX - 8, qBoxY - 6, qBoxSize + 16, qBoxSize + 30, 12);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = theme.cardBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.drawImage(qrCanvas, qBoxX + 4, qBoxY, qBoxSize - 8, qBoxSize - 8);
      ctx.fillStyle = "#5C4B3C";
      ctx.font = `600 12px ${FONT_SANS}`;
      ctx.textAlign = "center";
      ctx.fillText("स्कैन कर पढ़ें", rX + rightColW / 2, qBoxY + qBoxSize + 14);
    }
  }

  return { photoApplied: Boolean(photoImg), photoCorsBlocked };
}
