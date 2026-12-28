import type { ContentItem, Temple } from "@/lib/schemas/spiritual";
import { getLocalizedText } from "@/lib/schemas/spiritual";

export interface FaqEntry {
  question: string;
  answer: string;
}

const MODULE_HINGLISH_LABEL: Record<string, string> = {
  chalisa: "Chalisa Lyrics & Meaning in Hindi",
  aarti: "Aarti Lyrics & Meaning in Hindi",
  stotra: "Stotra Path & Meaning in Hindi",
  mantra: "Mantra Meaning, Vidhi & Benefits",
  "manohar-prasang": "Sant Prasang & Spiritual Story in Hindi",
};

const MODULE_HINDI_LABEL: Record<string, string> = {
  chalisa: "चालीसा",
  aarti: "आरती",
  stotra: "स्तोत्र",
  mantra: "मंत्र",
  "manohar-prasang": "संत प्रसंग",
};

const DEITY_KEYWORDS: Array<{ key: string; tokens: string[] }> = [
  { key: "ganesh", tokens: ["गणेश", "गणपति", "विनायक", "ganesh", "ganapati", "vinayak"] },
  { key: "hanuman", tokens: ["हनुमान", "बजरंग", "मारुति", "सुंदरकांड", "hanuman", "bajrang", "maruti", "sundarkand"] },
  { key: "shiv", tokens: ["शिव", "महादेव", "शंकर", "रुद्र", "मृत्युंजय", "ज्योतिर्लिंग", "shiv", "shiva", "mahadev", "shankar", "jyotirling"] },
  { key: "durga", tokens: ["दुर्गा", "अम्बे", "अंबा", "चंडी", "कामाख्या", "देवी", "माता", "भवानी", "durga", "devi", "ambe", "kamakhya", "shakti"] },
  { key: "lakshmi", tokens: ["लक्ष्मी", "महालक्ष्मी", "गौरी", "lakshmi", "gauri"] },
  { key: "vishnu", tokens: ["विष्णु", "नारायण", "जगदीश", "कृष्ण", "गीता", "द्वारका", "vishnu", "narayan", "krishna", "gita"] },
  { key: "ram", tokens: ["राम", "रामायण", "सियाराम", "अयोध्या", "ram", "rama", "ramayan"] },
  { key: "surya", tokens: ["सूर्य", "आदित्य", "गायत्री", "surya", "aditya", "gayatri"] },
  { key: "datta", tokens: ["दत्त", "दत्तात्रेय", "गुरुदत्त", "स्वामी समर्थ", "datta", "dattatreya", "gurudatta"] },
  { key: "saraswati", tokens: ["सरस्वती", "शारदा", "saraswati"] },
];

function extractDeityKeys(text: string): string[] {
  const lower = (text || "").toLowerCase();
  const matched: string[] = [];
  for (const group of DEITY_KEYWORDS) {
    if (group.tokens.some((tok) => lower.includes(tok))) {
      matched.push(group.key);
    }
  }
  return matched;
}

/**
 * 1. Bilingual (Devanagari + Hinglish/English) Metadata for every [module]/[slug] page
 */
export function buildBilingualContentMetadata(item: ContentItem): {
  title: string;
  description: string;
  keywords: string[];
} {
  const titleHi = getLocalizedText(item.title, "hi");
  const titleEn = item.title.en?.trim() || "";
  const rawMetaTitle = getLocalizedText(item.seo?.metaTitle, "hi")?.trim() || "";
  const hinglishSuffix = MODULE_HINGLISH_LABEL[item.moduleId] || "Lyrics & Meaning in Hindi";

  // Ensure both Devanagari AND Hinglish appear in <title> without duplicating brand name
  const cleanedRaw = rawMetaTitle.replace(/\s*\|\s*दिव्य प्रभा वाणी.*$/i, "").trim();
  const baseHi = cleanedRaw || `${titleHi} — शुद्ध पाठ एवं भावार्थ`;
  const hasLatin = /[A-Za-z]{4,}/.test(baseHi);
  const title = hasLatin
    ? baseHi
    : titleEn
      ? `${baseHi} | ${titleEn} (${hinglishSuffix})`
      : `${baseHi} | ${hinglishSuffix}`;

  const rawDesc =
    getLocalizedText(item.seo?.metaDescription, "hi") ||
    getLocalizedText(item.summary, "hi");
  const description =
    titleEn && !rawDesc.toLowerCase().includes(titleEn.toLowerCase())
      ? `${rawDesc} Read ${titleEn} (${hinglishSuffix}) ad-free on DivyaPrabhaVani.`
      : rawDesc;

  const autoKeywords = [
    titleHi,
    ...(titleEn ? [titleEn, `${titleEn} in Hindi`, `${titleEn} Lyrics`, `${titleEn} Meaning`] : []),
    `${titleHi} पाठ`,
    `${titleHi} अर्थ सहित`,
    ...(item.deity ? [item.deity] : []),
    ...(item.seo?.keywords ?? []),
  ];
  const keywords = Array.from(new Set(autoKeywords.filter(Boolean)));

  return { title, description, keywords };
}

/**
 * 2 & 3. Long-Tail Reading Guide + Authentic FAQ Entries (also powers FAQPage JSON-LD)
 */
export function buildContentFaqs(item: ContentItem, relatedTemple?: Temple | null): FaqEntry[] {
  const titleHi = getLocalizedText(item.title, "hi");
  const moduleHindi = MODULE_HINDI_LABEL[item.moduleId] || "पाठ";
  const verseCount = item.blocks.filter((b) => b.type === "verse_block").length;
  const hasMeanings = item.blocks.some((b) => b.type === "verse_block" && Boolean(b.meaning?.hi));

  const slotHint = item.ritualSlot?.includes("arunodaya")
    ? "प्रातःकाल स्नान के उपरांत (अरुणोदय वेला में)"
    : item.ritualSlot?.includes("sandhya")
      ? "सायंकाल संध्या दीप प्रज्वलित कर (संध्या वेला में)"
      : "प्रातः अथवा संध्याकाल में शांत मन से";

  const faqs: FaqEntry[] = [
    {
      question: `${titleHi} पढ़ने का सही समय, विधि और अनुमानित समय क्या है?`,
      answer: `${titleHi} का पाठ ${slotHint} स्वच्छ स्थान पर बैठकर श्रद्धापूर्वक करना उत्तम माना जाता है। इस संपूर्ण ${moduleHindi} के शांत पाठ में सामान्यतः लगभग ${item.readingTimeMin} मिनट का समय लगता है। आप ऊपर दिए 'शुद्ध पाठ' या 'भावार्थ सहित' विकल्प से अपनी सुविधा अनुसार पढ़ सकते हैं।`,
    },
    {
      question: `क्या यहाँ ${titleHi} का शुद्ध मूल पाठ और सरल हिंदी भावार्थ उपलब्ध है?`,
      answer: hasMeanings
        ? `जी हाँ, दिव्य प्रभा वाणी पर ${titleHi} के कुल ${verseCount > 0 ? `${verseCount} प्रमुख खंड/पद` : "संपूर्ण पाठ"} शुद्ध मूल रूप में तथा सरल, प्रामाणिक हिंदी भावार्थ सहित बिना किसी विज्ञापन व लॉगिन के उपलब्ध हैं।`
        : `जी हाँ, दिव्य प्रभा वाणी पर ${titleHi} का शुद्ध एवं सुस्पष्ट पाठ बड़े अक्षरों (A+/A-) तथा ऑटो-स्क्रॉल सुविधा के साथ पूर्णतः विज्ञापन-मुक्त उपलब्ध है।`,
    },
  ];

  if (item.verification?.sources && item.verification.sources.length > 0) {
    const sourceList = item.verification.sources.map((s) => s.title).join("; ");
    faqs.push({
      question: `${titleHi} का प्रामाणिक मूल स्रोत व परंपरा क्या है?`,
      answer: `यह पाठ पारंपरिक एवं प्रमाणित स्रोतों के आधार पर संकलित व संपादित किया गया है। प्रमुख संदर्भ: ${sourceList}।`,
    });
  }

  if (relatedTemple) {
    const templeName = getLocalizedText(relatedTemple.name, "hi");
    faqs.push({
      question: `${item.deity || titleHi} से जुड़ा प्रमुख पावन तीर्थ कौन-सा है?`,
      answer: `${templeName} (${relatedTemple.location.city}, ${relatedTemple.location.state}) इस आराध्य परंपरा का अत्यंत प्रसिद्ध पावन तीर्थ है। आप नीचे दिए लिंक से मंदिर का प्रमाणित इतिहास, दर्शन समय और यात्रा जानकारी पढ़ सकते हैं।`,
    });
  }

  return faqs;
}

/**
 * 4. Smart Deity-Matched Hub & Spoke Internal Linking for [module]/[slug]
 */
export function selectRelatedContents(
  item: ContentItem,
  allPublished: ContentItem[],
  limit = 4
): ContentItem[] {
  const itemDeities = extractDeityKeys(`${item.deity || ""} ${getLocalizedText(item.title, "hi")} ${item.slug}`);
  const itemCats = new Set(item.categoryIds || []);
  const itemSlots = new Set(item.ritualSlot || []);

  const scored = allPublished
    .filter((c) => !(c.moduleId === item.moduleId && c.slug === item.slug))
    .map((candidate) => {
      let score = 0;
      const candDeities = extractDeityKeys(
        `${candidate.deity || ""} ${getLocalizedText(candidate.title, "hi")} ${candidate.slug}`
      );
      const sharedDeities = candDeities.filter((d) => itemDeities.includes(d)).length;
      score += sharedDeities * 12;

      for (const cat of candidate.categoryIds || []) {
        if (itemCats.has(cat)) score += 5;
      }
      if (candidate.moduleId === item.moduleId) score += 2;
      for (const slot of candidate.ritualSlot || []) {
        if (itemSlots.has(slot)) score += 1;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || (a.candidate.order ?? 99) - (b.candidate.order ?? 99));

  return scored.slice(0, limit).map((s) => s.candidate);
}

/**
 * Find matching related temple for a devotional text (explicit relatedTempleSlug first, else deity match)
 */
export function findRelatedTempleForContent(
  item: ContentItem,
  allTemples: Temple[]
): Temple | null {
  if (item.relatedTempleSlug) {
    const exact = allTemples.find((t) => t.slug === item.relatedTempleSlug);
    if (exact) return exact;
  }
  const itemDeities = extractDeityKeys(`${item.deity || ""} ${getLocalizedText(item.title, "hi")} ${item.slug}`);
  if (itemDeities.length === 0) return null;

  for (const temple of allTemples) {
    const tDeities = extractDeityKeys(
      `${getLocalizedText(temple.deity, "hi")} ${getLocalizedText(temple.name, "hi")} ${temple.slug}`
    );
    if (tDeities.some((d) => itemDeities.includes(d))) {
      return temple;
    }
  }
  return null;
}

/**
 * 1. Bilingual (Devanagari + Hinglish/English) Metadata for /temples/[slug]
 */
export function buildBilingualTempleMetadata(temple: Temple): {
  title: string;
  description: string;
  keywords: string[];
} {
  const nameHi = getLocalizedText(temple.name, "hi");
  const nameEn = temple.name.en?.trim() || "";
  const rawMetaTitle = getLocalizedText(temple.seo?.metaTitle, "hi")?.trim() || "";
  const cleanedRaw = rawMetaTitle.replace(/\s*\|\s*दिव्य प्रभा वाणी.*$/i, "").trim();
  const baseHi = cleanedRaw || `${nameHi} (${temple.location.city}) — इतिहास, दर्शन समय एवं यात्रा जानकारी`;
  const hasLatin = /[A-Za-z]{4,}/.test(baseHi);

  const title = hasLatin
    ? baseHi
    : nameEn
      ? `${baseHi} | ${nameEn} History, Darshan & Timings`
      : `${baseHi} | Temple History & Darshan Guide`;

  const rawDesc =
    getLocalizedText(temple.seo?.metaDescription, "hi") ||
    getLocalizedText(temple.summary, "hi");
  const description =
    nameEn && !rawDesc.toLowerCase().includes(nameEn.toLowerCase())
      ? `${rawDesc} Complete guide to ${nameEn} (${temple.location.city}, ${temple.location.state}) — history, darshan timings, and festivals.`
      : rawDesc;

  const autoKeywords = [
    nameHi,
    `${nameHi} इतिहास`,
    `${nameHi} दर्शन समय`,
    temple.location.city,
    temple.location.state,
    ...(nameEn
      ? [nameEn, `${nameEn} temple`, `${nameEn} timings`, `${nameEn} history`]
      : []),
    ...(temple.seo?.keywords ?? []),
  ];
  const keywords = Array.from(new Set(autoKeywords.filter(Boolean)));

  return { title, description, keywords };
}

/**
 * 2 & 3. Authentic FAQ Entries for /temples/[slug] (also powers FAQPage JSON-LD)
 */
export function buildTempleFaqs(temple: Temple): FaqEntry[] {
  const nameHi = getLocalizedText(temple.name, "hi");
  const deityHi = getLocalizedText(temple.deity, "hi");
  const faqs: FaqEntry[] = [
    {
      question: `${nameHi} कहाँ स्थित है और यहाँ के प्रमुख आराध्य कौन हैं?`,
      answer: `${nameHi} भारत के ${temple.location.state} राज्य के ${temple.location.district} ज़िले में ${temple.location.city} में स्थित है। यहाँ के प्रमुख आराध्य ${deityHi} हैं।`,
    },
  ];

  if (temple.visitorInfo?.timings?.hi) {
    faqs.push({
      question: `${nameHi} में दर्शन का समय क्या है?`,
      answer: temple.visitorInfo.timings.hi,
    });
  }

  if (temple.visitorInfo?.howToReach?.hi) {
    faqs.push({
      question: `${nameHi} कैसे पहुँचें?`,
      answer: temple.visitorInfo.howToReach.hi,
    });
  }

  if (temple.festivals.length > 0) {
    const festNames = temple.festivals
      .slice(0, 4)
      .map((f) => getLocalizedText(f.name, "hi"))
      .join(", ");
    faqs.push({
      question: `${nameHi} में कौन-से प्रमुख पर्व एवं उत्सव मनाए जाते हैं?`,
      answer: `${nameHi} में ${festNames} अत्यंत श्रद्धा और भव्यता से मनाए जाते हैं।`,
    });
  }

  return faqs;
}

/**
 * 4. Smart Hub & Spoke: Related Devotional Texts for a Temple Page
 */
export function selectRelatedContentsForTemple(
  temple: Temple,
  allPublished: ContentItem[],
  limit = 4
): ContentItem[] {
  const tDeities = extractDeityKeys(
    `${getLocalizedText(temple.deity, "hi")} ${getLocalizedText(temple.name, "hi")} ${temple.slug}`
  );
  if (tDeities.length === 0) return [];

  return allPublished
    .filter((c) => {
      if (c.relatedTempleSlug === temple.slug) return true;
      const cDeities = extractDeityKeys(`${c.deity || ""} ${getLocalizedText(c.title, "hi")} ${c.slug}`);
      return cDeities.some((d) => tDeities.includes(d));
    })
    .slice(0, limit);
}
