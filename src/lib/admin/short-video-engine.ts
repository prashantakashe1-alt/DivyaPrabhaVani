import type { PosterSectionKind } from "@/lib/admin/social-poster-resolver";
import {
  FONT_SANS,
  FONT_SERIF,
  THEME_PALETTES,
  drawBrandMedallion,
  drawRoundedRect,
  drawSectionSymbol,
  loadImageSafe,
  wrapTextLines,
  type PosterThemeId,
} from "@/lib/admin/social-poster-canvas";

export type VideoSourceMode = "page" | "photo" | "video";
export type VideoAudioPresetId = "bell-drone" | "tanpura-calm" | "silent";

export interface ShortVideoConfig {
  mode: VideoSourceMode;
  themeId: PosterThemeId;
  introDurationSec: number;
  mainDurationSec: number;
  outroDurationSec: number;
  transitionSec: number;

  // Website / text content
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  partLabel?: string;
  subtitle: string;
  verseText: string;
  meaningText: string;
  showTextOnUploadedMedia: boolean;
  watermarkPosition: "bottom" | "top";

  // Media sources (URLs or local blob object URLs)
  optionalPagePhotoUrl?: string;
  uploadedPhotoUrl?: string;
  uploadedVideoUrl?: string;
  videoFit: "cover" | "contain";

  // Audio settings
  audioPreset: VideoAudioPresetId;
  uploadedAudioUrl?: string;
  useUploadedVideoAudio: boolean;
}

export interface VideoExportProgress {
  phase: "preparing" | "recording" | "finalizing";
  percent: number;
  elapsedSec: number;
  totalSec: number;
}

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: "mp4" | "webm";
  durationSec: number;
}

export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
export const VIDEO_FPS = 30;

export const AUDIO_PRESETS: Array<{
  id: VideoAudioPresetId;
  label: string;
  description: string;
}> = [
  {
    id: "bell-drone",
    label: "मंदिर घंटी + नाद (अनुशंसित)",
    description: "आरंभ और अंत में मधुर मंदिर घंटी + हल्का शांत स्वर",
  },
  {
    id: "tanpura-calm",
    label: "शांत ध्यान तंबूरा",
    description: "संपूर्ण वीडियो में कोमल सा–प तंबूरा नाद",
  },
  {
    id: "silent",
    label: "मौन / केवल अपलोड ऑडियो",
    description: "अंतर्निहित ध्वनि बंद (आपका अपलोड ऑडियो या मूल वीडियो ध्वनि)",
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  srcW: number,
  srcH: number,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  zoom = 1,
  fit: "cover" | "contain" = "cover"
) {
  if (!srcW || !srcH) return;
  const srcRatio = srcW / srcH;
  const destRatio = destW / destH;
  let drawW = destW;
  let drawH = destH;

  if (fit === "cover") {
    if (srcRatio > destRatio) {
      drawH = destH * zoom;
      drawW = drawH * srcRatio;
    } else {
      drawW = destW * zoom;
      drawH = drawW / srcRatio;
    }
  } else {
    if (srcRatio > destRatio) {
      drawW = destW * zoom;
      drawH = drawW / srcRatio;
    } else {
      drawH = destH * zoom;
      drawW = drawH * srcRatio;
    }
  }

  const dx = destX + (destW - drawW) / 2;
  const dy = destY + (destH - drawH) / 2;
  ctx.drawImage(source, dx, dy, drawW, drawH);
}

function drawOrnamentalBorder(
  ctx: CanvasRenderingContext2D,
  outerColor: string,
  innerColor: string
) {
  ctx.save();
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 44, 68, VIDEO_W - 88, VIDEO_H - 136, 44);
  ctx.stroke();

  ctx.strokeStyle = innerColor;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 62, 86, VIDEO_W - 124, VIDEO_H - 172, 34);
  ctx.stroke();
  ctx.restore();
}

/**
 * Segment 1: Official DivyaPrabhaVani Kumkum Logo Zoom-Out Intro
 */
function renderIntroSegment(
  ctx: CanvasRenderingContext2D,
  localTime: number,
  duration: number
) {
  const progress = clamp01(localTime / Math.max(0.1, duration));
  const zoomOutT = easeOutCubic(Math.min(1, localTime / Math.max(0.5, duration * 0.78)));
  const fadeTextT = easeOutCubic(clamp01((localTime - 0.18) / 0.65));

  // Rich kumkum radial background
  const bg = ctx.createRadialGradient(540, 760, 40, 540, 960, 1250);
  bg.addColorStop(0, "#9E2A1B");
  bg.addColorStop(0.5, "#6D1B11");
  bg.addColorStop(1, "#2B0804");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

  drawOrnamentalBorder(ctx, "#E6BF6B", "rgba(242, 209, 138, 0.38)");

  // Subtle top sacred tagline
  ctx.save();
  ctx.globalAlpha = fadeTextT;
  ctx.fillStyle = "#F2D18A";
  ctx.font = `700 30px ${FONT_SANS}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("पावन दैनिक स्मरण", 540, 220);

  // Expanding golden halo ring around medallion
  const auraAlpha = 0.18 + 0.12 * Math.sin(progress * Math.PI);
  const auraGrad = ctx.createRadialGradient(540, 620, 80, 540, 620, 320);
  auraGrad.addColorStop(0, `rgba(242, 209, 138, ${auraAlpha})`);
  auraGrad.addColorStop(1, "rgba(242, 209, 138, 0)");
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(540, 620, 320, 0, Math.PI * 2);
  ctx.fill();

  // Logo zoom-out (starts larger at 1.24x and settles cleanly to 1.0x)
  const logoScale = 1.24 - 0.24 * zoomOutT;
  const medallionRadius = 152 * logoScale;
  drawBrandMedallion(ctx, 540, 620, medallionRadius);

  // Subtle outer dotted ring
  ctx.save();
  ctx.strokeStyle = "rgba(242, 209, 138, 0.6)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(540, 620, medallionRadius + 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Brand titles fade in gracefully
  const slideOffset = (1 - fadeTextT) * 26;
  ctx.fillStyle = "#FFF8EC";
  ctx.font = `700 84px ${FONT_SERIF}`;
  ctx.fillText("दिव्य प्रभा वाणी", 540, 945 + slideOffset);

  ctx.fillStyle = "#F2D18A";
  ctx.font = `700 44px ${FONT_SANS}`;
  ctx.fillText("DivyaPrabhaVani", 540, 1025 + slideOffset);

  // Brass divider with central bindu
  ctx.strokeStyle = "rgba(242, 209, 138, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(270, 1102);
  ctx.lineTo(810, 1102);
  ctx.stroke();
  ctx.fillStyle = "#F2D18A";
  ctx.beginPath();
  ctx.arc(540, 1102, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FAF0DC";
  ctx.font = `600 36px ${FONT_SANS}`;
  ctx.fillText("श्रद्धा, शुद्ध पाठ एवं सनातन ज्ञान का मंच", 540, 1185 + slideOffset * 0.5);

  // Pill badge
  ctx.strokeStyle = "#E6BF6B";
  ctx.fillStyle = "rgba(35, 6, 3, 0.45)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 245, 1255, 590, 74, 37);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFF6E3";
  ctx.font = `600 28px ${FONT_SANS}`;
  ctx.fillText("निर्मल  •  विज्ञापन-मुक्त  •  निःशुल्क", 540, 1292);

  // Website link footer
  ctx.fillStyle = "#F2D18A";
  ctx.font = `700 34px ${FONT_SANS}`;
  ctx.fillText("divyaprabhavani.com", 540, 1690);
  ctx.restore();
}

/**
 * Light Website Watermark Overlay shown during Main Content Segment
 */
function renderMainWatermark(
  ctx: CanvasRenderingContext2D,
  position: "bottom" | "top",
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const pillW = 630;
  const pillH = 74;
  const pillX = (VIDEO_W - pillW) / 2;
  const pillY = position === "top" ? 96 : VIDEO_H - 134;

  ctx.fillStyle = "rgba(56, 12, 7, 0.84)";
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 37);
  ctx.fill();

  ctx.strokeStyle = "rgba(242, 209, 138, 0.72)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Small Om medallion on left of pill
  drawBrandMedallion(ctx, pillX + 44, pillY + pillH / 2, 23);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFF8EC";
  ctx.font = `700 26px ${FONT_SANS}`;
  ctx.fillText("divyaprabhavani.com", pillX + 82, pillY + pillH / 2 - 1);

  ctx.textAlign = "right";
  ctx.fillStyle = "#F2D18A";
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText("दिव्य प्रभा वाणी", pillX + pillW - 28, pillY + pillH / 2 - 1);
  ctx.restore();
}

/**
 * Segment 2: Main 10s Content (Page Shloka Card OR Uploaded Photo OR Uploaded Video)
 */
function renderMainSegment(
  ctx: CanvasRenderingContext2D,
  config: ShortVideoConfig,
  localTime: number,
  duration: number,
  media: {
    pageImage: HTMLImageElement | null;
    uploadedPhoto: HTMLImageElement | null;
    uploadedVideo: HTMLVideoElement | null;
  }
) {
  const progress = clamp01(localTime / Math.max(0.1, duration));
  const theme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES["pothi-cream"];
  const kenBurnsZoom = 1.0 + 0.06 * progress;

  if (config.mode === "video" && media.uploadedVideo && media.uploadedVideo.readyState >= 2) {
    // Rich dark kumkum backdrop for contain fit + crisp rendered video
    const bg = ctx.createRadialGradient(540, 960, 80, 540, 960, 1200);
    bg.addColorStop(0, "#3A0D08");
    bg.addColorStop(1, "#180503");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

    drawCoverImage(
      ctx,
      media.uploadedVideo,
      media.uploadedVideo.videoWidth || VIDEO_W,
      media.uploadedVideo.videoHeight || VIDEO_H,
      0,
      0,
      VIDEO_W,
      VIDEO_H,
      1,
      config.videoFit
    );

    if (config.showTextOnUploadedMedia && (config.title || config.verseText)) {
      renderUploadedMediaCaptionCard(ctx, config, theme);
    }
    renderMainWatermark(ctx, config.watermarkPosition, 0.96);
    return;
  }

  if (config.mode === "photo" && media.uploadedPhoto) {
    const bg = ctx.createRadialGradient(540, 960, 80, 540, 960, 1200);
    bg.addColorStop(0, "#3A0D08");
    bg.addColorStop(1, "#180503");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

    drawCoverImage(
      ctx,
      media.uploadedPhoto,
      media.uploadedPhoto.naturalWidth || VIDEO_W,
      media.uploadedPhoto.naturalHeight || VIDEO_H,
      0,
      0,
      VIDEO_W,
      VIDEO_H,
      kenBurnsZoom,
      config.videoFit
    );

    if (config.showTextOnUploadedMedia && (config.title || config.verseText)) {
      renderUploadedMediaCaptionCard(ctx, config, theme);
    }
    renderMainWatermark(ctx, config.watermarkPosition, 0.96);
    return;
  }

  // Default Mode: Website Page / Daily Verse Short
  const bg = ctx.createRadialGradient(540, 760, 60, 540, 960, 1300);
  bg.addColorStop(0, theme.bgCenter);
  bg.addColorStop(0.55, theme.bgMid);
  bg.addColorStop(1, theme.bgEdge);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

  drawOrnamentalBorder(ctx, theme.outerBorder, theme.innerBorder);

  // Header strip
  drawBrandMedallion(ctx, 132, 162, 40);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.headerTitle;
  ctx.font = `700 34px ${FONT_SERIF}`;
  ctx.fillText("दिव्य प्रभा वाणी", 190, 148);
  ctx.fillStyle = theme.headerSubtitle;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText("DivyaPrabhaVani", 190, 184);

  // Section badge on right
  ctx.save();
  const secLabel = config.sectionLabel || "अरुणोदय पाठ";
  ctx.font = `700 24px ${FONT_SANS}`;
  const secW = Math.min(360, ctx.measureText(secLabel).width + 78);
  ctx.fillStyle = theme.adFreeBg;
  ctx.strokeStyle = theme.adFreeBorder;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, VIDEO_W - 92 - secW, 132, secW, 60, 30);
  ctx.fill();
  ctx.stroke();
  drawSectionSymbol(ctx, config.sectionKind, VIDEO_W - 92 - secW + 30, 162, 15, theme.sectionIcon);
  ctx.fillStyle = theme.adFreeText;
  ctx.textAlign = "left";
  ctx.fillText(secLabel, VIDEO_W - 92 - secW + 56, 163);
  ctx.restore();

  // Divider
  ctx.strokeStyle = theme.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 232);
  ctx.lineTo(VIDEO_W - 92, 232);
  ctx.stroke();

  // Title + Part Label + Subtitle
  let yCursor = 296;
  ctx.textAlign = "center";
  ctx.fillStyle = theme.mainTitle;
  ctx.font = `700 54px ${FONT_SERIF}`;
  const titleLines = wrapTextLines(ctx, config.title || "पावन पाठ", 860, 2);
  for (const line of titleLines) {
    ctx.fillText(line, 540, yCursor);
    yCursor += 66;
  }

  if (config.partLabel) {
    ctx.fillStyle = theme.dayBadgeBg;
    ctx.strokeStyle = theme.dayBadgeBorder;
    ctx.lineWidth = 2;
    ctx.font = `700 26px ${FONT_SANS}`;
    const partW = Math.min(720, ctx.measureText(config.partLabel).width + 56);
    drawRoundedRect(ctx, 540 - partW / 2, yCursor - 10, partW, 48, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.dayBadgeText;
    ctx.fillText(config.partLabel, 540, yCursor + 15);
    yCursor += 66;
  } else if (config.subtitle) {
    ctx.fillStyle = theme.mainSubtitle;
    ctx.font = `500 26px ${FONT_SANS}`;
    const subLines = wrapTextLines(ctx, config.subtitle, 840, 2);
    for (const s of subLines) {
      ctx.fillText(s, 540, yCursor + 8);
      yCursor += 36;
    }
    yCursor += 18;
  }

  // Optional temple / page photo with gentle zoom if provided
  let cardTop = Math.max(yCursor + 18, 450);
  if (media.pageImage) {
    const imgH = 380;
    const imgW = 860;
    const imgX = (VIDEO_W - imgW) / 2;
    ctx.save();
    drawRoundedRect(ctx, imgX, cardTop, imgW, imgH, 28);
    ctx.clip();
    drawCoverImage(
      ctx,
      media.pageImage,
      media.pageImage.naturalWidth || imgW,
      media.pageImage.naturalHeight || imgH,
      imgX,
      cardTop,
      imgW,
      imgH,
      kenBurnsZoom,
      "cover"
    );
    ctx.restore();
    ctx.strokeStyle = theme.outerBorder;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, imgX, cardTop, imgW, imgH, 28);
    ctx.stroke();
    cardTop += imgH + 34;
  }

  // Main Shloka / Content Card
  const cardBottom = VIDEO_H - 180;
  const cardH = Math.max(460, cardBottom - cardTop);
  const cardX = 88;
  const cardW = VIDEO_W - 176;

  ctx.save();
  ctx.fillStyle = theme.cardBg;
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardTop, cardW, cardH, 34);
  ctx.fill();
  ctx.stroke();

  // Top gold accent rule inside card
  ctx.fillStyle = theme.cardAccentBar;
  drawRoundedRect(ctx, cardX + 180, cardTop + 24, cardW - 360, 5, 3);
  ctx.fill();

  // Verse text fade/slide gently with progress
  const textFade = easeOutCubic(Math.min(1, localTime / 0.55));
  ctx.globalAlpha = textFade;

  const verseSource = config.verseText?.trim() || config.meaningText?.trim() || config.title;
  const innerMaxW = cardW - 96;
  const verseFontSize = verseSource.length > 220 ? 36 : verseSource.length > 130 ? 42 : 48;
  ctx.font = `700 ${verseFontSize}px ${FONT_SERIF}`;
  const verseLines = wrapTextLines(ctx, verseSource, innerMaxW, 8);

  const hasMeaning =
    Boolean(config.meaningText?.trim()) &&
    config.meaningText.trim() !== verseSource &&
    verseLines.length <= 6;

  let meaningLines: string[] = [];
  if (hasMeaning) {
    ctx.font = `500 28px ${FONT_SANS}`;
    meaningLines = wrapTextLines(ctx, config.meaningText.trim(), innerMaxW, 4);
  }

  const verseLineH = Math.round(verseFontSize * 1.46);
  const meaningLineH = 40;
  const totalBlockH =
    verseLines.length * verseLineH +
    (meaningLines.length > 0 ? 46 + meaningLines.length * meaningLineH : 0);

  let textY = cardTop + (cardH - totalBlockH) / 2 + verseFontSize * 0.45;
  ctx.textAlign = "center";
  ctx.fillStyle = theme.verseText;
  ctx.font = `700 ${verseFontSize}px ${FONT_SERIF}`;
  for (const line of verseLines) {
    ctx.fillText(line, 540, textY);
    textY += verseLineH;
  }

  if (meaningLines.length > 0) {
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 160, textY + 4);
    ctx.lineTo(cardX + cardW - 160, textY + 4);
    ctx.stroke();

    textY += 36;
    ctx.fillStyle = theme.meaningText;
    ctx.font = `500 28px ${FONT_SANS}`;
    for (const mLine of meaningLines) {
      ctx.fillText(mLine, 540, textY);
      textY += meaningLineH;
    }
  }
  ctx.restore();

  renderMainWatermark(ctx, "bottom", 0.95);
}

function renderUploadedMediaCaptionCard(
  ctx: CanvasRenderingContext2D,
  config: ShortVideoConfig,
  theme: (typeof THEME_PALETTES)[PosterThemeId]
) {
  ctx.save();
  const boxW = 920;
  const boxX = (VIDEO_W - boxW) / 2;
  const boxY = config.watermarkPosition === "bottom" ? 1310 : 1220;
  const boxH = 380;

  ctx.fillStyle = "rgba(255, 250, 240, 0.92)";
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 30);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#8E281B";
  ctx.font = `700 38px ${FONT_SERIF}`;
  const titleLines = wrapTextLines(ctx, config.title, boxW - 72, 1);
  if (titleLines[0]) {
    ctx.fillText(titleLines[0], 540, boxY + 56);
  }

  ctx.fillStyle = "#241B15";
  const body = config.verseText?.trim() || config.meaningText?.trim() || "";
  ctx.font = `700 34px ${FONT_SERIF}`;
  const lines = wrapTextLines(ctx, body, boxW - 84, 5);
  let y = boxY + 132;
  for (const l of lines) {
    ctx.fillText(l, 540, y);
    y += 46;
  }
  ctx.restore();
}

/**
 * Segment 3: Subscribe, Follow, Share & Website CTA Outro
 */
function renderOutroSegment(
  ctx: CanvasRenderingContext2D,
  localTime: number,
  duration: number
) {
  const enterT = easeOutCubic(Math.min(1, localTime / 0.5));
  const scale = 1.03 - 0.03 * clamp01(localTime / Math.max(0.1, duration));

  const bg = ctx.createRadialGradient(540, 960, 80, 540, 960, 1280);
  bg.addColorStop(0, "#FFFDF9");
  bg.addColorStop(0.55, "#FAF6EE");
  bg.addColorStop(1, "#F1E5CF");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

  drawOrnamentalBorder(ctx, "#B28228", "#E3D5BC");

  ctx.save();
  ctx.translate(540, 960);
  ctx.scale(scale, scale);
  ctx.translate(-540, -960);
  ctx.globalAlpha = enterT;

  // Main Card
  ctx.fillStyle = "#FFFDF9";
  ctx.strokeStyle = "#DEC9A2";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 100, 195, 880, 1525, 38);
  ctx.fill();
  ctx.stroke();

  // Circular Official Emblem
  drawBrandMedallion(ctx, 540, 395, 118);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#8E281B";
  ctx.font = `700 74px ${FONT_SERIF}`;
  ctx.fillText("दिव्य प्रभा वाणी", 540, 598);

  ctx.fillStyle = "#7A6856";
  ctx.font = `700 34px ${FONT_SANS}`;
  ctx.fillText("DivyaPrabhaVani", 540, 662);

  // Divider
  ctx.strokeStyle = "#E3D5BC";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 718);
  ctx.lineTo(840, 718);
  ctx.stroke();

  // CTA Heading
  ctx.fillStyle = "#241B15";
  ctx.font = `800 42px ${FONT_SANS}`;
  ctx.fillText("कृपया चैनल से जुड़ें एवं साझा करें", 540, 796);

  ctx.fillStyle = "#8E281B";
  ctx.font = `700 30px ${FONT_SANS}`;
  ctx.fillText("Subscribe  •  Like  •  Follow  •  Share", 540, 854);

  // Social CTA Rows (pure geometric icons — zero emoji font issues)
  const rows = [
    {
      y: 928,
      kind: "yt" as const,
      label: "YouTube पर Subscribe करें",
      handle: "@DivyaPrabhaVaniOfficial",
    },
    {
      y: 1082,
      kind: "ig" as const,
      label: "Instagram पर Follow करें",
      handle: "@divyaprabhavani",
    },
    {
      y: 1236,
      kind: "fb" as const,
      label: "Facebook पेज से जुड़ें",
      handle: "दिव्य प्रभा वाणी (Divyaprabhavani)",
    },
  ];

  for (const row of rows) {
    ctx.fillStyle = "#FAF6EE";
    ctx.strokeStyle = "#DFC496";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 152, row.y, 776, 124, 26);
    ctx.fill();
    ctx.stroke();

    // Icon badge
    if (row.kind === "yt") {
      ctx.fillStyle = "#8E281B";
      drawRoundedRect(ctx, 186, row.y + 35, 74, 54, 14);
      ctx.fill();
      ctx.fillStyle = "#FAF6EE";
      ctx.beginPath();
      ctx.moveTo(215, row.y + 48);
      ctx.lineTo(215, row.y + 76);
      ctx.lineTo(239, row.y + 62);
      ctx.closePath();
      ctx.fill();
    } else if (row.kind === "ig") {
      ctx.strokeStyle = "#8E281B";
      ctx.lineWidth = 5;
      drawRoundedRect(ctx, 192, row.y + 31, 62, 62, 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(223, row.y + 62, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#8E281B";
      ctx.beginPath();
      ctx.arc(240, row.y + 45, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#8E281B";
      drawRoundedRect(ctx, 192, row.y + 31, 62, 62, 18);
      ctx.fill();
      ctx.fillStyle = "#FAF6EE";
      ctx.textAlign = "center";
      ctx.font = `800 48px ${FONT_SANS}`;
      ctx.fillText("f", 223, row.y + 65);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#7A6856";
    ctx.font = `700 24px ${FONT_SANS}`;
    ctx.fillText(row.label, 290, row.y + 44);

    ctx.fillStyle = "#241B15";
    ctx.font = `700 32px ${FONT_SANS}`;
    ctx.fillText(row.handle, 290, row.y + 84);
  }

  // Primary Website Pill
  ctx.fillStyle = "#8E281B";
  ctx.strokeStyle = "#F2D18A";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 152, 1404, 776, 138, 30);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#FAF6EE";
  ctx.font = `800 42px ${FONT_SANS}`;
  ctx.fillText("divyaprabhavani.com", 540, 1458);

  ctx.fillStyle = "#F2D18A";
  ctx.font = `600 25px ${FONT_SANS}`;
  ctx.fillText("संपूर्ण शुद्ध पाठ एवं अर्थ निःशुल्क पढ़ें (विज्ञापन-मुक्त)", 540, 1506);

  // Footer
  ctx.fillStyle = "#7A6856";
  ctx.font = `600 25px ${FONT_SANS}`;
  ctx.fillText("हर दिन सुबह व साँझ नए आध्यात्मिक पाठ के लिए जुड़ें", 540, 1630);
  ctx.restore();
}

export function getTotalTimelineDuration(config: ShortVideoConfig): number {
  const overlap = Math.min(config.transitionSec, 0.7);
  return Math.max(
    4,
    config.introDurationSec + config.mainDurationSec + config.outroDurationSec - overlap * 2
  );
}

/**
 * Renders any timestamp t (seconds) across Intro -> Main -> Outro with smooth crossfades.
 */
export function renderVideoFrameAtTime(
  ctx: CanvasRenderingContext2D,
  config: ShortVideoConfig,
  t: number,
  media: {
    pageImage: HTMLImageElement | null;
    uploadedPhoto: HTMLImageElement | null;
    uploadedVideo: HTMLVideoElement | null;
  }
) {
  const overlap = Math.min(config.transitionSec, 0.7);
  const introEnd = config.introDurationSec;
  const mainStart = Math.max(0, introEnd - overlap);
  const mainEnd = mainStart + config.mainDurationSec;
  const outroStart = Math.max(mainStart, mainEnd - overlap);

  ctx.clearRect(0, 0, VIDEO_W, VIDEO_H);

  if (t < mainStart) {
    renderIntroSegment(ctx, t, config.introDurationSec);
  } else if (t < introEnd && overlap > 0.01) {
    const fade = clamp01((t - mainStart) / overlap);
    renderIntroSegment(ctx, t, config.introDurationSec);
    ctx.save();
    ctx.globalAlpha = fade;
    renderMainSegment(ctx, config, t - mainStart, config.mainDurationSec, media);
    ctx.restore();
  } else if (t < outroStart) {
    renderMainSegment(ctx, config, t - mainStart, config.mainDurationSec, media);
  } else if (t < mainEnd && overlap > 0.01) {
    const fade = clamp01((t - outroStart) / overlap);
    renderMainSegment(ctx, config, t - mainStart, config.mainDurationSec, media);
    ctx.save();
    ctx.globalAlpha = fade;
    renderOutroSegment(ctx, t - outroStart, config.outroDurationSec);
    ctx.restore();
  } else {
    renderOutroSegment(ctx, t - outroStart, config.outroDurationSec);
  }
}

export async function preloadVideoMedia(config: ShortVideoConfig): Promise<{
  pageImage: HTMLImageElement | null;
  uploadedPhoto: HTMLImageElement | null;
  uploadedVideo: HTMLVideoElement | null;
}> {
  let pageImage: HTMLImageElement | null = null;
  let uploadedPhoto: HTMLImageElement | null = null;
  let uploadedVideo: HTMLVideoElement | null = null;

  if (config.mode === "page" && config.optionalPagePhotoUrl) {
    const loaded = await loadImageSafe(config.optionalPagePhotoUrl);
    pageImage = loaded.img;
  }
  if (config.mode === "photo" && config.uploadedPhotoUrl) {
    const loaded = await loadImageSafe(config.uploadedPhotoUrl);
    uploadedPhoto = loaded.img;
  }
  if (config.mode === "video" && config.uploadedVideoUrl) {
    uploadedVideo = await loadVideoElement(config.uploadedVideoUrl);
  }
  return { pageImage, uploadedPhoto, uploadedVideo };
}

function loadVideoElement(url: string): Promise<HTMLVideoElement | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.preload = "auto";
    video.playsInline = true;
    video.muted = true;
    const onDone = () => {
      video.removeEventListener("loadeddata", onDone);
      video.removeEventListener("error", onErr);
      resolve(video);
    };
    const onErr = () => {
      video.removeEventListener("loadeddata", onDone);
      video.removeEventListener("error", onErr);
      resolve(null);
    };
    video.addEventListener("loadeddata", onDone);
    video.addEventListener("error", onErr);
    video.src = url;
    video.load();
  });
}

function renderSynthBuffer(
  audioCtx: AudioContext,
  preset: VideoAudioPresetId,
  totalSec: number,
  introSec: number,
  outroStartSec: number
): AudioBuffer | null {
  if (preset === "silent") return null;
  const sr = audioCtx.sampleRate;
  const length = Math.ceil(totalSec * sr);
  const buffer = audioCtx.createBuffer(2, length, sr);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    // Soft global envelope
    const globalIn = Math.min(1, t / 0.2);
    const globalOut = Math.min(1, Math.max(0, totalSec - t) / 0.45);
    let sample = 0;

    // Gentle Sa-Pa Tanpura resonance throughout
    const sa = Math.sin(2 * Math.PI * 130.81 * t) * 0.14;
    const sa2 = Math.sin(2 * Math.PI * 261.63 * t) * 0.08;
    const pa = Math.sin(2 * Math.PI * 196.0 * t) * 0.08;
    sample += (sa + sa2 + pa) * (preset === "tanpura-calm" ? 1.0 : 0.72);

    if (preset === "bell-drone") {
      // Intro temple bell strike at t = 0.08s
      if (t >= 0.08 && t <= introSec + 1.2) {
        const dt = t - 0.08;
        const env = Math.min(1, dt / 0.015) * Math.exp(-dt * 1.45);
        const bell =
          Math.sin(2 * Math.PI * 523.25 * dt) * 0.34 +
          Math.sin(2 * Math.PI * 1046.5 * dt) * 0.16 * Math.exp(-dt * 1.9) +
          Math.sin(2 * Math.PI * 1567.98 * dt) * 0.09 * Math.exp(-dt * 2.5);
        sample += bell * env;
      }

      // Gentle Outro temple bell chime when CTA appears
      if (t >= outroStartSec) {
        const dt = t - outroStartSec;
        const env = Math.min(1, dt / 0.02) * Math.exp(-dt * 1.35);
        const bell =
          Math.sin(2 * Math.PI * 587.33 * dt) * 0.28 +
          Math.sin(2 * Math.PI * 1174.66 * dt) * 0.12 * Math.exp(-dt * 2.0);
        sample += bell * env;
      }
    }

    const clamped = Math.max(-0.92, Math.min(0.92, sample * globalIn * globalOut));
    left[i] = clamped;
    right[i] = clamped;
  }

  return buffer;
}

export function pickSupportedVideoMimeType(): {
  mimeType: string;
  extension: "mp4" | "webm";
} {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "video/webm", extension: "webm" };
  }
  const candidates: Array<{ mimeType: string; extension: "mp4" | "webm" }> = [
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
    { mimeType: "video/mp4;codecs=avc1,mp4a", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8,opus", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  for (const cand of candidates) {
    if (MediaRecorder.isTypeSupported(cand.mimeType)) {
      return cand;
    }
  }
  return { mimeType: "video/webm", extension: "webm" };
}

/**
 * Records full 1080x1920 Portrait Video + Audio into an immediately downloadable Blob.
 */
export async function exportShortVideo(
  config: ShortVideoConfig,
  onProgress?: (progress: VideoExportProgress) => void,
  signal?: AbortSignal
): Promise<VideoExportResult> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed
    }
  }

  const totalSec = getTotalTimelineDuration(config);
  const overlap = Math.min(config.transitionSec, 0.7);
  const mainStart = Math.max(0, config.introDurationSec - overlap);
  const outroStart = Math.max(mainStart, mainStart + config.mainDurationSec - overlap);

  onProgress?.({ phase: "preparing", percent: 4, elapsedSec: 0, totalSec });
  const media = await preloadVideoMedia(config);

  const canvas = document.createElement("canvas");
  canvas.width = VIDEO_W;
  canvas.height = VIDEO_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context उपलब्ध नहीं है।");
  }

  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  const stopCallbacks: Array<() => void> = [];

  try {
    // 1. Built-in devotional bell/drone synth
    const synthBuf = renderSynthBuffer(
      audioCtx,
      config.audioPreset,
      totalSec,
      config.introDurationSec,
      outroStart
    );
    if (synthBuf) {
      const synthSrc = audioCtx.createBufferSource();
      synthSrc.buffer = synthBuf;
      synthSrc.connect(dest);
      synthSrc.start(audioCtx.currentTime);
      stopCallbacks.push(() => {
        try {
          synthSrc.stop();
        } catch {
          // already stopped
        }
      });
    }

    // 2. Optional user uploaded audio file
    if (config.uploadedAudioUrl) {
      try {
        const resp = await fetch(config.uploadedAudioUrl);
        const arr = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arr);
        const userAudioSrc = audioCtx.createBufferSource();
        userAudioSrc.buffer = decoded;
        userAudioSrc.loop = decoded.duration < config.mainDurationSec;

        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.88, audioCtx.currentTime + mainStart + 0.35);
        gainNode.gain.setValueAtTime(0.88, audioCtx.currentTime + Math.max(mainStart, outroStart - 0.3));
        gainNode.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + totalSec);

        userAudioSrc.connect(gainNode);
        gainNode.connect(dest);
        userAudioSrc.start(audioCtx.currentTime + Math.max(0, mainStart - 0.1));
        stopCallbacks.push(() => {
          try {
            userAudioSrc.stop();
          } catch {
            // already stopped
          }
        });
      } catch {
        // Ignore broken optional audio track
      }
    }

    // 3. Optional uploaded video element playback & audio routing
    if (config.mode === "video" && media.uploadedVideo) {
      const vid = media.uploadedVideo;
      vid.currentTime = 0;
      vid.loop = true;
      vid.muted = !config.useUploadedVideoAudio;
      if (config.useUploadedVideoAudio) {
        try {
          const vidNode = audioCtx.createMediaElementSource(vid);
          const vGain = audioCtx.createGain();
          vGain.gain.setValueAtTime(0, audioCtx.currentTime);
          vGain.gain.linearRampToValueAtTime(0.9, audioCtx.currentTime + mainStart + 0.25);
          vGain.gain.setValueAtTime(0.9, audioCtx.currentTime + outroStart);
          vGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + outroStart + 0.35);
          vidNode.connect(vGain);
          vGain.connect(dest);
        } catch {
          // If media source capture isn't possible, continue silently
        }
      }
    }

    const canvasStream = canvas.captureStream(VIDEO_FPS);
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...dest.stream.getAudioTracks(),
    ]);

    const { mimeType, extension } = pickSupportedVideoMimeType();
    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: 5_000_000,
      audioBitsPerSecond: 128_000,
    });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const recordedPromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = () => reject(new Error("वीडियो रिकॉर्डिंग विफल रही।"));
    });

    recorder.start(250);
    const startMs = performance.now();
    let videoStarted = false;

    await new Promise<void>((resolve, reject) => {
      let rafId = 0;

      const finish = () => {
        cancelAnimationFrame(rafId);
        resolve();
      };

      const step = () => {
        if (signal?.aborted) {
          cancelAnimationFrame(rafId);
          reject(new Error("वीडियो निर्माण रद्द किया गया।"));
          return;
        }
        const elapsedSec = (performance.now() - startMs) / 1000;

        if (config.mode === "video" && media.uploadedVideo && !videoStarted && elapsedSec >= mainStart) {
          videoStarted = true;
          media.uploadedVideo.currentTime = 0;
          media.uploadedVideo.play().catch(() => {});
        }

        const clampedT = Math.min(totalSec, elapsedSec);
        renderVideoFrameAtTime(ctx, config, clampedT, media);

        onProgress?.({
          phase: "recording",
          percent: Math.min(96, Math.round(5 + (clampedT / totalSec) * 91)),
          elapsedSec: clampedT,
          totalSec,
        });

        if (elapsedSec >= totalSec) {
          finish();
          return;
        }
        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    });

    onProgress?.({ phase: "finalizing", percent: 98, elapsedSec: totalSec, totalSec });
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
    const blob = await recordedPromise;
    return { blob, mimeType, extension, durationSec: totalSec };
  } finally {
    for (const stop of stopCallbacks) stop();
    if (media.uploadedVideo) {
      media.uploadedVideo.pause();
    }
    await audioCtx.close().catch(() => {});
  }
}

/**
 * Plays synthesized Web Audio preview track during live canvas preview (separate from export).
 */
export function startLivePreviewAudio(config: ShortVideoConfig): { stop: () => void } {
  if (typeof window === "undefined") return { stop: () => {} };
  const totalSec = getTotalTimelineDuration(config);
  const overlap = Math.min(config.transitionSec, 0.7);
  const mainStart = Math.max(0, config.introDurationSec - overlap);
  const outroStart = Math.max(mainStart, mainStart + config.mainDurationSec - overlap);

  const audioCtx = new AudioContext();
  const stoppers: Array<() => void> = [];

  const synthBuf = renderSynthBuffer(
    audioCtx,
    config.audioPreset,
    totalSec,
    config.introDurationSec,
    outroStart
  );
  if (synthBuf) {
    const src = audioCtx.createBufferSource();
    src.buffer = synthBuf;
    src.connect(audioCtx.destination);
    src.start(audioCtx.currentTime);
    stoppers.push(() => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
  }

  if (config.uploadedAudioUrl) {
    fetch(config.uploadedAudioUrl)
      .then((r) => r.arrayBuffer())
      .then((arr) => audioCtx.decodeAudioData(arr))
      .then((decoded) => {
        if (audioCtx.state === "closed") return;
        const src = audioCtx.createBufferSource();
        src.buffer = decoded;
        src.loop = decoded.duration < config.mainDurationSec;
        const gain = audioCtx.createGain();
        gain.gain.value = 0.85;
        src.connect(gain);
        gain.connect(audioCtx.destination);
        const waitOffset = Math.max(0, mainStart);
        src.start(audioCtx.currentTime + waitOffset);
        stoppers.push(() => {
          try {
            src.stop();
          } catch {
            // ignore
          }
        });
      })
      .catch(() => {});
  }

  return {
    stop: () => {
      for (const s of stoppers) s();
      audioCtx.close().catch(() => {});
    },
  };
}
