import type { DayScheduleEntry, MantraCardItem } from "@/lib/cards/mantra-card-canvas";

export interface MonthlyScheduleImport {
  version?: number;
  month: string; // YYYY-MM
  fileSlug?: string;
  fileName?: string;
  generatedAt?: string;
  updatedAt?: string;
  days: Array<DayScheduleEntry & { status?: "pending" | "approved"; approvedAt?: string | null }>;
}

export interface DayQaReport {
  date: string;
  ok: boolean;
  errors: string[];
  warnings: string[];
  isPending: boolean;
}

export interface MonthQaReport {
  ok: boolean;
  totalDays: number;
  totalCards: number;
  approvedDays: number;
  pendingDays: number;
  pendingDates: string[];
  errors: string[];
  warnings: string[];
  byDate: Record<string, DayQaReport>;
}

const EXPECTED_WEEKDAYS_MR = [
  "रविवार",
  "सोमवार",
  "मंगळवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];

const EXPECTED_WEEKDAYS_HI = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];

const MARATHI_ONLY_IN_HI = [
  "शुभेच्छा",
  "च्या ",
  "आहे",
  "तुमच्या",
  "मंगळवार",
  "जानेवारी",
  "फेब्रुवारी",
  "आणि ",
  "नांदो",
  "होवोत",
];

const HINDI_ONLY_IN_MR = [
  "शुभकामनाएँ",
  "बनी रहे",
  "आपके ",
  "मंगलवार",
  "जनवरी",
  "फ़रवरी",
  "और ",
  "हैं।",
  "करें।",
];

const TITHI_PATTERN = /(शुक्ल|कृष्ण|पौर्णिमा|पूर्णिमा|अमावस्या)/;

function checkPurity(
  errors: string[],
  ctx: string,
  field: string,
  value: string | undefined,
  isHindi: boolean
) {
  if (!value) return;
  const markers = isHindi ? MARATHI_ONLY_IN_HI : HINDI_ONLY_IN_MR;
  for (const marker of markers) {
    if (value.includes(marker)) {
      errors.push(
        `[भाषा मिश्रण] ${ctx} → ${field} में "${marker.trim()}" मिला (${isHindi ? "मराठी शब्द हिंदी में" : "हिंदी शब्द मराठी में"})`
      );
    }
  }
}

function validateCard(
  errors: string[],
  warnings: string[],
  ctx: string,
  card: MantraCardItem
) {
  const label = `${ctx} [कार्ड:${String(card.id ?? "?")}]`;
  if (!card.original?.trim() && !card.original_mr?.trim()) {
    errors.push(`[Missing Text] ${label} में मूल मंत्र/संदेश खाली है`);
  }
  if (!card.meaning_mr?.trim()) errors.push(`[Missing Text] ${label} में meaning_mr खाली है`);
  if (!card.meaning_hi?.trim()) errors.push(`[Missing Text] ${label} में meaning_hi खाली है`);
  if (!card.source_mr?.trim()) errors.push(`[Missing Text] ${label} में source_mr खाली है`);
  if (!card.source_hi?.trim()) errors.push(`[Missing Text] ${label} में source_hi खाली है`);

  if (card.type === "festival") {
    if (!card.original_mr?.trim()) errors.push(`[Festival Bilingual] ${label} में original_mr आवश्यक है`);
    if (!card.original_hi?.trim()) errors.push(`[Festival Bilingual] ${label} में original_hi आवश्यक है`);
    if (!card.badge_mr?.trim()) errors.push(`[Missing Badge] ${label} में badge_mr आवश्यक है`);
    if (!card.badge_hi?.trim()) errors.push(`[Missing Badge] ${label} में badge_hi आवश्यक है`);
  }

  checkPurity(errors, label, "badge_hi", card.badge_hi, true);
  checkPurity(errors, label, "original_hi", card.original_hi, true);
  checkPurity(errors, label, "meaning_hi", card.meaning_hi, true);
  checkPurity(errors, label, "reflection_hi", card.reflection_hi, true);
  checkPurity(errors, label, "source_hi", card.source_hi, true);

  checkPurity(errors, label, "badge_mr", card.badge_mr, false);
  checkPurity(errors, label, "original_mr", card.original_mr, false);
  checkPurity(errors, label, "meaning_mr", card.meaning_mr, false);
  checkPurity(errors, label, "reflection_mr", card.reflection_mr, false);
  checkPurity(errors, label, "source_mr", card.source_mr, false);

  if ((card.original?.length || 0) > 180) {
    warnings.push(`[Length] ${label} मूल पाठ 180 अक्षरों से अधिक है`);
  }
  if ((card.meaning_mr?.length || 0) > 220 || (card.meaning_hi?.length || 0) > 220) {
    warnings.push(`[Length] ${label} अर्थ 220 अक्षरों से अधिक है`);
  }
}

/**
 * Normalizes either a Studio monthly JSON (`jan-27.json` -> `{ month, days }`)
 * or a bundle JSON (`{ byDate }`) into a clean MonthlyScheduleImport.
 */
export function parseMonthlyJsonInput(raw: unknown): MonthlyScheduleImport {
  if (!raw || typeof raw !== "object") {
    throw new Error("अमान्य JSON फ़ाइल — ऑब्जेक्ट अपेक्षित है।");
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.month === "string" && /^\d{4}-\d{2}$/.test(obj.month) && Array.isArray(obj.days)) {
    return {
      version: Number(obj.version || 3),
      month: obj.month,
      fileSlug: typeof obj.fileSlug === "string" ? obj.fileSlug : undefined,
      fileName: typeof obj.fileName === "string" ? obj.fileName : undefined,
      generatedAt: typeof obj.generatedAt === "string" ? obj.generatedAt : new Date().toISOString(),
      updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : new Date().toISOString(),
      days: obj.days as MonthlyScheduleImport["days"],
    };
  }
  if (obj.byDate && typeof obj.byDate === "object") {
    const entries = Object.values(obj.byDate as Record<string, DayScheduleEntry>).sort((a, b) =>
      String(a.date).localeCompare(String(b.date))
    );
    if (!entries.length || !/^\d{4}-\d{2}-\d{2}$/.test(entries[0].date)) {
      throw new Error("byDate में कोई मान्य दिनांक प्रविष्टि नहीं मिली।");
    }
    const ym = entries[0].date.slice(0, 7);
    return {
      version: Number(obj.version || 3),
      month: ym,
      generatedAt: typeof obj.generatedAt === "string" ? obj.generatedAt : new Date().toISOString(),
      days: entries.filter((e) => e.date.startsWith(ym)),
    };
  }
  throw new Error("यह मान्य मासिक कार्ड JSON फ़ाइल (jan-27.json) नहीं है।");
}

/**
 * Full Schema & Quality Analysis Contract (mirrors scripts/validate-card-schedule.ts)
 */
export function runMonthlyQaAudit(doc: MonthlyScheduleImport): MonthQaReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const pendingDates: string[] = [];
  const byDate: Record<string, DayQaReport> = {};
  let totalCards = 0;

  if (!/^\d{4}-\d{2}$/.test(doc.month)) {
    errors.push(`अमान्य month की: "${doc.month}" (YYYY-MM अपेक्षित)`);
  }
  if (!Array.isArray(doc.days) || doc.days.length < 28) {
    errors.push(`मासिक फ़ाइल में कम से कम 28 दिन होने चाहिए (मिले: ${doc.days?.length ?? 0})`);
  }

  for (const entry of doc.days || []) {
    const dErrors: string[] = [];
    const dWarnings: string[] = [];
    const dt = String(entry.date || "");
    const isPending = entry.status !== "approved";
    if (isPending) pendingDates.push(dt);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
      dErrors.push(`[Bad Date] "${dt}" YYYY-MM-DD फ़ॉर्मेट में नहीं है`);
    } else {
      const [y, m, d] = dt.split("-").map(Number);
      const realDow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (entry.weekdayIndex !== realDow) {
        dErrors.push(`[Weekday] ${dt}: weekdayIndex=${entry.weekdayIndex}, होना चाहिए ${realDow}`);
      }
      if (entry.weekday_mr !== EXPECTED_WEEKDAYS_MR[realDow]) {
        dErrors.push(`[Weekday MR] ${dt}: "${entry.weekday_mr}" != "${EXPECTED_WEEKDAYS_MR[realDow]}"`);
      }
      if (entry.weekday_hi !== EXPECTED_WEEKDAYS_HI[realDow]) {
        dErrors.push(`[Weekday HI] ${dt}: "${entry.weekday_hi}" != "${EXPECTED_WEEKDAYS_HI[realDow]}"`);
      }
    }

    checkPurity(dErrors, dt, "tithi_hi", entry.tithi_hi, true);
    checkPurity(dErrors, dt, "modeLabel_hi", entry.modeLabel_hi, true);
    checkPurity(dErrors, dt, "tithi_mr", entry.tithi_mr, false);
    checkPurity(dErrors, dt, "modeLabel_mr", entry.modeLabel_mr, false);

    if (!TITHI_PATTERN.test(String(entry.tithi_mr || ""))) {
      dErrors.push(`[Missing Panchang Tithi] ${dt}: tithi_mr में हिंदू तिथि नहीं है`);
    }
    if (!TITHI_PATTERN.test(String(entry.tithi_hi || ""))) {
      dErrors.push(`[Missing Panchang Tithi] ${dt}: tithi_hi में हिंदू तिथि नहीं है`);
    }

    if (!Array.isArray(entry.cards) || entry.cards.length !== 3) {
      dErrors.push(`[Card Count] ${dt}: 3 कार्ड अपेक्षित, मिले ${entry.cards?.length ?? 0}`);
    } else {
      for (const card of entry.cards) {
        validateCard(dErrors, dWarnings, dt, card);
        totalCards++;
      }
    }

    byDate[dt] = {
      date: dt,
      ok: dErrors.length === 0,
      errors: dErrors,
      warnings: dWarnings,
      isPending,
    };
    errors.push(...dErrors);
    warnings.push(...dWarnings);
  }

  if (pendingDates.length > 0) {
    warnings.push(
      `Studio में ${pendingDates.length} दिन अभी Pending हैं (${pendingDates.slice(0, 4).join(", ")}${pendingDates.length > 4 ? "…" : ""})।`
    );
  }

  return {
    ok: errors.length === 0,
    totalDays: doc.days?.length || 0,
    totalCards,
    approvedDays: (doc.days?.length || 0) - pendingDates.length,
    pendingDays: pendingDates.length,
    pendingDates,
    errors,
    warnings,
    byDate,
  };
}
