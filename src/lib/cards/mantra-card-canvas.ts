import QRCode from "qrcode";
import { getHinduTithiForDate } from "@/lib/cards/hindu-panchang";

export type CardLang = "mr" | "hi";

export interface MantraCardItem {
  id: string | number;
  type?: "mantra" | "deity" | "festival";
  theme?: string;
  slot?: number;
  badge_hi?: string;
  badge_mr?: string;
  title_hi?: string;
  title_mr?: string;
  deitySymbol?: string;
  original: string;
  original_mr?: string;
  original_hi?: string;
  meaning_hi: string;
  meaning_mr: string;
  reflection_hi?: string;
  reflection_mr?: string;
  source_hi?: string;
  source_mr?: string;
  publicImageUrl?: string;
}

export interface DayScheduleEntry {
  date: string;
  weekdayIndex: number;
  weekday_mr: string;
  weekday_hi: string;
  tithi_mr: string;
  tithi_hi: string;
  mode: string;
  modeLabel_mr: string;
  modeLabel_hi: string;
  summary?: string;
  cards: MantraCardItem[];
}

export interface CardScheduleFile {
  version: number;
  generatedAt: string;
  timezone: string;
  readyMonths: string[];
  byDate: Record<string, DayScheduleEntry>;
  evergreenFallback: {
    mantras: MantraCardItem[];
    weekdayDeities: {
      mon: MantraCardItem;
      tue_sat: MantraCardItem;
      wed: MantraCardItem;
    };
  };
}

interface CardThemePalette {
  bgTop: string;
  bgMid: string;
  bgBot: string;
  borderOuter: string;
  borderInner: string;
  badgeBg: string;
  badgeText: string;
  titleInk: string;
  bodyInk: string;
  mutedInk: string;
  nameBg: string;
  nameInk: string;
  footerBg: string;
  footerText: string;
  accentGlow: string;
  isDark?: boolean;
}

export const CARD_THEMES: Record<string, CardThemePalette> = {
  saffron: {
    bgTop: "#FFF8EA",
    bgMid: "#FCECD0",
    bgBot: "#F5D9AE",
    borderOuter: "#B28228",
    borderInner: "#8E281B",
    badgeBg: "#8E281B",
    badgeText: "#FFFDF8",
    titleInk: "#7A1F14",
    bodyInk: "#241B15",
    mutedInk: "#5C4B3C",
    nameBg: "#F7E6E1",
    nameInk: "#7A1F14",
    footerBg: "#3A1C12",
    footerText: "#FAF0DC",
    accentGlow: "rgba(218, 150, 42, 0.22)",
  },
  sunrise: {
    bgTop: "#FFF6E5",
    bgMid: "#FDE2BA",
    bgBot: "#F7C992",
    borderOuter: "#C06C1E",
    borderInner: "#8E281B",
    badgeBg: "#B45309",
    badgeText: "#FFFDF8",
    titleInk: "#6F2110",
    bodyInk: "#261810",
    mutedInk: "#5E4230",
    nameBg: "#FFF3DC",
    nameInk: "#8E281B",
    footerBg: "#3B1E10",
    footerText: "#FFF1D6",
    accentGlow: "rgba(234, 128, 36, 0.25)",
  },
  lotus: {
    bgTop: "#FDF8F4",
    bgMid: "#F7E8DE",
    bgBot: "#EED3C5",
    borderOuter: "#9B4D42",
    borderInner: "#B28228",
    badgeBg: "#8E281B",
    badgeText: "#FFFDF8",
    titleInk: "#6D1E19",
    bodyInk: "#241917",
    mutedInk: "#5E4742",
    nameBg: "#FFF8F3",
    nameInk: "#7D201A",
    footerBg: "#3A1918",
    footerText: "#FBECE6",
    accentGlow: "rgba(186, 98, 88, 0.18)",
  },
  mahadev: {
    bgTop: "#F3F6FA",
    bgMid: "#E1E8F2",
    bgBot: "#CFD9EA",
    borderOuter: "#435A7B",
    borderInner: "#B28228",
    badgeBg: "#2B3F5C",
    badgeText: "#FFFFFF",
    titleInk: "#1F314A",
    bodyInk: "#1B2430",
    mutedInk: "#465569",
    nameBg: "#FFFFFF",
    nameInk: "#243752",
    footerBg: "#1B283B",
    footerText: "#EDF2FA",
    accentGlow: "rgba(92, 124, 173, 0.22)",
  },
  hanuman: {
    bgTop: "#FFF3E4",
    bgMid: "#FCD9B3",
    bgBot: "#F5B87B",
    borderOuter: "#B83B14",
    borderInner: "#D97706",
    badgeBg: "#B83B14",
    badgeText: "#FFFDF8",
    titleInk: "#7F1D1D",
    bodyInk: "#2A150E",
    mutedInk: "#633522",
    nameBg: "#FFF4E6",
    nameInk: "#9A2810",
    footerBg: "#451509",
    footerText: "#FFEEDB",
    accentGlow: "rgba(220, 75, 25, 0.25)",
  },
  ganapati: {
    bgTop: "#FFF5EC",
    bgMid: "#FADFD2",
    bgBot: "#F2C4B0",
    borderOuter: "#9B1C1C",
    borderInner: "#B28228",
    badgeBg: "#9B1C1C",
    badgeText: "#FFFDF8",
    titleInk: "#7B1515",
    bodyInk: "#281614",
    mutedInk: "#623D37",
    nameBg: "#FFF8F2",
    nameInk: "#8E1B1B",
    footerBg: "#421111",
    footerText: "#FCEAE2",
    accentGlow: "rgba(185, 42, 42, 0.20)",
  },
  festival_gold: {
    bgTop: "#FFF7DC",
    bgMid: "#FCE3A4",
    bgBot: "#F4C261",
    borderOuter: "#9A5B0A",
    borderInner: "#8E281B",
    badgeBg: "#8E281B",
    badgeText: "#FFFDF8",
    titleInk: "#6B240C",
    bodyInk: "#2B180B",
    mutedInk: "#5F3E20",
    nameBg: "#FFF9E8",
    nameInk: "#8E281B",
    footerBg: "#3F1B0C",
    footerText: "#FFF2CC",
    accentGlow: "rgba(217, 130, 12, 0.30)",
  },
  festival_royal: {
    bgTop: "#4B1514",
    bgMid: "#6D201A",
    bgBot: "#3A0F10",
    borderOuter: "#E2B45B",
    borderInner: "#F5D78E",
    badgeBg: "#E2B45B",
    badgeText: "#3A0F10",
    titleInk: "#FFE7A3",
    bodyInk: "#FFF7E6",
    mutedInk: "#F0D5B2",
    nameBg: "rgba(255, 245, 218, 0.14)",
    nameInk: "#FFE299",
    footerBg: "#240809",
    footerText: "#F7DDA2",
    accentGlow: "rgba(240, 190, 88, 0.24)",
    isDark: true,
  },
  festival_diya: {
    bgTop: "#FFF6EA",
    bgMid: "#F8DEC0",
    bgBot: "#EBB883",
    borderOuter: "#A14B18",
    borderInner: "#B28228",
    badgeBg: "#9A3412",
    badgeText: "#FFFDF8",
    titleInk: "#6C200E",
    bodyInk: "#28170F",
    mutedInk: "#5E3D2A",
    nameBg: "#FFF7ED",
    nameInk: "#8E281B",
    footerBg: "#3A180D",
    footerText: "#FDEBD6",
    accentGlow: "rgba(214, 114, 42, 0.24)",
  },
};

const QR_TARGET_URL =
  "https://divyaprabhavani.com/mantra-card?utm_source=whatsapp_card&utm_medium=qr";

const WEEKDAYS_MR = [
  "रविवार",
  "सोमवार",
  "मंगळवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];
const WEEKDAYS_HI = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];
const MONTHS_MR = [
  "जानेवारी",
  "फेब्रुवारी",
  "मार्च",
  "एप्रिल",
  "मे",
  "जून",
  "जुलै",
  "ऑगस्ट",
  "सप्टेंबर",
  "ऑक्टोबर",
  "नोव्हेंबर",
  "डिसेंबर",
];
const MONTHS_HI = [
  "जनवरी",
  "फ़रवरी",
  "मार्च",
  "अप्रैल",
  "मई",
  "जून",
  "जुलाई",
  "अगस्त",
  "सितंबर",
  "अक्टूबर",
  "नवंबर",
  "दिसंबर",
];

function toDevanagariDigits(num: number): string {
  const map = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  return String(num).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

/** Returns YYYY-MM-DD in IST (Asia/Kolkata) */
export function getTodayIstKey(now = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60_000);
    const y = ist.getFullYear();
    const m = String(ist.getMonth() + 1).padStart(2, "0");
    const d = String(ist.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
}

/** Looks up today's IST schedule entry, or computes a guaranteed evergreen 3-card bundle */
export function resolveDayBundle(
  schedule: CardScheduleFile,
  istDateKey = getTodayIstKey()
): DayScheduleEntry {
  const direct = schedule.byDate?.[istDateKey];
  if (direct && Array.isArray(direct.cards) && direct.cards.length > 0) {
    return direct;
  }

  const [yStr, mStr, dStr] = istDateKey.split("-");
  const year = Number(yStr) || 2027;
  const monthIdx = Math.max(0, Math.min(11, (Number(mStr) || 1) - 1));
  const dayNum = Number(dStr) || 1;
  const dateObj = new Date(Date.UTC(year, monthIdx, dayNum));
  const weekdayIndex = dateObj.getUTCDay();

  const startOfYear = Date.UTC(year, 0, 1);
  const dayOffset = Math.max(
    0,
    Math.floor((dateObj.getTime() - startOfYear) / 86_400_000)
  );

  const mantras = schedule.evergreenFallback.mantras;
  const total = mantras.length || 1;
  const pickMantra = (idx: number): MantraCardItem => {
    const m = mantras[((idx % total) + total) % total];
    return { ...m, type: "mantra" };
  };

  const { panchang_mr, panchang_hi } = getHinduTithiForDate(istDateKey);
  const tithi_mr = `${panchang_mr} • ${WEEKDAYS_MR[weekdayIndex]}, ${toDevanagariDigits(dayNum)} ${MONTHS_MR[monthIdx]} ${toDevanagariDigits(year)}`;
  const tithi_hi = `${panchang_hi} • ${WEEKDAYS_HI[weekdayIndex]}, ${dayNum} ${MONTHS_HI[monthIdx]} ${year}`;

  const deities = schedule.evergreenFallback.weekdayDeities;
  if (weekdayIndex === 1 && deities?.mon) {
    return {
      date: istDateKey,
      weekdayIndex,
      weekday_mr: WEEKDAYS_MR[weekdayIndex],
      weekday_hi: WEEKDAYS_HI[weekdayIndex],
      tithi_mr,
      tithi_hi,
      mode: "weekday_deity",
      modeLabel_mr: "🙏 सोमवार विशेष दर्शन + आजचे २ मंत्र",
      modeLabel_hi: "🙏 सोमवार विशेष दर्शन + आज के २ मंत्र",
      cards: [
        { ...deities.mon, type: "deity", publicImageUrl: "/images/cards/bhagwan-shiv.jpg" },
        pickMantra(dayOffset),
        pickMantra(dayOffset + 1),
      ],
    };
  }
  if ((weekdayIndex === 2 || weekdayIndex === 6) && deities?.tue_sat) {
    return {
      date: istDateKey,
      weekdayIndex,
      weekday_mr: WEEKDAYS_MR[weekdayIndex],
      weekday_hi: WEEKDAYS_HI[weekdayIndex],
      tithi_mr,
      tithi_hi,
      mode: "weekday_deity",
      modeLabel_mr: `🙏 ${WEEKDAYS_MR[weekdayIndex]} विशेष दर्शन + आजचे २ मंत्र`,
      modeLabel_hi: `🙏 ${WEEKDAYS_HI[weekdayIndex]} विशेष दर्शन + आज के २ मंत्र`,
      cards: [
        { ...deities.tue_sat, type: "deity", publicImageUrl: "/images/cards/shri-hanuman.jpg" },
        pickMantra(dayOffset),
        pickMantra(dayOffset + 1),
      ],
    };
  }
  if (weekdayIndex === 3 && deities?.wed) {
    return {
      date: istDateKey,
      weekdayIndex,
      weekday_mr: WEEKDAYS_MR[weekdayIndex],
      weekday_hi: WEEKDAYS_HI[weekdayIndex],
      tithi_mr,
      tithi_hi,
      mode: "weekday_deity",
      modeLabel_mr: "🙏 बुधवार विशेष दर्शन + आजचे २ मंत्र",
      modeLabel_hi: "🙏 बुधवार विशेष दर्शन + आज के २ मंत्र",
      cards: [
        { ...deities.wed, type: "deity", publicImageUrl: "/images/cards/shri-ganesh.jpg" },
        pickMantra(dayOffset),
        pickMantra(dayOffset + 1),
      ],
    };
  }

  return {
    date: istDateKey,
    weekdayIndex,
    weekday_mr: WEEKDAYS_MR[weekdayIndex],
    weekday_hi: WEEKDAYS_HI[weekdayIndex],
    tithi_mr,
    tithi_hi,
    mode: "mantras_3",
    modeLabel_mr: "🪔 आजसाठी मंत्र",
    modeLabel_hi: "🪔 आज के लिए मंत्र",
    cards: [
      pickMantra(dayOffset),
      pickMantra(dayOffset + 1),
      pickMantra(dayOffset + 2),
    ],
  };
}

// Image cache for smooth instant re-renders while typing user name
const imageCache = new Map<string, HTMLImageElement | null>();

function loadImageSafe(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return Promise.resolve(imageCache.get(src) ?? null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      imageCache.set(src, null);
      resolve(null);
    };
    img.src = src;
  });
}

let cachedQrImg: HTMLImageElement | null = null;
async function getScannableQrImage(): Promise<HTMLImageElement | null> {
  if (cachedQrImg) return cachedQrImg;
  try {
    const dataUrl = await QRCode.toDataURL(QR_TARGET_URL, {
      width: 120,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#241B15", light: "#FFFDF8" },
    });
    const img = await loadImageSafe(dataUrl);
    if (img) cachedQrImg = img;
    return img;
  } catch {
    return null;
  }
}

function wrapDevanagariLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = String(text || "").split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTempleFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: CardThemePalette
) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, t.bgTop);
  grad.addColorStop(0.55, t.bgMid);
  grad.addColorStop(1, t.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 520);
  glow.addColorStop(0, t.accentGlow);
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = t.borderOuter;
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = t.borderInner;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.save();
  ctx.strokeStyle = t.borderOuter;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(110, 128);
  ctx.quadraticCurveTo(W / 2, 62, W - 110, 128);
  ctx.stroke();
  ctx.restore();

  const corners: [number, number][] = [
    [48, 48],
    [W - 48, 48],
    [48, H - 48],
    [W - 48, H - 48],
  ];
  ctx.fillStyle = t.borderOuter;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 11, cy);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 11, cy);
    ctx.closePath();
    ctx.fill();
  }
}

export interface RenderMantraCardOptions {
  lang: CardLang;
  card: MantraCardItem;
  tithi: string;
  userName: string;
}

/** Renders the 1080×1350 Portrait WhatsApp Card onto an HTML5 <canvas> */
export async function renderMantraCard(
  canvas: HTMLCanvasElement,
  options: RenderMantraCardOptions
): Promise<void> {
  if (!canvas) return;
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const lang: CardLang = options.lang === "mr" ? "mr" : "hi";
  const card = options.card;
  const tithi = options.tithi || "";
  const rawName = (options.userName || "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 48);
  const theme = CARD_THEMES[card.theme || "saffron"] || CARD_THEMES.saffron;
  const cardType = card.type || "mantra";

  const [artImg, qrImg] = await Promise.all([
    cardType !== "mantra" ? loadImageSafe(card.publicImageUrl) : Promise.resolve(null),
    getScannableQrImage(),
  ]);

  // 1. Frame & Atmosphere
  drawTempleFrame(ctx, W, H, theme);

  // 2. Top Tithi + Date Strip
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.mutedInk;
  ctx.font = '600 26px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
  ctx.fillText(`✦  ${tithi}  ✦`, W / 2, 118);

  // 3. Top Badge Pill
  const badgeText =
    cardType === "mantra"
      ? lang === "mr"
        ? "🪔  आजचा मंत्र"
        : "🪔  आज का मंत्र"
      : (lang === "mr" ? card.badge_mr : card.badge_hi) ||
        (lang === "mr" ? "🪔  शुभेच्छा" : "🪔  शुभकामनाएँ");

  ctx.font = '700 30px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
  const badgeW = Math.min(W - 180, ctx.measureText(badgeText).width + 84);
  const badgeH = 62;
  const badgeX = (W - badgeW) / 2;
  const badgeY = 166;

  ctx.fillStyle = theme.badgeBg;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 31);
  ctx.fill();

  ctx.fillStyle = theme.badgeText;
  ctx.fillText(badgeText, W / 2, badgeY + badgeH / 2 + 2);

  // 4. Vertical layout zone between top badge and personalization pill
  const footH = 114;
  const footY = H - 48 - footH; // 1188
  const pillW = W - 150;
  const pillX = (W - pillW) / 2;
  const pillH = rawName ? 116 : 72;
  const pillY = rawName ? footY - 56 - pillH : footY - 52 - pillH;

  let contentTopY = 264;
  if (cardType !== "mantra") {
    const medallionY = 318;
    const radius = artImg ? 74 : 48;
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, medallionY, radius, 0, Math.PI * 2);
    ctx.fillStyle = theme.isDark
      ? "rgba(255,230,170,0.14)"
      : "rgba(255,255,255,0.78)";
    ctx.fill();

    if (artImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, medallionY, radius - 4, 0, Math.PI * 2);
      ctx.clip();
      // Center-crop cover inside medallion
      const side = (radius - 4) * 2;
      const scale = Math.max(side / artImg.width, side / artImg.height);
      const dw = artImg.width * scale;
      const dh = artImg.height * scale;
      ctx.drawImage(artImg, W / 2 - dw / 2, medallionY - dh / 2, dw, dh);
      ctx.restore();
    } else {
      ctx.font = '50px "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(card.deitySymbol || "🪔", W / 2, medallionY + 4);
    }

    ctx.beginPath();
    ctx.arc(W / 2, medallionY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = theme.borderOuter;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    contentTopY = medallionY + radius + 24;
  }

  const contentBottomY = pillY - 34;
  const availableH = Math.max(320, contentBottomY - contentTopY);

  const meaningText = lang === "mr" ? card.meaning_mr : card.meaning_hi;
  const reflectionText = lang === "mr" ? card.reflection_mr : card.reflection_hi;
  const sourceText = lang === "mr" ? card.source_mr : card.source_hi;
  const originalText =
    (lang === "mr" ? card.original_mr : card.original_hi) || card.original;

  // 5. Bounded Auto-Fit Typography (0.88x to 1.20x)
  function measureLayout(scale: number) {
    const shlokaSize = Math.round(52 * scale);
    const meaningSize = Math.round(35 * scale);
    const refSize = Math.round(30 * scale);
    const sourceSize = Math.round(25 * scale);

    ctx!.font = `700 ${shlokaSize}px "Tiro Devanagari Hindi", "Kokila", Georgia, serif`;
    const shlokaLines = wrapDevanagariLines(ctx!, originalText, W - 170);
    const shlokaLH = Math.round(shlokaSize * 1.54);

    ctx!.font = `600 ${meaningSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    const meaningLines = wrapDevanagariLines(ctx!, meaningText, W - 180);
    const meaningLH = Math.round(meaningSize * 1.54);

    ctx!.font = `500 ${refSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    const refLines = reflectionText
      ? wrapDevanagariLines(ctx!, reflectionText, W - 196)
      : [];
    const refLH = Math.round(refSize * 1.52);

    const gapDividerTop = Math.round(22 * scale);
    const gapDividerBot = Math.round(44 * scale);
    const gapRefTop = refLines.length ? Math.round(22 * scale) : 0;
    const gapSourceTop = sourceText ? Math.round(24 * scale) : 0;
    const sourceH = sourceText ? Math.round(sourceSize * 1.3) : 0;

    const totalH =
      shlokaLines.length * shlokaLH +
      gapDividerTop +
      gapDividerBot +
      meaningLines.length * meaningLH +
      gapRefTop +
      refLines.length * refLH +
      gapSourceTop +
      sourceH;

    return {
      shlokaSize,
      meaningSize,
      refSize,
      sourceSize,
      shlokaLines,
      shlokaLH,
      meaningLines,
      meaningLH,
      refLines,
      refLH,
      gapDividerTop,
      gapDividerBot,
      gapRefTop,
      gapSourceTop,
      totalH,
    };
  }

  let best = measureLayout(0.88);
  for (let s = 1.2; s >= 0.88; s -= 0.04) {
    const candidate = measureLayout(s);
    if (candidate.totalH <= availableH * 0.92) {
      best = candidate;
      break;
    }
  }

  // Vertically center the Mantra + Meaning + Reflection block
  let cursorY =
    contentTopY +
    Math.max(10, (availableH - best.totalH) / 2) +
    best.shlokaLH * 0.45;

  // Draw Mantra / Shloka
  ctx.textAlign = "center";
  ctx.fillStyle = theme.titleInk;
  ctx.font = `700 ${best.shlokaSize}px "Tiro Devanagari Hindi", "Kokila", Georgia, serif`;
  for (const line of best.shlokaLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += best.shlokaLH;
  }

  // Ornamental Divider
  cursorY += best.gapDividerTop - best.shlokaLH * 0.3;
  ctx.strokeStyle = theme.borderOuter;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 175, cursorY);
  ctx.lineTo(W / 2 + 175, cursorY);
  ctx.stroke();
  ctx.fillStyle = theme.borderOuter;
  ctx.font = "26px serif";
  ctx.fillText("❖", W / 2, cursorY + 1);
  cursorY += best.gapDividerBot;

  // Draw Meaning
  ctx.fillStyle = theme.bodyInk;
  ctx.font = `600 ${best.meaningSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
  for (const line of best.meaningLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += best.meaningLH;
  }

  // Draw Reflection
  if (best.refLines.length) {
    cursorY += best.gapRefTop;
    ctx.fillStyle = theme.mutedInk;
    ctx.font = `500 ${best.refSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    for (const line of best.refLines) {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += best.refLH;
    }
  }

  // Draw Source
  if (sourceText) {
    cursorY += best.gapSourceTop;
    ctx.fillStyle = theme.borderOuter;
    ctx.font = `600 ${best.sourceSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    ctx.fillText(`— ${sourceText} —`, W / 2, cursorY);
  }

  // 6. Personalization Pill (2-row layout, 56px gap above footer)
  if (rawName) {
    ctx.fillStyle = theme.nameBg;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 28);
    ctx.fill();
    ctx.strokeStyle = theme.borderOuter;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '600 28px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
    ctx.fillText("🙏 शुभेच्छुक:", W / 2, pillY + 35);

    let sigSize = 42;
    ctx.font = `700 ${sigSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    while (ctx.measureText(rawName).width > pillW - 64 && sigSize > 26) {
      sigSize -= 2;
      ctx.font = `700 ${sigSize}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`;
    }
    ctx.fillStyle = theme.nameInk;
    ctx.fillText(rawName, W / 2, pillY + 84);
  } else {
    ctx.fillStyle = theme.nameBg;
    drawRoundedRectPath(ctx, (W - 340) / 2, pillY, 340, pillH, 36);
    ctx.fill();
    ctx.strokeStyle = theme.borderOuter;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = theme.nameInk;
    ctx.font = '700 32px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
    ctx.fillText("🙏 शुभेच्छा 🙏", W / 2, pillY + pillH / 2 + 2);
  }

  // 7. Brand Footer Strip + Real Scannable Mini QR
  ctx.fillStyle = theme.footerBg;
  ctx.fillRect(48, footY, W - 96, footH);

  ctx.textAlign = "left";
  ctx.fillStyle = theme.footerText;
  ctx.font = '700 32px Georgia, "Noto Sans Devanagari", sans-serif';
  ctx.fillText("🪔 DivyaPrabhaVani.com", 84, footY + 42);

  ctx.fillStyle = "rgba(255, 240, 214, 0.85)";
  ctx.font = '500 22px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
  const subFooter =
    lang === "mr"
      ? "दैनिक मंत्र, आरती, पंचांग व बाल संस्कार • तुमच्या नावाने कार्ड बनवा"
      : "दैनिक मंत्र, आरती, पंचांग व बाल संस्कार • अपने नाम से कार्ड बनाएँ";
  ctx.fillText(subFooter, 84, footY + 82);

  if (qrImg) {
    ctx.fillStyle = "#FFFDF8";
    ctx.fillRect(W - 156, footY + 13, 88, 88);
    ctx.drawImage(qrImg, W - 152, footY + 17, 80, 80);
  }
}

export async function shareOrDownloadMantraCard(
  canvas: HTMLCanvasElement,
  mode: "whatsapp" | "download",
  lang: CardLang
): Promise<string | null> {
  const filename = "DivyaPrabhaVani-Mantra-Card.png";
  const shareText =
    lang === "mr"
      ? "🙏 आजचा पावन मंत्र — तुमच्या किंवा परिवाराच्या नावाने सुंदर कार्ड बनवा: https://divyaprabhavani.com/mantra-card?utm_source=whatsapp_card&utm_medium=share_text"
      : "🙏 आज का पावन मंत्र — अपने या परिवार के नाम से सुंदर कार्ड बनाएँ: https://divyaprabhavani.com/mantra-card?utm_source=whatsapp_card&utm_medium=share_text";

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!blob) return null;

  if (
    mode === "whatsapp" &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "DivyaPrabhaVani — आज का मंत्र",
          text: shareText,
        });
        return lang === "mr"
          ? "✅ WhatsApp वर शेअर करण्यासाठी कार्ड तयार आहे!"
          : "✅ WhatsApp पर साझा करने के लिए कार्ड तैयार है!";
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return null;
        }
      }
    }
  }

  // Fallback Download (Desktop / Unsupported Browser)
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  if (mode === "whatsapp") {
    return lang === "mr"
      ? "📥 कार्ड डाउनलोड झाले! आता WhatsApp वर पाठवा (मोबाइलवर थेट WhatsApp उघडते)."
      : "📥 कार्ड डाउनलोड हो गया! अब WhatsApp पर भेजें (मोबाइल पर सीधा WhatsApp खुलता है)।";
  }
  return lang === "mr"
    ? "📥 DivyaPrabhaVani-Mantra-Card.png डाउनलोड झाले!"
    : "📥 DivyaPrabhaVani-Mantra-Card.png डाउनलोड हो गया!";
}
