export interface KavachRingConfig {
  slug: string;
  /** Optional horizontal center override in 1200x675 viewBox (default 600) */
  cx?: number;
  /** Pure Devanagari mantra filling the full upper half of the golden Kavach ring */
  upperHalfText: string;
  /** Pure Devanagari mantra filling the full lower half of the golden Kavach ring */
  lowerHalfText: string;
  /** Number of sacred lotus petals around the outer Kavach mandala */
  petalCount: 8 | 12 | 16;
  /** Subtle inner sacred geometry style */
  geometry: "lotus" | "shatkona" | "sudarshan" | "surya" | "vajra";
}

/**
 * Central Kavach Mandala Ring Registry (100% Spelling-Accurate Sanskrit).
 * Fills the entire 360° luminous golden Kavach shield ring with crisp upright
 * pure Devanagari mantras while keeping the wide inner circle clear of the deity's face & crown.
 */
export const KAVACH_RING_CONFIGS: Record<string, KavachRingConfig> = {
  "ganesh-kavach": {
    slug: "ganesh-kavach",
    upperHalfText: "✦  ॐ गं गणपतये नमः  ✦  वक्रतुण्ड महाकाय  ✦  ॐ गं गणपतये नमः  ✦",
    lowerHalfText: "✦  निर्विघ्नं कुरु मे देव  ✦  श्री गणेश कवचम्  ✦  ॐ गं गणपतये नमः  ✦",
    petalCount: 12,
    geometry: "lotus",
  },
  "shiv-kavach": {
    slug: "shiv-kavach",
    upperHalfText: "✦  ॐ नमः शिवाय  ✦  सर्वतः पातु शङ्करः  ✦  ॐ नमः शिवाय  ✦",
    lowerHalfText: "✦  सदाशिवो रक्षतु सर्वदा  ✦  श्री शिव कवचम्  ✦  ॐ नमः शिवाय  ✦",
    petalCount: 12,
    geometry: "shatkona",
  },
  "narayan-kavach": {
    slug: "narayan-kavach",
    upperHalfText: "✦  ॐ नमो भगवते वासुदेवाय  ✦  हरिर्विदध्यात् सर्वरक्षाम्  ✦  ॐ नमो नारायणाय  ✦",
    lowerHalfText: "✦  ॐ नमो नारायणाय  ✦  श्री नारायण कवचम्  ✦  ॐ नमो भगवते वासुदेवाय  ✦",
    petalCount: 16,
    geometry: "sudarshan",
  },
  "ram-raksha-stotra": {
    slug: "ram-raksha-stotra",
    cx: 475,
    upperHalfText: "✦  श्री राम जय राम जय जय राम  ✦  रामोऽखिलं वपुः पातु  ✦  श्री राम  ✦",
    lowerHalfText: "✦  श्री सीतारामचन्द्राय नमः  ✦  श्री राम रक्षा कवच  ✦  जय श्री राम  ✦",
    petalCount: 16,
    geometry: "surya",
  },
  "hanuman-kavach": {
    slug: "hanuman-kavach",
    upperHalfText: "✦  ॐ श्री हनुमते नमः  ✦  संकटमोचन रामदूत  ✦  ॐ श्री हनुमते नमः  ✦",
    lowerHalfText: "✦  बुद्धिर्बलं यशो धैर्यं  ✦  श्री हनुमान कवचम्  ✦  जय श्री हनुमान  ✦",
    petalCount: 12,
    geometry: "vajra",
  },
  "surya-kavach": {
    slug: "surya-kavach",
    upperHalfText: "✦  ॐ घृणिः सूर्याय नमः  ✦  आदित्यः पातु सर्वदा  ✦  ॐ सूर्याय नमः  ✦",
    lowerHalfText: "✦  तेजोराशिं जगत्पतिम्  ✦  श्री सूर्य कवचम्  ✦  ॐ भास्कराय नमः  ✦",
    petalCount: 16,
    geometry: "surya",
  },
  "shani-kavach": {
    slug: "shani-kavach",
    upperHalfText: "✦  ॐ शं शनैश्चराय नमः  ✦  नीलाञ्जनसमाभासम्  ✦  ॐ शनैश्चराय नमः  ✦",
    lowerHalfText: "✦  छायामार्तण्डसम्भूतम्  ✦  श्री शनि वज्रपंजर कवचम्  ✦  सौरीः पातु  ✦",
    petalCount: 12,
    geometry: "vajra",
  },
  "datta-kavach": {
    slug: "datta-kavach",
    upperHalfText: "✦  ॐ द्रां दत्तात्रेयाय नमः  ✦  दिगम्बरा श्रीपाद वल्लभ  ✦  श्री गुरुदत्त  ✦",
    lowerHalfText: "✦  त्रिगुणात्मक त्रैमूर्ती  ✦  श्री दत्त वज्र कवचम्  ✦  जय गुरुदत्त  ✦",
    petalCount: 12,
    geometry: "lotus",
  },
  "lakshmi-kavach": {
    slug: "lakshmi-kavach",
    upperHalfText: "✦  ॐ श्रीं महालक्ष्म्यै नमः  ✦  कमलवासिनी पातु  ✦  ॐ महालक्ष्म्यै नमः  ✦",
    lowerHalfText: "✦  सर्वमङ्गलमाङ्गल्ये  ✦  श्री महालक्ष्मी कवचम्  ✦  जय माँ लक्ष्मी  ✦",
    petalCount: 16,
    geometry: "lotus",
  },
  "saraswati-kavach": {
    slug: "saraswati-kavach",
    upperHalfText: "✦  ॐ ऐं सरस्वत्यै नमः  ✦  विद्यादात्री शारदा  ✦  ॐ सरस्वत्यै नमः  ✦",
    lowerHalfText: "✦  शुभ्रवस्त्रावृता देवी  ✦  श्री सरस्वती कवचम्  ✦  माँ शारदा पातु  ✦",
    petalCount: 12,
    geometry: "lotus",
  },
};

export function getKavachRingConfig(slug: string): KavachRingConfig | null {
  return KAVACH_RING_CONFIGS[slug] ?? null;
}
