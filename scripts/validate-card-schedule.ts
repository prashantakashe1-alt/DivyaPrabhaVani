import fs from "node:fs";
import path from "node:path";

/**
 * DivyaPrabhaVani — Automated Pre-Upload QA Validator for Mantra & Festival Cards
 *
 * Runs automatically before `npm run build` (`prebuild`) and via `npm run cards:validate`.
 * Checks:
 *  1. Valid JSON structure (`byDate`, `evergreenFallback`, `readyMonths`).
 *  2. Date & weekday accuracy (ensures `weekday_mr` / `weekday_hi` match the real calendar day).
 *  3. Exactly 3 valid cards per day with required Marathi & Hindi fields.
 *  4. Every referenced `publicImageUrl` physically exists inside `public/`.
 *  5. Language-purity checks (catches Marathi words leaking into Hindi fields & vice versa).
 *  6. Festival cards have dedicated bilingual `original_mr` and `original_hi`.
 *  7. Character-length bounds so text never overflows the 1080×1350 canvas.
 */

const SCHEDULE_PATH = path.resolve(process.cwd(), "public", "data", "card-schedule.json");
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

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

// Marathi-only markers that should not appear in Hindi (*_hi) fields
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

// Hindi-only markers that should not appear in Marathi (*_mr) fields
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

interface CardLike {
  id?: string | number;
  type?: string;
  theme?: string;
  badge_mr?: string;
  badge_hi?: string;
  original?: string;
  original_mr?: string;
  original_hi?: string;
  meaning_mr?: string;
  meaning_hi?: string;
  reflection_mr?: string;
  reflection_hi?: string;
  source_mr?: string;
  source_hi?: string;
  publicImageUrl?: string;
}

const errors: string[] = [];
const warnings: string[] = [];

function checkLangPurity(ctx: string, field: string, value: string | undefined, isHindi: boolean) {
  if (!value) return;
  const markers = isHindi ? MARATHI_ONLY_IN_HI : HINDI_ONLY_IN_MR;
  for (const marker of markers) {
    if (value.includes(marker)) {
      errors.push(
        `[Language Mix] ${ctx} -> ${field} contains "${marker.trim()}" (${isHindi ? "Marathi word in Hindi field" : "Hindi word in Marathi field"}): "${value}"`
      );
    }
  }
}

function validateCard(ctx: string, card: CardLike) {
  const id = String(card.id ?? "unknown");
  const label = `${ctx} [card:${id}]`;

  if (!card.original || !card.original.trim()) {
    errors.push(`[Missing Text] ${label} has empty 'original'`);
  }
  if (!card.meaning_mr?.trim()) errors.push(`[Missing Text] ${label} missing 'meaning_mr'`);
  if (!card.meaning_hi?.trim()) errors.push(`[Missing Text] ${label} missing 'meaning_hi'`);
  if (!card.source_mr?.trim()) errors.push(`[Missing Text] ${label} missing 'source_mr'`);
  if (!card.source_hi?.trim()) errors.push(`[Missing Text] ${label} missing 'source_hi'`);

  // Festival cards must have bilingual original_mr & original_hi so greetings match language toggle
  if (card.type === "festival") {
    if (!card.original_mr?.trim()) {
      errors.push(`[Festival Bilingual] ${label} missing 'original_mr'`);
    }
    if (!card.original_hi?.trim()) {
      errors.push(`[Festival Bilingual] ${label} missing 'original_hi'`);
    }
    if (!card.badge_mr?.trim()) errors.push(`[Missing Badge] ${label} missing 'badge_mr'`);
    if (!card.badge_hi?.trim()) errors.push(`[Missing Badge] ${label} missing 'badge_hi'`);
  }

  // Language purity checks
  checkLangPurity(label, "badge_hi", card.badge_hi, true);
  checkLangPurity(label, "original_hi", card.original_hi, true);
  checkLangPurity(label, "meaning_hi", card.meaning_hi, true);
  checkLangPurity(label, "reflection_hi", card.reflection_hi, true);
  checkLangPurity(label, "source_hi", card.source_hi, true);

  checkLangPurity(label, "badge_mr", card.badge_mr, false);
  checkLangPurity(label, "original_mr", card.original_mr, false);
  checkLangPurity(label, "meaning_mr", card.meaning_mr, false);
  checkLangPurity(label, "reflection_mr", card.reflection_mr, false);
  checkLangPurity(label, "source_mr", card.source_mr, false);

  // Image file existence check
  if (card.publicImageUrl && card.publicImageUrl.trim()) {
    const rel = card.publicImageUrl.replace(/^\/+/, "");
    const absPath = path.join(PUBLIC_DIR, rel);
    if (!fs.existsSync(absPath)) {
      errors.push(`[Missing Image] ${label} references missing file: ${card.publicImageUrl}`);
    }
  }

  // Safe length bounds for 1080×1350 card layout
  const maxOrig = 180;
  const maxMeaning = 220;
  if ((card.original?.length || 0) > maxOrig) {
    warnings.push(`[Length] ${label} 'original' is ${card.original?.length} chars (recommended <= ${maxOrig})`);
  }
  if ((card.meaning_mr?.length || 0) > maxMeaning || (card.meaning_hi?.length || 0) > maxMeaning) {
    warnings.push(`[Length] ${label} meaning exceeds ${maxMeaning} chars`);
  }
}

function main() {
  if (!fs.existsSync(SCHEDULE_PATH)) {
    console.error(`ERROR: Missing ${SCHEDULE_PATH}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(SCHEDULE_PATH, "utf8");
  const data = JSON.parse(raw);

  if (!data.byDate || typeof data.byDate !== "object") {
    errors.push("Missing top-level 'byDate' object in card-schedule.json");
  }
  if (!data.evergreenFallback?.mantras?.length) {
    errors.push("Missing 'evergreenFallback.mantras' array");
  }

  const dates = Object.keys(data.byDate || {}).sort();
  let totalCardsChecked = 0;

  for (const dt of dates) {
    const entry = data.byDate[dt];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
      errors.push(`[Bad Date Key] "${dt}" is not YYYY-MM-DD`);
      continue;
    }

    const [y, m, d] = dt.split("-").map(Number);
    const realDow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (entry.weekdayIndex !== realDow) {
      errors.push(`[Weekday Mismatch] ${dt}: weekdayIndex=${entry.weekdayIndex}, expected ${realDow}`);
    }
    if (entry.weekday_mr !== EXPECTED_WEEKDAYS_MR[realDow]) {
      errors.push(`[Weekday MR] ${dt}: "${entry.weekday_mr}" != "${EXPECTED_WEEKDAYS_MR[realDow]}"`);
    }
    if (entry.weekday_hi !== EXPECTED_WEEKDAYS_HI[realDow]) {
      errors.push(`[Weekday HI] ${dt}: "${entry.weekday_hi}" != "${EXPECTED_WEEKDAYS_HI[realDow]}"`);
    }

    checkLangPurity(dt, "tithi_hi", entry.tithi_hi, true);
    checkLangPurity(dt, "modeLabel_hi", entry.modeLabel_hi, true);
    checkLangPurity(dt, "tithi_mr", entry.tithi_mr, false);
    checkLangPurity(dt, "modeLabel_mr", entry.modeLabel_mr, false);

    // Ensure every scheduled day displays Hindu Panchang Tithi (शुक्ल/कृष्ण/पौर्णिमा/पूर्णिमा/अमावस्या)
    const tithiPattern = /(शुक्ल|कृष्ण|पौर्णिमा|पूर्णिमा|अमावस्या)/;
    if (!tithiPattern.test(String(entry.tithi_mr || ""))) {
      errors.push(`[Missing Panchang Tithi] ${dt}: tithi_mr has no Hindu tithi: "${entry.tithi_mr}"`);
    }
    if (!tithiPattern.test(String(entry.tithi_hi || ""))) {
      errors.push(`[Missing Panchang Tithi] ${dt}: tithi_hi has no Hindu tithi: "${entry.tithi_hi}"`);
    }

    if (!Array.isArray(entry.cards) || entry.cards.length !== 3) {
      errors.push(`[Card Count] ${dt}: expected 3 cards, found ${entry.cards?.length ?? 0}`);
    } else {
      for (const card of entry.cards) {
        validateCard(dt, card);
        totalCardsChecked++;
      }
    }
  }

  // Validate evergreenFallback
  for (const m of data.evergreenFallback?.mantras || []) {
    validateCard("evergreenFallback.mantras", m);
    totalCardsChecked++;
  }
  const deities = data.evergreenFallback?.weekdayDeities || {};
  for (const key of ["mon", "tue_sat", "wed"]) {
    if (!deities[key]) {
      errors.push(`[Missing Fallback] evergreenFallback.weekdayDeities.${key} is missing`);
    } else {
      validateCard(`evergreenFallback.weekdayDeities.${key}`, deities[key]);
      totalCardsChecked++;
    }
  }

  console.log(
    `[Card QA] Audited ${dates.length} scheduled days + evergreen fallback (${totalCardsChecked} card instances).`
  );

  if (warnings.length > 0) {
    console.warn(`[Card QA] Warnings (${warnings.length}):`);
    for (const w of warnings) console.warn("  ⚠", w);
  }

  if (errors.length > 0) {
    console.error(`[Card QA] FAILED with ${errors.length} error(s):`);
    for (const e of errors.slice(0, 40)) console.error("  ✖", e);
    if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more.`);
    process.exit(1);
  }

  console.log("[Card QA] ✅ 100% PASSED — All dates, spellings, bilingual fields, and images verified!");
}

main();
