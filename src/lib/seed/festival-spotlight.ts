import type { PosterThemeId } from "@/lib/admin/social-poster-canvas";
import type { PosterSectionKind } from "@/lib/admin/social-poster-resolver";

export interface FestivalSpotlightConfig {
  id: string;
  enabled: boolean;
  /** Inclusive IST date window (YYYY-MM-DD) when this banner auto-shows on Homepage */
  startDate: string;
  endDate: string;
  badge: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  ctaLabel: string;
  href: string;
  image: string;
  imageAlt: string;
}

/**
 * Central Archive & Calendar of All Past & Upcoming Jayanti / Parva / Tyohar Spotlights.
 *
 * How it works:
 * - On the Homepage, <FestivalSpotlightBanner /> checks today's IST date (YYYY-MM-DD)
 *   and automatically shows the matching festival when `enabled === true` and
 *   `startDate <= today <= endDate`.
 * - Once `endDate` passes, it automatically hides from the Homepage while staying
 *   safely archived here for future years and reference.
 */
export const FESTIVAL_SPOTLIGHT_ARCHIVE: FestivalSpotlightConfig[] = [
  // --- Archived / Past Festivals ---
  {
    id: "datta-jayanti-2026",
    enabled: true,
    startDate: "2026-12-22",
    endDate: "2026-12-23",
    badge: "आज का पावन पर्व",
    title: "श्री दत्त जयंती की हार्दिक शुभकामनाएँ",
    subtitle:
      "संत एकनाथ महाराज विरचित पावन श्री दत्त आरती ('त्रिगुणात्मक त्रैमूर्ती दत्त हा जाणा') शुद्ध मूल पाठ व सरल हिंदी भावार्थ सहित पढ़ें।",
    dateLabel: "पावन श्री दत्त जयंती • मार्गशीर्ष पूर्णिमा",
    ctaLabel: "श्री दत्त आरती पढ़ें",
    href: "/aarti/datta-aarti",
    image: "/images/deities/shri-datta-aarti.jpg",
    imageAlt: "भगवान श्री दत्तात्रेय — श्री दत्त जयंती पावन दर्शन",
  },

  // --- Upcoming Festivals (2027) — Auto-activate on their IST date windows ---
  {
    id: "makar-sankranti-2027",
    enabled: true,
    startDate: "2027-01-13",
    endDate: "2027-01-15",
    badge: "आज का पावन पर्व",
    title: "मकर संक्रांति एवं उत्तरायण पर्व की हार्दिक शुभकामनाएँ",
    subtitle:
      "भगवान श्री सूर्यदेव की पावन स्तुति — श्री आदित्यहृदयम् स्तोत्र एवं गायत्री मंत्र शुद्ध पाठ व भावार्थ सहित पढ़ें।",
    dateLabel: "पावन मकर संक्रांति • सूर्य उत्तरायण",
    ctaLabel: "आदित्यहृदयम् पढ़ें",
    href: "/stotra/aditya-hridayam",
    image: "/images/deities/bhagwan-surya.jpg",
    imageAlt: "भगवान श्री सूर्यदेव — मकर संक्रांति पावन दर्शन",
  },
  {
    id: "mahashivratri-2027",
    enabled: true,
    startDate: "2027-03-04",
    endDate: "2027-03-06",
    badge: "आज का पावन पर्व",
    title: "महाशिवरात्रि की हार्दिक शुभकामनाएँ",
    subtitle:
      "देवाधिदेव महादेव का पावन श्री महामृत्युंजय मंत्र, श्री शिव चालीसा एवं द्वादश ज्योतिर्लिंग दर्शन पढ़ें।",
    dateLabel: "पावन महाशिवरात्रि • फाल्गुन कृष्ण चतुर्दशी",
    ctaLabel: "महामृत्युंजय मंत्र पढ़ें",
    href: "/mantra/mahamrityunjaya-mantra",
    image: "/images/deities/bhagwan-shiv-mahamrityunjaya.jpg",
    imageAlt: "भगवान श्री शिव — महाशिवरात्रि पावन दर्शन",
  },
  {
    id: "hanuman-jayanti-2027",
    enabled: true,
    startDate: "2027-04-19",
    endDate: "2027-04-21",
    badge: "आज का पावन पर्व",
    title: "श्री हनुमान जयंती की हार्दिक शुभकामनाएँ",
    subtitle:
      "संकटमोचन श्री हनुमान जी का संपूर्ण श्री सुंदरकांड पाठ एवं श्री हनुमान चालीसा शुद्ध पाठ व सरल भावार्थ सहित पढ़ें।",
    dateLabel: "पावन श्री हनुमान जयंती • चैत्र पूर्णिमा",
    ctaLabel: "संपूर्ण सुंदरकांड पढ़ें",
    href: "/stotra/sundarkand-path",
    image: "/images/deities/shri-hanuman-sundarkand.jpg",
    imageAlt: "श्री हनुमान जी — श्री हनुमान जयंती पावन दर्शन",
  },
  {
    id: "ganesh-chaturthi-2027",
    enabled: true,
    startDate: "2027-09-03",
    endDate: "2027-09-14",
    badge: "पावन उत्सव",
    title: "श्री गणेशोत्सव की हार्दिक शुभकामनाएँ",
    subtitle:
      "विघ्नहर्ता श्री गणेश जी की पावन 'सुखकर्ता दुःखहर्ता' आरती एवं श्री गणपति अथर्वशीर्ष शुद्ध पाठ व भावार्थ सहित पढ़ें।",
    dateLabel: "पावन श्री गणेश चतुर्थी उत्सव",
    ctaLabel: "श्री गणपति आरती पढ़ें",
    href: "/aarti/sukhkarta-dukhharta",
    image: "/images/deities/shri-ganesh-aarti.jpg",
    imageAlt: "श्री गणेश जी — श्री गणेशोत्सव पावन दर्शन",
  },
];

/** Returns today's date in IST as YYYY-MM-DD */
export function getTodayIstIsoDate(now = new Date()): string {
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

/** Finds the active festival spotlight for the given IST YYYY-MM-DD date, or null if none today */
export function getActiveFestivalForDate(dateIso = getTodayIstIsoDate()): FestivalSpotlightConfig | null {
  for (const item of FESTIVAL_SPOTLIGHT_ARCHIVE) {
    if (!item.enabled) continue;
    if (dateIso >= item.startDate && dateIso <= item.endDate) {
      return item;
    }
  }
  return null;
}

export interface FestivalPosterPreset {
  id: string;
  label: string;
  dayBadgeText: string;
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  subtitle: string;
  verseText: string;
  meaningText: string;
  canonicalUrl: string;
  photoUrl: string;
  recommendedTheme: PosterThemeId;
  captionHi: string;
  captionMr: string;
}

/**
 * One-click Jayanti & Utsav presets for /admin/social-studio Festival Mode
 */
export const FESTIVAL_POSTER_PRESETS: FestivalPosterPreset[] = [
  {
    id: "datta-jayanti",
    label: "श्री दत्त जयंती",
    dayBadgeText: "पावन श्री दत्त जयंती",
    sectionKind: "sandhya",
    sectionLabel: "पावन पर्व • श्री दत्त जयंती",
    title: "श्री दत्त जयंती की हार्दिक शुभकामनाएँ",
    subtitle: "त्रिगुणात्मक त्रैमूर्ती भगवान श्री दत्तात्रेय को कोटि-कोटि नमन",
    verseText:
      "त्रिगुणात्मक त्रैमूर्ती दत्त हा जाणा।\nत्रिगुणी अवतार त्रैलोक्य राणा॥\nजय देव जय देव जय श्री गुरुदत्ता।\nआरती ओवाळिता हरली भवचिंता॥",
    meaningText:
      "संपूर्ण श्री दत्त आरती शुद्ध पाठ व सरल भावार्थ सहित पढ़ने हेतु divyaprabhavani.com/aarti/datta-aarti पर पधारें।",
    canonicalUrl: "https://divyaprabhavani.com/aarti/datta-aarti",
    photoUrl: "/images/deities/shri-datta-aarti.jpg",
    recommendedTheme: "temple-jharokha",
    captionHi:
      "🙏 श्री दत्त जयंती की आप सभी को हार्दिक शुभकामनाएँ!\n\nत्रिगुणात्मक त्रैमूर्ती भगवान श्री दत्तात्रेय की कृपा से आपके जीवन में ज्ञान, शांति और सद्बुद्धि का वास हो।\n\n📖 संपूर्ण श्री दत्त आरती (शुद्ध पाठ व भावार्थ) बिना विज्ञापन पढ़ें:\n🌐 https://divyaprabhavani.com/aarti/datta-aarti\n\n#ShriDattaJayanti #DattaJayanti #ShriDattatreya #DattaAarti #DivyaPrabhaVani #दिगंबरादिगंबरा #श्रीदत्तजयंती",
    captionMr:
      "🙏 श्री दत्त जयंतीच्या हार्दिक शुभेच्छा!\n\nत्रिगुणात्मक त्रैमूर्ती श्री गुरुदत्तांच्या कृपेने आपल्या जीवनात सुख, शांती व सद्बुद्धी नांदो.\n\n📖 संत एकनाथ महाराज विरचित संपूर्ण श्री दत्त आरती (विना-जाहिरात) वाचा:\n🌐 https://divyaprabhavani.com/aarti/datta-aarti\n\n#श्रीदत्तजयंती #DattaJayanti #ShriGurudatta #DattaAarti #DivyaPrabhaVani #दिगंबरादिगंबरा",
  },
  {
    id: "hanuman-jayanti",
    label: "श्री हनुमान जयंती",
    dayBadgeText: "पावन श्री हनुमान जयंती",
    sectionKind: "arunodaya",
    sectionLabel: "पावन पर्व • श्री हनुमान जयंती",
    title: "श्री हनुमान जयंती की हार्दिक शुभकामनाएँ",
    subtitle: "संकटमोचन महावीर श्री हनुमान जी को सादर प्रणाम",
    verseText:
      "बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।\nबल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥",
    meaningText:
      "संपूर्ण श्री हनुमान चालीसा व श्री सुंदरकांड पाठ हेतु divyaprabhavani.com पर पधारें।",
    canonicalUrl: "https://divyaprabhavani.com/stotra/sundarkand-path",
    photoUrl: "/images/deities/shri-hanuman-sundarkand.jpg",
    recommendedTheme: "sandhya-kumkum",
    captionHi:
      "🙏 श्री हनुमान जयंती की हार्दिक शुभकामनाएँ!\n\n📖 संपूर्ण श्री सुंदरकांड पाठ व श्री हनुमान चालीसा बिना विज्ञापन पढ़ें:\n🌐 https://divyaprabhavani.com/stotra/sundarkand-path\n\n#HanumanJayanti #ShriHanuman #Sundarkand #DivyaPrabhaVani",
    captionMr:
      "🙏 श्री हनुमान जयंतीच्या मनःपूर्वक शुभेच्छा!\n\n📖 संपूर्ण श्री सुंदरकांड पाठ विना-जाहिरात वाचा:\n🌐 https://divyaprabhavani.com/stotra/sundarkand-path\n\n#हनुमानजयंती #HanumanJayanti #DivyaPrabhaVani",
  },
  {
    id: "mahashivratri",
    label: "महाशिवरात्रि",
    dayBadgeText: "पावन महाशिवरात्रि",
    sectionKind: "arunodaya",
    sectionLabel: "पावन पर्व • महाशिवरात्रि",
    title: "महाशिवरात्रि की हार्दिक शुभकामनाएँ",
    subtitle: "देवाधिदेव महादेव भगवान श्री शिव को कोटि-कोटि नमन",
    verseText:
      "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥",
    meaningText:
      "श्री महामृत्युंजय मंत्र, शिव चालीसा एवं १२ ज्योतिर्लिंग दर्शन हेतु divyaprabhavani.com पर पधारें।",
    canonicalUrl: "https://divyaprabhavani.com/mantra/mahamrityunjaya-mantra",
    photoUrl: "/images/deities/bhagwan-shiv-mahamrityunjaya.jpg",
    recommendedTheme: "sandhya-kumkum",
    captionHi:
      "🙏 महाशिवरात्रि की पावन शुभकामनाएँ! हर हर महादेव!\n\n📖 श्री महामृत्युंजय मंत्र एवं भावार्थ बिना विज्ञापन पढ़ें:\n🌐 https://divyaprabhavani.com/mantra/mahamrityunjaya-mantra\n\n#Mahashivratri #HarHarMahadev #MahamrityunjayaMantra #DivyaPrabhaVani",
    captionMr:
      "🙏 महाशिवरात्रीच्या हार्दिक शुभेच्छा! हर हर महादेव!\n\n📖 श्री महामृत्युंजय मंत्र व अर्थ विना-जाहिरात वाचा:\n🌐 https://divyaprabhavani.com/mantra/mahamrityunjaya-mantra\n\n#महाशिवरात्री #Mahashivratri #DivyaPrabhaVani",
  },
  {
    id: "ganesh-utsav",
    label: "श्री गणेश चतुर्थी / संकष्टी",
    dayBadgeText: "पावन श्री गणेश उत्सव",
    sectionKind: "sandhya",
    sectionLabel: "पावन पर्व • श्री गणेश वंदना",
    title: "श्री गणेशोत्सव की हार्दिक शुभकामनाएँ",
    subtitle: "विघ्नहर्ता मंगलमूर्ती श्री गणेश जी को सादर प्रणाम",
    verseText:
      "सुखकर्ता दुःखहर्ता वार्ता विघ्नाची।\nनुरवी पुरवी प्रेम कृपा जयाची॥\nजय देव जय देव जय मंगलमूर्ती।\nदर्शनमात्रे मनकामना पुरती॥",
    meaningText:
      "श्री गणपति आरती व गणपति अथर्वशीर्ष हेतु divyaprabhavani.com पर पधारें।",
    canonicalUrl: "https://divyaprabhavani.com/aarti/sukhkarta-dukhharta",
    photoUrl: "/images/deities/shri-ganesh-aarti.jpg",
    recommendedTheme: "chandan-gold",
    captionHi:
      "🙏 श्री गणेशोत्सव की हार्दिक शुभकामनाएँ! गणपति बप्पा मोरया!\n\n📖 संपूर्ण 'सुखकर्ता दुःखहर्ता' श्री गणपति आरती बिना विज्ञापन पढ़ें:\n🌐 https://divyaprabhavani.com/aarti/sukhkarta-dukhharta\n\n#GaneshChaturthi #GanpatiBappaMorya #SukhkartaDukhharta #DivyaPrabhaVani",
    captionMr:
      "🙏 श्री गणेशोत्सवाच्या हार्दिक शुभेच्छा! गणपती बाप्पा मोरया!\n\n📖 संपूर्ण 'सुखकर्ता दुःखहर्ता' आरती विना-जाहिरात वाचा:\n🌐 https://divyaprabhavani.com/aarti/sukhkarta-dukhharta\n\n#गणेशोत्सव #GanpatiBappaMorya #DivyaPrabhaVani",
  },
];
