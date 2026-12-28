import QRCode from "qrcode";
import { getLocalizedText, type ContentItem } from "@/lib/schemas/spiritual";
import { resolveMediaUrl } from "@/lib/firebase/media";
import { SITE_URL } from "@/lib/seo/site-config";

const A4_PX_W = 1240; // 150 DPI A4 width
const A4_PX_H = 1754; // 150 DPI A4 height
const A4_PT_W = 595.28; // ISO A4 width in PDF points
const A4_PT_H = 841.89; // ISO A4 height in PDF points

const FONT_SERIF = '"Tiro Devanagari Hindi", "Kokila", Georgia, serif';
const FONT_SANS = '"Noto Sans Devanagari", "Nirmala UI", system-ui, sans-serif';

interface RenderedEntry {
  kind: "verse" | "rich";
  label?: string;
  heading?: string;
  verseLines: string[];
  meaningLines: string[];
  totalHeight: number;
}

function drawRoundedRect(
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

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (out.length > 0 && out[out.length - 1] !== "") out.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) out.push(current);
        current = word;
      }
    }
    if (current) out.push(current);
  }
  while (out.length > 0 && out[out.length - 1] === "") out.pop();
  return out;
}

function drawOmMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy - r * 0.1, r * 0.1, cx, cy, r);
  grad.addColorStop(0, "#A83222");
  grad.addColorStop(1, "#6D1B11");
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(1.8, r * 0.09);
  ctx.strokeStyle = "#F2D18A";
  ctx.stroke();

  ctx.fillStyle = "#FFF5D6";
  ctx.font = `700 ${Math.round(r * 0.94)}px ${FONT_SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ॐ", cx, cy - r * 0.1);
  ctx.restore();
}

function loadImageSafe(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function buildQrCanvas(url: string, size: number): Promise<HTMLCanvasElement | null> {
  try {
    const qr = document.createElement("canvas");
    await QRCode.toCanvas(qr, url, {
      width: size,
      margin: 1,
      color: { dark: "#241B15", light: "#FFFFFF" },
    });
    return qr;
  } catch {
    return null;
  }
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.84): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error("Canvas JPEG encoding failed"));
          return;
        }
        const buf = await blob.arrayBuffer();
        resolve(new Uint8Array(buf));
      },
      "image/jpeg",
      quality
    );
  });
}

/**
 * Pure zero-dependency ISO A4 PDF 1.4 builder wrapping per-page JPEG streams (DCTDecode).
 * Produces a 100% standards-compliant multi-page PDF that opens cleanly in Chrome, Edge,
 * Adobe Reader, iOS Files, Android PDF Viewer, and WhatsApp.
 */
function buildA4PdfFromJpegs(
  pages: Array<{ bytes: Uint8Array; width: number; height: number }>
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    offset += b.length;
  };

  // Object numbering:
  // 1 = Catalog
  // 2 = Pages
  // For each page i (0..n-1):
  //   pageObjId    = 3 + i * 3
  //   imgObjId     = 4 + i * 3
  //   contentObjId = 5 + i * 3
  const totalObjects = 2 + pages.length * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  // 1: Catalog
  offsets[1] = offset;
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // 2: Pages
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  offsets[2] = offset;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>\nendobj\n`);

  for (let i = 0; i < pages.length; i++) {
    const { bytes, width, height } = pages[i];
    const pageObj = 3 + i * 3;
    const imgObj = 4 + i * 3;
    const contentObj = 5 + i * 3;

    // Page object
    offsets[pageObj] = offset;
    pushStr(
      `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_PT_W.toFixed(2)} ${A4_PT_H.toFixed(2)}] ` +
        `/Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`
    );

    // JPEG Image XObject
    offsets[imgObj] = offset;
    pushStr(
      `${imgObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`
    );
    pushBytes(bytes);
    pushStr("\nendstream\nendobj\n");

    // Content stream placing full-bleed A4 image
    const streamCmd = `q\n${A4_PT_W.toFixed(2)} 0 0 ${A4_PT_H.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets[contentObj] = offset;
    pushStr(
      `${contentObj} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`
    );
  }

  // XRef Table
  const xrefOffset = offset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let id = 1; id <= totalObjects; id++) {
    pushStr(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

function drawPageChrome(
  ctx: CanvasRenderingContext2D,
  title: string,
  includeMeaning: boolean,
  pageNum: number,
  totalPages: number
) {
  // Parchment background
  ctx.fillStyle = "#FCF8F0";
  ctx.fillRect(0, 0, A4_PX_W, A4_PX_H);

  // Double antique-brass Pothi border
  const pad = 38;
  ctx.strokeStyle = "#B28228";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, pad, pad, A4_PX_W - pad * 2, A4_PX_H - pad * 2, 18);
  ctx.stroke();

  ctx.strokeStyle = "#E5CE9E";
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, pad + 7, pad + 7, A4_PX_W - (pad + 7) * 2, A4_PX_H - (pad + 7) * 2, 13);
  ctx.stroke();

  // --- TOP HEADER (Website Name + Path Title on EVERY page) ---
  const hLeft = pad + 24;
  const hRight = A4_PX_W - pad - 24;
  const hCenterY = pad + 44;

  drawOmMedallion(ctx, hLeft + 22, hCenterY, 22);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#241B15";
  ctx.font = `700 24px ${FONT_SERIF}`;
  ctx.fillText("दिव्य प्रभा वाणी", hLeft + 54, hCenterY - 2);

  ctx.fillStyle = "#8E281B";
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillText("divyaprabhavani.com", hLeft + 54, hCenterY + 18);

  // Right side: Clean full title (strip parenthetical subtitle if long, auto-fit font so NEVER truncated with "...")
  const modeLabel = includeMeaning ? "भावार्थ सहित" : "शुद्ध पाठ";
  const cleanHeaderTitle = title.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim() || title;
  const fullHeaderRight = `${cleanHeaderTitle}  •  ${modeLabel}`;
  const maxHeaderRightW = hRight - (hLeft + 290);
  let headerRightFont = 19;
  for (const sz of [19, 17, 15, 14]) {
    ctx.font = `600 ${sz}px ${FONT_SANS}`;
    headerRightFont = sz;
    if (ctx.measureText(fullHeaderRight).width <= maxHeaderRightW) break;
  }
  ctx.textAlign = "right";
  ctx.fillStyle = "#5C4B3C";
  ctx.font = `600 ${headerRightFont}px ${FONT_SANS}`;
  ctx.fillText(fullHeaderRight, hRight, hCenterY + 5, maxHeaderRightW);

  // Header divider line
  ctx.beginPath();
  ctx.moveTo(hLeft, pad + 82);
  ctx.lineTo(hRight, pad + 82);
  ctx.strokeStyle = "#DFCCA6";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // --- BOTTOM FOOTER (Website Name + Proper Page Number on EVERY page) ---
  const fLineY = A4_PX_H - pad - 68;
  ctx.beginPath();
  ctx.moveTo(hLeft, fLineY);
  ctx.lineTo(hRight, fLineY);
  ctx.strokeStyle = "#DFCCA6";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const fTextY = A4_PX_H - pad - 30;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#6E5A47";
  ctx.font = `600 17px ${FONT_SANS}`;
  ctx.fillText("🌐 divyaprabhavani.com  •  निःशुल्क व विज्ञापन-मुक्त सनातन ग्रंथालय", hLeft, fTextY);

  // Proper Page Number pill on bottom-right
  const pageText = `पृष्ठ ${pageNum} / ${totalPages}`;
  ctx.font = `700 18px ${FONT_SANS}`;
  const pillW = ctx.measureText(pageText).width + 26;
  const pillH = 32;
  const pillX = hRight - pillW;
  const pillY = fTextY - pillH / 2;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 16);
  ctx.fillStyle = "#F2E6CF";
  ctx.fill();
  ctx.strokeStyle = "#C9A55C";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#8E281B";
  ctx.textAlign = "center";
  ctx.fillText(pageText, pillX + pillW / 2, fTextY + 1);
  ctx.textBaseline = "alphabetic";
}

export interface PothiPdfOptions {
  item: ContentItem;
  includeMeaning: boolean;
  locale?: "hi" | "mr" | "en";
  onProgress?: (current: number, total: number) => void;
}

export async function generateAndDownloadPothiPdf({
  item,
  includeMeaning,
  locale = "hi",
  onProgress,
}: PothiPdfOptions): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // continue
    }
  }

  const title = getLocalizedText(item.title, locale === "mr" ? "mr" : "hi");
  const subtitle = getLocalizedText(item.subtitle, locale === "mr" ? "mr" : "hi");
  const canonicalUrl = `${SITE_URL}/${item.moduleId}/${item.slug}`;

  const heroUrl = resolveMediaUrl(item.heroImage);
  const [heroImg, qrCanvas] = await Promise.all([
    heroUrl ? loadImageSafe(heroUrl) : Promise.resolve(null),
    buildQrCanvas(canonicalUrl, 118),
  ]);

  // Measure canvas for exact multi-page pagination
  const measureCanvas = document.createElement("canvas");
  measureCanvas.width = A4_PX_W;
  measureCanvas.height = A4_PX_H;
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) throw new Error("Canvas 2D context unavailable");

  const contentLeft = 86;
  const contentW = A4_PX_W - contentLeft * 2;
  const cardTextW = contentW - 56;
  const verseFont = includeMeaning ? 28 : 32;
  const verseLineH = includeMeaning ? 44 : 50;
  const meaningFont = 21;
  const meaningLineH = 31;

  // Prepare measurable entries from blocks
  const entries: RenderedEntry[] = [];
  for (const block of item.blocks) {
    if (block.type === "verse_block") {
      mCtx.font = `700 ${verseFont}px ${FONT_SERIF}`;
      const verseLines = wrapLines(mCtx, block.originalText, cardTextW);

      let meaningLines: string[] = [];
      if (includeMeaning) {
        const mText =
          (locale === "mr" && block.meaning?.mr) || block.meaning?.hi || block.meaning?.mr || "";
        if (mText.trim()) {
          mCtx.font = `500 ${meaningFont}px ${FONT_SANS}`;
          meaningLines = wrapLines(mCtx, `भावार्थ: ${mText}`, cardTextW);
        }
      }

      const labelH = block.label ? 34 : 0;
      const verseH = verseLines.reduce((acc, l) => acc + (l === "" ? verseLineH * 0.45 : verseLineH), 0);
      const meaningH =
        meaningLines.length > 0 ? 22 + meaningLines.length * meaningLineH : 0;
      const totalHeight = 28 + labelH + verseH + meaningH + 22;

      entries.push({
        kind: "verse",
        label: block.label,
        verseLines,
        meaningLines,
        totalHeight,
      });
    } else if (block.type === "rich_text") {
      const heading = block.heading ? getLocalizedText(block.heading, locale === "mr" ? "mr" : "hi") : "";
      const body = getLocalizedText(block.body, locale === "mr" ? "mr" : "hi");
      mCtx.font = `500 22px ${FONT_SANS}`;
      const bodyLines = wrapLines(mCtx, body, cardTextW);
      const totalHeight = 26 + (heading ? 38 : 0) + bodyLines.length * 33 + 22;
      entries.push({
        kind: "rich",
        heading,
        verseLines: [],
        meaningLines: bodyLines,
        totalHeight,
      });
    }
  }

  // Page 1 top hero height calculation
  const pageTopY = 142;
  const pageBottomY = A4_PX_H - 122;
  mCtx.font = `700 44px ${FONT_SERIF}`;
  const titleLines = wrapLines(mCtx, title, contentW - 24);
  mCtx.font = `500 22px ${FONT_SANS}`;
  const subLines = subtitle ? wrapLines(mCtx, subtitle, contentW - 40) : [];

  let heroImgDrawW = 0;
  let heroImgDrawH = 0;
  if (heroImg) {
    const aspect = heroImg.width / Math.max(1, heroImg.height);
    heroImgDrawW = Math.min(720, contentW - 40);
    heroImgDrawH = Math.round(heroImgDrawW / aspect);
    if (heroImgDrawH > 350) {
      heroImgDrawH = 350;
      heroImgDrawW = Math.round(heroImgDrawH * aspect);
    }
  }

  const page1IntroH =
    18 +
    titleLines.length * 56 +
    (subLines.length > 0 ? subLines.length * 30 + 10 : 0) +
    (heroImgDrawH > 0 ? heroImgDrawH + 28 : 16);

  // Paginate entries cleanly across A4 pages
  const gapY = 18;
  const provenanceH = 165;
  const paginated: RenderedEntry[][] = [];
  let currentPage: RenderedEntry[] = [];
  let cursorY = pageTopY + page1IntroH;

  for (const entry of entries) {
    if (currentPage.length > 0 && cursorY + entry.totalHeight > pageBottomY) {
      paginated.push(currentPage);
      currentPage = [];
      cursorY = pageTopY + 14;
    }
    currentPage.push(entry);
    cursorY += entry.totalHeight + gapY;
  }

  // Check if provenance + QR fits on last page; otherwise add a clean closing page
  let provenanceOnNewPage = false;
  if (currentPage.length > 0) {
    paginated.push(currentPage);
    if (cursorY + provenanceH > pageBottomY) {
      provenanceOnNewPage = true;
      paginated.push([]);
    }
  } else {
    paginated.push([]);
  }

  const totalPages = paginated.length;
  const jpegPages: Array<{ bytes: Uint8Array; width: number; height: number }> = [];

  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    onProgress?.(pIdx + 1, totalPages);
    // Yield to browser UI thread so progress text updates smoothly on mobile
    await new Promise((r) => window.requestAnimationFrame(() => r(null)));

    const canvas = document.createElement("canvas");
    canvas.width = A4_PX_W;
    canvas.height = A4_PX_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    drawPageChrome(ctx, title, includeMeaning, pIdx + 1, totalPages);

    let y = pageTopY + 14;

    // Page 1: Title, Subtitle & Hero Artwork
    if (pIdx === 0) {
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#241B15";
      ctx.font = `700 44px ${FONT_SERIF}`;
      y += 38;
      for (const tl of titleLines) {
        ctx.fillText(tl, A4_PX_W / 2, y);
        y += 54;
      }

      if (subLines.length > 0) {
        ctx.fillStyle = "#6E5A47";
        ctx.font = `500 22px ${FONT_SANS}`;
        for (const sl of subLines) {
          ctx.fillText(sl, A4_PX_W / 2, y - 4);
          y += 30;
        }
        y += 8;
      }

      if (heroImg && heroImgDrawW > 0 && heroImgDrawH > 0) {
        const imgX = Math.round((A4_PX_W - heroImgDrawW) / 2);
        ctx.save();
        drawRoundedRect(ctx, imgX, y, heroImgDrawW, heroImgDrawH, 16);
        ctx.clip();
        ctx.drawImage(heroImg, imgX, y, heroImgDrawW, heroImgDrawH);
        ctx.restore();

        drawRoundedRect(ctx, imgX, y, heroImgDrawW, heroImgDrawH, 16);
        ctx.strokeStyle = "#B28228";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        y += heroImgDrawH + 26;
      } else {
        y += 10;
      }
    }

    // Draw page entries
    for (const entry of paginated[pIdx]) {
      drawRoundedRect(ctx, contentLeft, y, contentW, entry.totalHeight, 14);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.strokeStyle = "#E6D7BA";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      let innerY = y + 26;
      const textX = contentLeft + 28;

      if (entry.kind === "verse") {
        if (entry.label) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#B28228";
          ctx.font = `700 18px ${FONT_SANS}`;
          ctx.fillText(`✦ ${entry.label}`, textX, innerY + 2);
          innerY += 34;
        }

        ctx.textAlign = "center";
        ctx.fillStyle = "#7A1F14";
        ctx.font = `700 ${verseFont}px ${FONT_SERIF}`;
        innerY += verseFont * 0.72;
        for (const vl of entry.verseLines) {
          if (vl === "") {
            innerY += verseLineH * 0.45;
          } else {
            ctx.fillText(vl, A4_PX_W / 2, innerY);
            innerY += verseLineH;
          }
        }

        if (entry.meaningLines.length > 0) {
          ctx.beginPath();
          ctx.moveTo(contentLeft + 80, innerY - 18);
          ctx.lineTo(contentLeft + contentW - 80, innerY - 18);
          ctx.strokeStyle = "#EADCC1";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          innerY += 8;
          ctx.textAlign = "left";
          ctx.fillStyle = "#4A3B2E";
          ctx.font = `500 ${meaningFont}px ${FONT_SANS}`;
          for (const ml of entry.meaningLines) {
            ctx.fillText(ml, textX, innerY);
            innerY += meaningLineH;
          }
        }
      } else {
        if (entry.heading) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#8E281B";
          ctx.font = `700 24px ${FONT_SERIF}`;
          ctx.fillText(entry.heading, textX, innerY + 6);
          innerY += 38;
        }
        ctx.textAlign = "left";
        ctx.fillStyle = "#3E3024";
        ctx.font = `500 22px ${FONT_SANS}`;
        innerY += 16;
        for (const bl of entry.meaningLines) {
          ctx.fillText(bl, textX, innerY);
          innerY += 33;
        }
      }

      y += entry.totalHeight + gapY;
    }

    // Last page: Verified Source Provenance + QR Card
    if (pIdx === totalPages - 1) {
      const boxY = provenanceOnNewPage ? pageTopY + 30 : Math.min(y + 8, pageBottomY - provenanceH);
      drawRoundedRect(ctx, contentLeft, boxY, contentW, provenanceH - 12, 16);
      ctx.fillStyle = "#F5EBD8";
      ctx.fill();
      ctx.strokeStyle = "#C9A55C";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const infoMaxW = contentW - (qrCanvas ? 180 : 48);
      ctx.textAlign = "left";
      ctx.fillStyle = "#8E281B";
      ctx.font = `700 20px ${FONT_SERIF}`;
      ctx.fillText("दिव्य प्रभा वाणी — प्रामाणिक एवं विज्ञापन-मुक्त सनातन ग्रंथालय", contentLeft + 24, boxY + 38);

      const srcText =
        item.verification?.sources?.map((s) => s.title).join(" • ") ||
        "पारंपरिक प्रमाणित पाठ (Public Domain)";
      ctx.fillStyle = "#5C4B3C";
      ctx.font = `500 16px ${FONT_SANS}`;
      const srcLines = wrapLines(mCtx, `स्रोत: ${srcText}`, infoMaxW).slice(0, 3);
      let sy = boxY + 66;
      for (const sl of srcLines) {
        ctx.fillText(sl, contentLeft + 24, sy);
        sy += 22;
      }

      ctx.fillStyle = "#7A6856";
      ctx.font = `500 16px ${FONT_SANS}`;
      ctx.fillText(
        "निःशुल्क व्यक्तिगत व पारिवारिक पाठ हेतु • ऑनलाइन पढ़ने के लिए QR स्कैन करें",
        contentLeft + 24,
        boxY + provenanceH - 30
      );

      if (qrCanvas) {
        const qS = 112;
        const qX = contentLeft + contentW - qS - 24;
        const qY = boxY + Math.round((provenanceH - 12 - qS) / 2);
        drawRoundedRect(ctx, qX - 6, qY - 6, qS + 12, qS + 12, 10);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.drawImage(qrCanvas, qX, qY, qS, qS);
      }
    }

    const bytes = await canvasToJpegBytes(canvas, 0.84);
    jpegPages.push({ bytes, width: A4_PX_W, height: A4_PX_H });
  }

  const pdfBlob = buildA4PdfFromJpegs(jpegPages);
  const blobUrl = URL.createObjectURL(pdfBlob);
  const suffix = includeMeaning ? "arth-sahit" : "shuddh-path";
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = `${item.slug}-${suffix}-divyaprabhavani.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);
}
