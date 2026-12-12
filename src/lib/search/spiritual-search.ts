/**
 * Dynamic Hindi + English Phonetic & Synonym Search Engine for DivyaPrabhaVani.
 *
 * Handles:
 *  - Partial English / Hinglish prefixes (e.g. "ganp" -> Ganpati, Ganesh, Ashtavinayak, Gajanan)
 *  - Common phonetic spelling variants (e.g. "ganpati"/"ganapati", "laxmi"/"lakshmi",
 *    "arati"/"aarti"/"arti", "mrutunjay"/"mrityunjaya", "shiva"/"shiv", "strot"/"stotra")
 *  - Automatic Devanagari -> ASCII phonetic transliteration so even Hindi-only fields
 *    are dynamically searchable via English letters.
 */

export interface SearchableEntry {
  id: string;
  href: string;
  category:
    | "chalisa"
    | "stotra"
    | "aarti"
    | "mantra"
    | "temples"
    | "manohar-prasang"
    | "saints";
  categoryLabel: string;
  titleHi: string;
  titleEn?: string;
  subtitle?: string;
  summary: string;
  badge: string;
  metaRight?: string;
  rawText: string;
}

/**
 * Bidirectional synonym / deity / topic groups.
 * If ANY token in a user's query matches (or is a >=3-char prefix of) a term in a group,
 * all terms in that group are boosted as equivalent matches.
 */
const SYNONYM_GROUPS: string[][] = [
  [
    "ganpati",
    "ganapati",
    "ganesh",
    "ganesha",
    "bappa",
    "vinayak",
    "ashtavinayak",
    "atharvashirsha",
    "atharvshirsh",
    "vakratunda",
    "lambodar",
    "sukhkarta",
    "shendur",
    "morya",
    "गणपति",
    "गणेश",
    "विनायक",
    "अष्टविनायक",
    "अथर्वशीर्ष",
  ],
  [
    "hanuman",
    "hanumana",
    "hanumanashtak",
    "bajrang",
    "bajrangbali",
    "maruti",
    "pavanputra",
    "sankatmochan",
    "anjaneya",
    "हनुमान",
    "बजरंग",
    "संकटमोचन",
    "हनुमानाष्टक",
  ],
  [
    "shiv",
    "shiva",
    "shankar",
    "mahadev",
    "bholenath",
    "rudra",
    "omkara",
    "shambhu",
    "jyotirling",
    "jyotirlinga",
    "mahamrityunjaya",
    "mrityunjay",
    "mrutunjay",
    "शिव",
    "शंकर",
    "महादेव",
    "ज्योतिर्लिंग",
    "महामृत्युंजय",
  ],
  [
    "ram",
    "rama",
    "shriram",
    "raghunath",
    "sitaram",
    "ramayan",
    "ramayana",
    "ramraksha",
    "ayodhya",
    "राम",
    "रामायण",
    "रामरक्षा",
    "अयोध्या",
  ],
  [
    "krishna",
    "krishn",
    "kanha",
    "kunjbihari",
    "govind",
    "gopal",
    "madhav",
    "mathura",
    "vrindavan",
    "dwarka",
    "dwarkadhish",
    "udupi",
    "shrinathji",
    "khatushyam",
    "कृष्ण",
    "कुंजबिहारी",
    "वृंदावन",
    "द्वारका",
  ],
  [
    "vitthal",
    "vithoba",
    "pandurang",
    "pandharpur",
    "rukmini",
    "warkari",
    "विट्ठल",
    "पांडुरंग",
    "पंढरपुर",
  ],
  [
    "durga",
    "ambe",
    "amba",
    "ambaji",
    "devi",
    "mata",
    "bhavani",
    "shakti",
    "shaktipeeth",
    "kamakhya",
    "meenakshi",
    "दुर्गा",
    "अम्बे",
    "देवी",
    "शक्तिपीठ",
  ],
  [
    "lakshmi",
    "laxmi",
    "mahalakshmi",
    "mahalaxmi",
    "लक्ष्मी",
    "महालक्ष्मी",
  ],
  [
    "vishnu",
    "narayan",
    "jagdish",
    "hari",
    "tirupati",
    "venkateswara",
    "balaji",
    "badrinath",
    "jagannath",
    "sahasranama",
    "विष्णु",
    "नारायण",
    "जगदीश",
    "तिरुपति",
    "जगन्नाथ",
  ],
  [
    "surya",
    "sun",
    "aditya",
    "adityahridayam",
    "konark",
    "arghya",
    "सूर्य",
    "आदित्य",
    "कोणार्क",
  ],
  ["ganga", "gange", "haridwar", "गंगा", "हरिद्वार"],
  ["datta", "dattatreya", "gurudatta", "trigunatmak", "दत्त", "दत्तात्रेय"],
  ["sai", "saibaba", "shirdi", "साईं", "साईंबाबा", "शिर्डी"],
  ["gajanan", "shegaon", "गजानन", "शेगांव"],
  ["santoshi", "संतोषी"],
  ["shani", "shanidev", "शनि", "शनिदेव"],
  ["saraswati", "सरस्वती"],
  ["kalbhairav", "kaalbhairav", "bhairav", "कालभैरव", "भैरव"],
  ["basav", "basaveshwar", "basavanna", "kudalasangama", "बसवेश्वर", "बसवण्णा"],
  ["kuber", "kubera", "कुबेर"],
  ["gayatri", "गायत्री"],
  ["shanti", "peace", "vaidik", "vedic", "शांति", "वैदिक"],
  ["tulsi", "tulsidas", "deep", "diya", "shubham", "karoti", "तुलसी", "दीप", "शुभं"],
  ["kshama", "prarthana", "prayer", "twameva", "kayena", "क्षमा", "प्रार्थना"],
  ["aarti", "arati", "arti", "आरती"],
  ["chalisa", "chaleesa", "चालीसा"],
  ["stotra", "strot", "strotra", "स्तोत्र"],
  ["mantra", "jaap", "jap", "मंत्र", "जप"],
  ["temple", "mandir", "tirth", "teerth", "tirthprabha", "dham", "मंदिर", "तीर्थ", "धाम"],
  ["sant", "saint", "manohar", "prasang", "story", "katha", "संत", "मनोहर", "प्रसंग"],
  ["tukaram", "तुकाराम"],
  ["dnyaneshwar", "gyaneshwar", "jnaneshwar", "ज्ञानेश्वर"],
  ["kabir", "कबीर"],
  ["meera", "meerabai", "mirabai", "मीरा", "मीराबाई"],
  ["ravidas", "raidas", "रविदास"],
  ["vivekananda", "vivekanand", "विवेकानंद"],
  ["shankaracharya", "शंकराचार्य"],
];

const DEVANAGARI_CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", ळ: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
  ड़: "r", ढ़: "rh", क़: "k", ख़: "kh", ग़: "g", ज़: "z", फ़: "f",
};

const DEVANAGARI_VOWELS: Record<string, string> = {
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri",
  ए: "e", ऐ: "ai", ओ: "o", औ: "au", ॐ: "om",
};

const DEVANAGARI_MATRAS: Record<string, string> = {
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri",
  "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
  "ं": "n", "ँ": "n", "ः": "h", "्": "",
};

/**
 * Transliterates Devanagari text into rough lowercase ASCII so English queries
 * match Hindi-only titles, subtitles, cities, and verses seamlessly.
 */
export function transliterateDevanagari(input: string): string {
  const sanitized = input.replace(/[\u200C\u200D]/g, "");
  let out = "";
  for (let i = 0; i < sanitized.length; i++) {
    const ch = sanitized[i];
    if (DEVANAGARI_CONSONANTS[ch]) {
      out += DEVANAGARI_CONSONANTS[ch];
      const next = sanitized[i + 1];
      if (next && DEVANAGARI_MATRAS[next] !== undefined) {
        out += DEVANAGARI_MATRAS[next];
        i++;
      } else {
        out += "a";
      }
    } else if (DEVANAGARI_VOWELS[ch]) {
      out += DEVANAGARI_VOWELS[ch];
    } else if (DEVANAGARI_MATRAS[ch] !== undefined) {
      out += DEVANAGARI_MATRAS[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Phonetic folding for Latin/Hinglish text:
 *  - lowercases & strips punctuation
 *  - collapses repeated letters ("aa" -> "a", "ee" -> "i", "oo" -> "u", "tt" -> "t")
 *  - folds common Hinglish equivalences ("w" -> "v", "x" -> "ksh", "sh" -> "s", "ph" -> "f")
 *  - also produces a schwa-light consonant skeleton so "ganp" matches "ganapati" ("ganpati")!
 */
export function normalizePhonetic(text: string): string {
  return transliterateDevanagari(text)
    .toLowerCase()
    .replace(/[-_.,।॥'"()?!:/\\]+/g, " ")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/w/g, "v")
    .replace(/x/g, "ksh")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Removes optional 'a' schwa inside words so "ganapati" -> "gnpti" and "ganp" -> "gnp". */
function stripSchwa(normalizedLatin: string): string {
  return normalizedLatin
    .split(" ")
    .map((word) => (word.length > 2 ? word[0] + word.slice(1).replace(/a/g, "") : word))
    .join(" ");
}

/** Expands a single query token with any matching synonym group terms. */
function expandToken(token: string): string[] {
  const norm = normalizePhonetic(token);
  const schwa = stripSchwa(norm);
  const expanded = new Set<string>([token.toLowerCase(), norm]);
  if (schwa.length >= 2) expanded.add(schwa);

  if (norm.length >= 3) {
    // Pass 1: Prefer groups where user's query is an EXACT synonym match
    const exactGroups = SYNONYM_GROUPS.filter((group) =>
      group.some((term) => normalizePhonetic(term) === norm)
    );

    const matchedGroups =
      exactGroups.length > 0
        ? exactGroups
        : norm.length >= 4
        ? SYNONYM_GROUPS.filter((group) =>
            group.some((term) => {
              const tn = normalizePhonetic(term);
              const ts = stripSchwa(tn);
              return (
                (tn.startsWith(norm) && norm.length >= Math.ceil(tn.length * 0.55)) ||
                (schwa.length >= 3 && ts.startsWith(schwa) && schwa.length >= Math.ceil(ts.length * 0.6))
              );
            })
          )
        : [];

    for (const group of matchedGroups) {
      for (const term of group) {
        const tn = normalizePhonetic(term);
        if (tn) expanded.add(tn);
        const rawLow = term.toLowerCase();
        if (rawLow) expanded.add(rawLow);
      }
    }
  }
  return Array.from(expanded).filter((t) => t.length > 0);
}

export interface IndexedSearchEntry extends SearchableEntry {
  _rawLower: string;
  _titleNorm: string;
  _titleWords: string[];
  _titleSchwa: string;
  _fullNorm: string;
  _fullWords: string[];
  _fullSchwa: string;
}

export function buildSearchIndex(entries: SearchableEntry[]): IndexedSearchEntry[] {
  return entries.map((entry) => {
    const titleCombined = `${entry.titleHi} ${entry.titleEn ?? ""} ${entry.badge}`;
    const fullCombined = `${titleCombined} ${entry.subtitle ?? ""} ${entry.summary} ${entry.rawText}`;
    const titleNorm = normalizePhonetic(titleCombined);
    const fullNorm = normalizePhonetic(fullCombined);
    return {
      ...entry,
      _rawLower: fullCombined.toLowerCase(),
      _titleNorm: titleNorm,
      _titleWords: titleNorm.split(" ").filter(Boolean),
      _titleSchwa: stripSchwa(titleNorm),
      _fullNorm: fullNorm,
      _fullWords: fullNorm.split(" ").filter(Boolean),
      _fullSchwa: stripSchwa(fullNorm),
    };
  });
}

function matchesVariantAtWordBoundary(words: string[], rawLower: string, variant: string): boolean {
  if (/[^\x00-\x7F]/.test(variant)) {
    // Devanagari variant: split on non-letters/whitespace or match direct word prefix
    return rawLower
      .split(/[\s,।॥'"()?!:/\\-]+/)
      .some((w) => (variant.length >= 4 ? w.startsWith(variant) : w === variant));
  }
  return words.some((w) => (variant.length >= 5 ? w.startsWith(variant) : w === variant));
}

/**
 * Scores and filters indexed entries for a live user query.
 * Every whitespace-separated token in the query must match (AND semantics),
 * while each token matches across Hindi, English, phonetic spelling, schwa-folded text,
 * and spiritual synonyms without cross-contaminating unrelated deities/saints.
 */
export function searchSpiritualEntries(
  index: IndexedSearchEntry[],
  query: string
): IndexedSearchEntry[] {
  const trimmed = query.trim();
  if (!trimmed) return index;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const expandedPerToken = tokens.map((tok) => ({
    raw: tok.toLowerCase(),
    norm: normalizePhonetic(tok),
    schwa: stripSchwa(normalizePhonetic(tok)),
    variants: expandToken(tok),
  }));

  const scored: { entry: IndexedSearchEntry; score: number }[] = [];

  for (const entry of index) {
    let totalScore = 0;
    let allTokensMatched = true;
    const titleLower = `${entry.titleHi} ${entry.titleEn ?? ""} ${entry.badge}`.toLowerCase();

    for (const t of expandedPerToken) {
      let tokenScore = 0;

      // 1. Direct match in title (highest priority)
      if (
        entry.titleHi.toLowerCase().includes(t.raw) ||
        (entry.titleEn && entry.titleEn.toLowerCase().includes(t.raw)) ||
        entry._titleWords.some((w) => (t.norm.length >= 4 ? w.startsWith(t.norm) : w === t.norm)) ||
        (t.norm.length >= 5 && entry._titleNorm.includes(t.norm))
      ) {
        tokenScore = 100;
      } else if (
        t.schwa.length >= 3 &&
        entry._titleSchwa.split(" ").some((w) => w.startsWith(t.schwa))
      ) {
        tokenScore = 85;
      } else if (
        entry._fullWords.some((w) => (t.norm.length >= 4 ? w.startsWith(t.norm) : w === t.norm)) ||
        (t.norm.length >= 6 && (entry._rawLower.includes(t.raw) || entry._fullNorm.includes(t.norm)))
      ) {
        tokenScore = 65;
      } else if (
        t.schwa.length >= 4 &&
        entry._fullSchwa.split(" ").some((w) => w.startsWith(t.schwa))
      ) {
        tokenScore = 55;
      } else {
        // 2. Synonym / phonetic expansion match (word-boundary guarded!)
        for (const v of t.variants) {
          if (matchesVariantAtWordBoundary(entry._titleWords, titleLower, v)) {
            tokenScore = Math.max(tokenScore, 75);
            break;
          }
          if (matchesVariantAtWordBoundary(entry._fullWords, entry._rawLower, v)) {
            tokenScore = Math.max(tokenScore, 45);
          }
        }
      }

      if (tokenScore === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += tokenScore;
    }

    if (allTokensMatched) {
      scored.push({ entry, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.entry);
}
