import type { ContentItem, Saint, Temple } from "@/lib/schemas/spiritual";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import {
  STARTER_CONTENTS,
  STARTER_SAINTS,
  STARTER_TEMPLES,
} from "@/lib/seed/starter-data";
import { enrichTempleWithVerifiedPhoto } from "@/lib/seed/temple-wikimedia-photos";
import { BAL_SANSKAR_ITEMS } from "@/lib/seed/bal-sanskar-data";
import { DAILY_SHLOKAS } from "@/lib/seed/daily-shlokas";
import { SITE_URL } from "@/lib/seo/site-config";
import type { PosterThemeId } from "@/lib/admin/social-poster-canvas";

export type PosterSectionKind =
  | "arunodaya"
  | "sandhya"
  | "temples"
  | "manohar"
  | "dhyan"
  | "bal-sanskar"
  | "home";

export interface PosterVerseChoice {
  id: string;
  label: string;
  partLabel?: string;
  verseText: string;
  meaningText: string;
}

export type ScheduleSlotPeriod = "morning" | "evening";

export interface WeeklySlotItem {
  slotKey: string; // YYYY-MM-DD_morning or YYYY-MM-DD_evening
  dateIso: string; // YYYY-MM-DD
  dayOfWeek: number; // 0=Sun..6=Sat
  dayNameHi: string;
  slotPeriod: ScheduleSlotPeriod;
  slotLabelHi: string;
  recommendedPath: string;
  recommendedTheme: PosterThemeId;
  recommendedDayBadge: string;
  preferredVerseChoiceId?: string;
  source: ResolvedPosterSource;
}

export interface ResolvedPosterSource {
  canonicalUrl: string;
  pathname: string;
  sectionKind: PosterSectionKind;
  sectionLabel: string;
  title: string;
  subtitle: string;
  verseChoices: PosterVerseChoice[];
  optionalPhotoUrl?: string;
  optionalPhotoCredit?: string;
  defaultDayBadge: string;
  captionHi: string;
  captionMr: string;
}

export interface SelectablePageOption {
  path: string;
  label: string;
  group: string;
}

const SECTION_LABELS: Record<PosterSectionKind, string> = {
  arunodaya: "अरुणोदय पाठ",
  sandhya: "संध्या दीप",
  temples: "तीर्थप्रभा",
  manohar: "मनोहर संग्रह",
  dhyan: "ध्यान साधना",
  "bal-sanskar": "बाल संस्कार",
  home: "दिव्य प्रभा वाणी",
};

const SECTION_DAY_BADGES: Record<PosterSectionKind, string> = {
  arunodaya: "प्रातःकाल पावन स्मरण",
  sandhya: "साँझ की आरती एवं वंदना",
  temples: "पावन तीर्थ दर्शन",
  manohar: "संत वाणी एवं प्रसंग",
  dhyan: "शांत ध्यान एवं साधना",
  "bal-sanskar": "बाल संस्कार पाठशाला",
  home: "दैनिक आध्यात्मिक संगति",
};

function cleanUrlToPathname(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "/";
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const u = new URL(trimmed);
      return normalizePath(u.pathname);
    }
  } catch {
    // treat as relative
  }
  return normalizePath(trimmed.split("?")[0].split("#")[0]);
}

function normalizePath(p: string): string {
  let clean = p.trim();
  if (!clean.startsWith("/")) clean = `/${clean}`;
  if (clean.length > 1 && clean.endsWith("/")) clean = clean.slice(0, -1);
  return clean || "/";
}

function shortenForPoster(text: string, maxLines = 6, maxChars = 310): string {
  const normalized = (text || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";
  const lines = normalized.split("\n").map((l) => l.trimEnd());
  const slicedLines = lines.slice(0, maxLines);
  let joined = slicedLines.join("\n").trim();
  if (joined.length > maxChars) {
    joined = `${joined.slice(0, maxChars - 1).trimEnd()}…`;
  } else if (lines.length > maxLines) {
    joined = `${joined}…`;
  }
  return joined;
}

function matchDeityPhoto(item: ContentItem): { url: string; credit: string } | null {
  if (item.heroImage?.externalUrl) {
    return {
      url: item.heroImage.externalUrl,
      credit: item.heroImage.credit || "दिव्य प्रभा वाणी",
    };
  }
  if (item.heroImage?.publicPath) {
    return {
      url: item.heroImage.publicPath,
      credit: "दिव्य प्रभा वाणी कलात्मक चित्रण",
    };
  }
  const haystack = `${item.slug} ${item.deity || ""} ${item.categoryIds.join(" ")}`.toLowerCase();
  if (haystack.includes("gauri") || haystack.includes("गौरी")) {
    return { url: "/images/deities/jyeshtha-gauri-original.jpg?v=2", credit: "मूल छायाचित्र · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("hanuman") || haystack.includes("sundarkand") || haystack.includes("bajrang") || haystack.includes("maruti")) {
    return { url: "/images/deities/shri-hanuman.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("ganesh") || haystack.includes("ganpati") || haystack.includes("sukhkarta") || haystack.includes("shendur")) {
    return { url: "/images/deities/shri-ganesh.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("shiv") || haystack.includes("mahamrityunjaya") || haystack.includes("kalabhairav") || haystack.includes("nirvan")) {
    return { url: "/images/deities/bhagwan-shiv.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("lakshmi") || haystack.includes("kanakadhara") || haystack.includes("kuber")) {
    return { url: "/images/deities/maa-lakshmi.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("durga") || haystack.includes("ambe") || haystack.includes("santoshi") || haystack.includes("saptashati")) {
    return { url: "/images/deities/maa-durga.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  if (haystack.includes("surya") || haystack.includes("aditya") || haystack.includes("gayatri")) {
    return { url: "/images/deities/bhagwan-surya.jpg?v=2", credit: "कलात्मक चित्रण · दिव्य प्रभा वाणी" };
  }
  return null;
}

function detectSectionKind(item: ContentItem): PosterSectionKind {
  if (item.moduleId === "manohar-prasang") return "manohar";
  if (item.moduleId === "aarti") return "sandhya";
  if (item.ritualSlot?.includes("sandhya") && !item.ritualSlot?.includes("arunodaya")) {
    return "sandhya";
  }
  return "arunodaya";
}

function splitLongTextForSeries(
  text: string,
  maxLinesPerChunk = 5,
  maxCharsPerChunk = 270
): string[] {
  const normalized = (text || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const rawLines = normalized
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  // If short enough as a single card, keep as one chunk
  if (rawLines.length <= maxLinesPerChunk && normalized.length <= maxCharsPerChunk) {
    return [rawLines.join("\n")];
  }

  // Group into balanced stanzas/chunks (2 or 4 lines preferred for devotional readability)
  const chunks: string[] = [];
  let bucket: string[] = [];
  let bucketChars = 0;

  const flush = () => {
    if (bucket.length > 0) {
      chunks.push(bucket.join("\n"));
      bucket = [];
      bucketChars = 0;
    }
  };

  for (const line of rawLines) {
    if (line.length > maxCharsPerChunk) {
      flush();
      const sentences = line.split(/(?<=[।॥?!.])\s+/).filter(Boolean);
      let sBucket = "";
      for (const s of sentences) {
        if ((sBucket + " " + s).trim().length <= maxCharsPerChunk) {
          sBucket = (sBucket + " " + s).trim();
        } else {
          if (sBucket) chunks.push(sBucket);
          sBucket = s.length > maxCharsPerChunk ? `${s.slice(0, maxCharsPerChunk - 1).trimEnd()}…` : s;
        }
      }
      if (sBucket) chunks.push(sBucket);
      continue;
    }

    const nextChars = bucketChars + line.length + 1;
    if (bucket.length >= maxLinesPerChunk || nextChars > maxCharsPerChunk) {
      flush();
    }
    bucket.push(line);
    bucketChars += line.length + 1;
  }
  flush();

  return chunks.length > 0 ? chunks : [shortenForPoster(normalized, maxLinesPerChunk, maxCharsPerChunk)];
}

export function buildPosterCaptions(
  sectionLabel: string,
  title: string,
  canonicalUrl: string,
  excerpt: string,
  meaning: string
): { captionHi: string; captionMr: string } {
  const shortVerse = shortenForPoster(excerpt, 4, 210);
  const shortMeaning = shortenForPoster(meaning, 2, 160);
  const captionHi = [
    `🙏 ${title} — ${sectionLabel}`,
    shortVerse ? `\n"${shortVerse}"` : "",
    shortMeaning ? `\n✨ ${shortMeaning}` : "",
    `\n📖 संपूर्ण शुद्ध पाठ व अर्थ पढ़ेँ (निःशुल्क व विज्ञापन-मुक्त):\n🔗 ${canonicalUrl}\n\n(Instagram Bio में दिए लिंक से भी सीधा पढ़ें 🌐)`,
    `\n#DivyaPrabhaVani #दिव्यप्रभावाणी #Bhakti #SanatanDharma #IndianHeritage #DailyPrayer`,
  ]
    .filter(Boolean)
    .join("\n");

  const captionMr = [
    `🙏 ${title} — ${sectionLabel}`,
    shortVerse ? `\n"${shortVerse}"` : "",
    shortMeaning ? `\n✨ ${shortMeaning}` : "",
    `\n📖 संपूर्ण शुद्ध पाठ आणि भावार्थ वाचा (पूर्णपणे विनामूल्य व जाहिरात-मुक्त):\n🔗 ${canonicalUrl}\n\n(Instagram Bio मधील लिंकवरूनही थेट वाचा 🌐)`,
    `\n#DivyaPrabhaVani #दिव्यप्रभावाणी #Bhakti #MarathiBhakti #SanatanDharma`,
  ]
    .filter(Boolean)
    .join("\n");

  return { captionHi, captionMr };
}

function buildCaptions(
  sectionLabel: string,
  title: string,
  canonicalUrl: string,
  excerpt: string,
  meaning: string
): { captionHi: string; captionMr: string } {
  return buildPosterCaptions(sectionLabel, title, canonicalUrl, excerpt, meaning);
}

function toHindiDigits(input: number | string): string {
  const digits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  return String(input).replace(/\d/g, (d) => digits[Number(d)] || d);
}

function resolveContentItem(item: ContentItem, pathname: string): ResolvedPosterSource {
  const sectionKind = detectSectionKind(item);
  const sectionLabel = SECTION_LABELS[sectionKind];
  const title = getLocalizedText(item.title, "hi");
  const subtitle = getLocalizedText(item.subtitle, "hi") || item.deity || sectionLabel;
  const canonicalUrl = `${SITE_URL}${pathname}`;

  const rawChoices: Array<{
    id: string;
    baseLabel: string;
    verseText: string;
    meaningText: string;
  }> = [];

  for (const block of item.blocks) {
    if (block.type === "verse_block") {
      const baseLabel = block.label || `पद ${toHindiDigits(rawChoices.length + 1)}`;
      const meaningText = shortenForPoster(
        getLocalizedText(block.meaning, "hi") || getLocalizedText(item.summary, "hi"),
        3,
        210
      );
      const chunks = splitLongTextForSeries(block.originalText, 5, 270);
      chunks.forEach((chunk, idx) => {
        const subLabel =
          chunks.length > 1 ? `${baseLabel} (खंड ${toHindiDigits(idx + 1)})` : baseLabel;
        rawChoices.push({
          id: chunks.length > 1 ? `${block.id}::part-${idx + 1}` : block.id,
          baseLabel: subLabel,
          verseText: chunk,
          meaningText,
        });
      });
    } else if (block.type === "rich_text") {
      const baseHeading =
        getLocalizedText(block.heading, "hi") || `अंश ${toHindiDigits(rawChoices.length + 1)}`;
      const meaningText = shortenForPoster(getLocalizedText(item.summary, "hi"), 3, 200);
      const chunks = splitLongTextForSeries(getLocalizedText(block.body, "hi"), 5, 260);
      chunks.forEach((chunk, idx) => {
        const subLabel =
          chunks.length > 1 ? `${baseHeading} (खंड ${toHindiDigits(idx + 1)})` : baseHeading;
        rawChoices.push({
          id: chunks.length > 1 ? `${block.id}::part-${idx + 1}` : block.id,
          baseLabel: subLabel,
          verseText: chunk,
          meaningText,
        });
      });
    }
  }

  const totalParts = rawChoices.length;
  const verseChoices: PosterVerseChoice[] = rawChoices.map((rc, idx) => {
    let formattedBase = rc.baseLabel;
    if (item.slug === "hanuman-chalisa" && rc.baseLabel.startsWith("चौपाई")) {
      formattedBase = `${rc.baseLabel} (४० में से)`;
    }
    const partLabel =
      totalParts > 1
        ? `${formattedBase} • भाग ${toHindiDigits(idx + 1)}/${toHindiDigits(totalParts)}`
        : undefined;
    return {
      id: rc.id,
      label: partLabel || formattedBase,
      partLabel,
      verseText: rc.verseText,
      meaningText: rc.meaningText,
    };
  });

  if (verseChoices.length === 0) {
    verseChoices.push({
      id: "summary",
      label: "सारांश",
      verseText: title,
      meaningText: shortenForPoster(getLocalizedText(item.summary, "hi"), 4, 240),
    });
  }

  const photo = matchDeityPhoto(item);
  const first = verseChoices[0];
  const { captionHi, captionMr } = buildCaptions(
    sectionLabel,
    first.partLabel ? `${title} — ${first.partLabel}` : title,
    canonicalUrl,
    first.verseText,
    first.meaningText
  );

  return {
    canonicalUrl,
    pathname,
    sectionKind,
    sectionLabel,
    title,
    subtitle,
    verseChoices,
    optionalPhotoUrl: photo?.url,
    optionalPhotoCredit: photo?.credit,
    defaultDayBadge: SECTION_DAY_BADGES[sectionKind],
    captionHi,
    captionMr,
  };
}

function resolveTemple(templeRaw: Temple, pathname: string): ResolvedPosterSource {
  const temple = enrichTempleWithVerifiedPhoto(templeRaw);
  const title = getLocalizedText(temple.name, "hi");
  const subtitle = `${temple.location.city}, ${temple.location.state} • ${getLocalizedText(temple.deity, "hi")}`;
  const canonicalUrl = `${SITE_URL}${pathname}`;

  const verseChoices: PosterVerseChoice[] = [
    {
      id: "summary-history",
      label: "प्रमाणित इतिहास व दर्शन",
      verseText: shortenForPoster(getLocalizedText(temple.summary, "hi"), 5, 260),
      meaningText: shortenForPoster(getLocalizedText(temple.documentedHistory, "hi"), 3, 210),
    },
    {
      id: "legends",
      label: "पौराणिक एवं धार्मिक मान्यताएँ",
      verseText: shortenForPoster(getLocalizedText(temple.legendsAndBeliefs, "hi"), 6, 300),
      meaningText: `${temple.location.city}, ${temple.location.state} — संपूर्ण इतिहास, स्थापत्य व दर्शन जानकारी वेबसाइट पर पढ़ें।`,
    },
    {
      id: "visiting",
      label: "स्थापत्य व दर्शन समय",
      verseText: shortenForPoster(
        temple.architecture
          ? getLocalizedText(temple.architecture, "hi")
          : getLocalizedText(temple.summary, "hi"),
        5,
        260
      ),
      meaningText: temple.visitorInfo?.timings
        ? shortenForPoster(getLocalizedText(temple.visitorInfo.timings, "hi"), 3, 200)
        : `${temple.location.city}, ${temple.location.state} — दर्शन जानकारी वेबसाइट पर देखें।`,
    },
  ];

  const photoUrl = temple.heroImage?.externalUrl || temple.heroImage?.publicPath || "/images/deities/home-tirthprabha-banner.jpg?v=2";
  const photoCredit = temple.heroImage?.credit
    ? `साभार: ${temple.heroImage.credit}${temple.heroImage.license ? ` · ${temple.heroImage.license}` : ""} · Wikimedia Commons`
    : "दिव्य प्रभा वाणी";

  const first = verseChoices[0];
  const { captionHi, captionMr } = buildCaptions(
    "तीर्थप्रभा",
    title,
    canonicalUrl,
    first.verseText,
    first.meaningText
  );

  return {
    canonicalUrl,
    pathname,
    sectionKind: "temples",
    sectionLabel: SECTION_LABELS.temples,
    title,
    subtitle,
    verseChoices,
    optionalPhotoUrl: photoUrl,
    optionalPhotoCredit: photoCredit,
    defaultDayBadge: SECTION_DAY_BADGES.temples,
    captionHi,
    captionMr,
  };
}

function resolveSaint(saint: Saint, pathname: string): ResolvedPosterSource {
  const title = getLocalizedText(saint.name, "hi");
  const subtitle = getLocalizedText(saint.era, "hi") || "संत परंपरा";
  const canonicalUrl = `${SITE_URL}${pathname}`;

  const verseChoices: PosterVerseChoice[] = [
    {
      id: "bio",
      label: "संत परिचय एवं वाणी",
      verseText: shortenForPoster(getLocalizedText(saint.summary, "hi"), 5, 260),
      meaningText: shortenForPoster(getLocalizedText(saint.biography, "hi"), 3, 210),
    },
    ...saint.keyTeachings.map((teaching, idx) => ({
      id: `teaching-${idx}`,
      label: `संत उपदेश ${idx + 1}`,
      verseText: shortenForPoster(getLocalizedText(teaching, "hi"), 5, 280),
      meaningText: `${title} — संपूर्ण जीवन चरित्र एवं प्रेरक प्रसंग दिव्य प्रभा वाणी पर पढ़ें।`,
    })),
  ];

  const first = verseChoices[0];
  const { captionHi, captionMr } = buildCaptions(
    "मनोहर संग्रह",
    title,
    canonicalUrl,
    first.verseText,
    first.meaningText
  );

  return {
    canonicalUrl,
    pathname,
    sectionKind: "manohar",
    sectionLabel: SECTION_LABELS.manohar,
    title,
    subtitle,
    verseChoices,
    optionalPhotoUrl: "/images/deities/home-manohar-banner.jpg?v=2",
    optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
    defaultDayBadge: SECTION_DAY_BADGES.manohar,
    captionHi,
    captionMr,
  };
}

export function resolvePageForPoster(
  rawUrlOrPath: string,
  liveContents: ContentItem[] = STARTER_CONTENTS
): ResolvedPosterSource | null {
  const pathname = cleanUrlToPathname(rawUrlOrPath);
  const allContents = liveContents.length > 0 ? liveContents : STARTER_CONTENTS;
  const canonicalUrl = `${SITE_URL}${pathname === "/" ? "/" : pathname}`;

  // 1. Direct Content Item match: /chalisa/slug, /stotra/slug, /aarti/slug, /mantra/slug, /manohar-prasang/slug
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 2) {
    const [mod, slug] = parts;
    if (mod === "temples") {
      const temple = STARTER_TEMPLES.find((t) => t.slug === slug);
      return temple ? resolveTemple(temple, pathname) : null;
    }
    if (mod === "saints") {
      const saint = STARTER_SAINTS.find((s) => s.slug === slug);
      return saint ? resolveSaint(saint, pathname) : null;
    }
    const content = allContents.find((c) => c.moduleId === mod && c.slug === slug);
    if (content) return resolveContentItem(content, pathname);
  }

  // 2. Section & Pillar Pages
  if (pathname === "/arunodaya") {
    const verseChoices: PosterVerseChoice[] = DAILY_SHLOKAS.map((s) => ({
      id: `shloka-${s.id}`,
      label: `मंत्र ${s.id}: ${s.source}`,
      verseText: shortenForPoster(s.original, 5, 280),
      meaningText: shortenForPoster(s.meaning, 3, 200),
    }));
    const first = verseChoices[0];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "arunodaya",
      sectionLabel: "अरुणोदय पाठ",
      title: "अरुणोदय पाठ — प्रातःकालीन स्तोत्र, चालीसा एवं मंत्र",
      subtitle: "दिन की पावन शुरुआत — सरल हिंदी भावार्थ सहित",
      verseChoices,
      optionalPhotoUrl: "/images/deities/home-arunodaya-banner.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: "आज का मंत्र • अरुणोदय",
      ...buildCaptions("अरुणोदय पाठ", "अरुणोदय पाठ एवं आज का मंत्र", canonicalUrl, first.verseText, first.meaningText),
    };
  }

  if (pathname === "/sandhya-deep") {
    const verseChoices: PosterVerseChoice[] = [
      {
        id: "sandhya-overview",
        label: "संध्या दीप परिचय",
        verseText:
          "कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥",
        meaningText:
          "साँझ की पावन वेला के लिए गणेश जी, हनुमान जी, शिव जी, माँ लक्ष्मी, श्री कृष्ण, साईं बाबा, गजानन महाराज, मराठी आरतियाँ एवं शांति प्रार्थनाएँ।",
      },
      {
        id: "shubham-karoti",
        label: "शुभं करोति कल्याणम्",
        verseText:
          "शुभं करोति कल्याणमारोग्यं धनसम्पदः।\nशत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते॥",
        meaningText:
          "हे दीपज्योति! आप घर में शुभता, आरोग्य, सद्-समृद्धि और निर्मल बुद्धि का प्रकाश प्रदान करें — आपको सादर नमन।",
      },
    ];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "sandhya",
      sectionLabel: "संध्या दीप",
      title: "संध्या दीप — साँझ की आरतियाँ एवं प्रार्थना",
      subtitle: "हिंदी व मराठी की पारंपरिक आरतियाँ सरल भावार्थ सहित",
      verseChoices,
      optionalPhotoUrl: "/images/deities/home-sandhya-deep-banner.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: SECTION_DAY_BADGES.sandhya,
      ...buildCaptions("संध्या दीप", "संध्या दीप आरती संग्रह", canonicalUrl, verseChoices[0].verseText, verseChoices[0].meaningText),
    };
  }

  if (pathname === "/bal-sanskar") {
    const verseChoices: PosterVerseChoice[] = BAL_SANSKAR_ITEMS.map((item) => ({
      id: item.id,
      label: `${item.title}`,
      verseText: shortenForPoster(item.sanskrit || item.summary, 5, 280),
      meaningText: shortenForPoster(item.summary || item.practiceOrLesson, 3, 200),
    }));
    const first = verseChoices[0];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "bal-sanskar",
      sectionLabel: "बाल संस्कार",
      title: "बाल संस्कार — श्लोक, सद्‌गुण, नीति-कथाएँ एवं क्विज़",
      subtitle: "बच्चों व परिवारों की पावन पाठशाला",
      verseChoices,
      optionalPhotoUrl: "/images/deities/shri-ganesh.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: SECTION_DAY_BADGES["bal-sanskar"],
      ...buildCaptions("बाल संस्कार", "बाल संस्कार — बच्चों की पावन पाठशाला", canonicalUrl, first.verseText, first.meaningText),
    };
  }

  if (pathname === "/dhyan") {
    const verseChoices: PosterVerseChoice[] = [
      {
        id: "dhyan-1",
        label: "ध्यान एवं १०८ जप माला",
        verseText:
          "४ सेकंड गहरी श्वास लें  •  ४ सेकंड शांत रोकें  •  ६ सेकंड धीरे छोड़ें\n\nॐ शान्तिः शान्तिः शान्तिः ॥",
        meaningText:
          "बिना किसी लॉगिन के ऑफ़लाइन चलने वाला शांत श्वास अभ्यास, मौन ध्यान टाइमर (५–२० मिनट) और १०८ मनकों की डिजिटल जप माला।",
      },
    ];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "dhyan",
      sectionLabel: "ध्यान साधना",
      title: "ध्यान एवं श्वास साधना",
      subtitle: "प्रातः श्वास • मौन ध्यान टाइमर • १०८ डिजिटल जप माला",
      verseChoices,
      optionalPhotoUrl: "/images/deities/home-dhyan-banner.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: SECTION_DAY_BADGES.dhyan,
      ...buildCaptions("ध्यान साधना", "ध्यान एवं श्वास साधना", canonicalUrl, verseChoices[0].verseText, verseChoices[0].meaningText),
    };
  }

  if (pathname === "/temples") {
    const verseChoices: PosterVerseChoice[] = [
      {
        id: "temples-all",
        label: "अखिल भारतीय तीर्थप्रभा",
        verseText:
          "द्वादश ज्योतिर्लिंग • अष्टविनायक • चारधाम • शक्तिपीठ • संत भक्ति धाम\n\nभारत के पावन मंदिरों का प्रमाणित इतिहास व वास्तविक दर्शन एक स्थान पर।",
        meaningText:
          "प्रत्येक मंदिर पृष्ठ पर प्रमाणित ऐतिहासिक तथ्य, पौराणिक मान्यताएँ, स्थापत्य और दर्शन की जानकारी अलग-अलग स्पष्ट दी गई है।",
      },
    ];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "temples",
      sectionLabel: "तीर्थप्रभा",
      title: "तीर्थप्रभा — भारत के पावन तीर्थ एवं मंदिर",
      subtitle: "राज्यवार मानचित्र एवं वास्तविक मंदिर दर्शन",
      verseChoices,
      optionalPhotoUrl: "/images/deities/home-tirthprabha-banner.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: SECTION_DAY_BADGES.temples,
      ...buildCaptions("तीर्थप्रभा", "तीर्थप्रभा — भारत के पावन तीर्थ एवं मंदिर", canonicalUrl, verseChoices[0].verseText, verseChoices[0].meaningText),
    };
  }

  if (pathname === "/manohar" || pathname === "/saints") {
    const verseChoices: PosterVerseChoice[] = [
      {
        id: "manohar-all",
        label: "संत परंपरा एवं प्रसंग",
        verseText:
          "वृक्षवल्ली आम्हा सोयरी वनचरे। पक्षी ही सुस्वरे आळविती॥\n— संत तुकाराम महाराज",
        meaningText:
          "संत तुकाराम, ज्ञानेश्वर महाराज, गजानन महाराज, महात्मा बसवेश्वर, कबीर, मीराबाई व स्वामी विवेकानंद जी के प्रेरक प्रसंग।",
      },
    ];
    return {
      canonicalUrl,
      pathname,
      sectionKind: "manohar",
      sectionLabel: "मनोहर संग्रह",
      title: pathname === "/saints" ? "संत एवं गुरु परंपरा" : "मनोहर संग्रह — संत वाणी एवं प्रसंग",
      subtitle: "संतों और भक्तों के हृदयस्पर्शी प्रेरक प्रसंग",
      verseChoices,
      optionalPhotoUrl: "/images/deities/home-manohar-banner.jpg?v=2",
      optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
      defaultDayBadge: SECTION_DAY_BADGES.manohar,
      ...buildCaptions("मनोहर संग्रह", "मनोहर संग्रह — संत परंपरा एवं प्रेरक प्रसंग", canonicalUrl, verseChoices[0].verseText, verseChoices[0].meaningText),
    };
  }

  // Fallback: Home Page (/)
  const todayShloka = DAILY_SHLOKAS[0];
  const verseChoices: PosterVerseChoice[] = [
    {
      id: "home-overview",
      label: "वेबसाइट परिचय (६ प्रमुख स्तंभ)",
      verseText:
        "अरुणोदय पाठ • संध्या दीप • तीर्थप्रभा\nमनोहर संग्रह • ध्यान साधना • बाल संस्कार",
      meaningText:
        "घर के बड़ों और पूरे परिवार के लिए हिंदी, मराठी व अंग्रेज़ी में पूरी तरह विज्ञापन-मुक्त, निर्मल और बिना लॉगिन का आध्यात्मिक मंच।",
    },
    {
      id: "home-shloka",
      label: `आज का मंत्र: ${todayShloka.source}`,
      verseText: shortenForPoster(todayShloka.original, 5, 280),
      meaningText: shortenForPoster(todayShloka.meaning, 3, 200),
    },
  ];
  return {
    canonicalUrl: `${SITE_URL}/`,
    pathname: "/",
    sectionKind: "home",
    sectionLabel: "दिव्य प्रभा वाणी",
    title: "दिव्य प्रभा वाणी — निर्मल आध्यात्मिक मंच",
    subtitle: "प्रातः पाठ, साँझ की आरती, मंदिर दर्शन, संत वाणी, ध्यान व बाल संस्कार",
    verseChoices,
    optionalPhotoUrl: "/images/deities/home-temple-pothi-banner.jpg?v=1",
    optionalPhotoCredit: "कलात्मक चित्रण · दिव्य प्रभा वाणी",
    defaultDayBadge: "पूरी तरह विज्ञापन-मुक्त मंच",
    ...buildCaptions("दिव्य प्रभा वाणी", "दिव्य प्रभा वाणी (DivyaPrabhaVani)", `${SITE_URL}/`, verseChoices[0].verseText, verseChoices[0].meaningText),
  };
}

export function listSelectableSitePages(liveContents: ContentItem[] = STARTER_CONTENTS): SelectablePageOption[] {
  const allContents = liveContents.length > 0 ? liveContents : STARTER_CONTENTS;
  const options: SelectablePageOption[] = [
    { path: "/", label: "मुख्य पृष्ठ — दिव्य प्रभा वाणी परिचय", group: "मुख्य विभाग" },
    { path: "/arunodaya", label: "अरुणोदय पाठ (प्रातः व आज का मंत्र)", group: "मुख्य विभाग" },
    { path: "/sandhya-deep", label: "संध्या दीप (आरतियाँ)", group: "मुख्य विभाग" },
    { path: "/temples", label: "तीर्थप्रभा (सभी पावन मंदिर)", group: "मुख्य विभाग" },
    { path: "/manohar", label: "मनोहर संग्रह (संत प्रसंग)", group: "मुख्य विभाग" },
    { path: "/dhyan", label: "ध्यान एवं श्वास साधना", group: "मुख्य विभाग" },
    { path: "/bal-sanskar", label: "बाल संस्कार (श्लोक, सद्‌गुण, कथाएँ)", group: "मुख्य विभाग" },
    { path: "/saints", label: "संत एवं गुरु परंपरा", group: "मुख्य विभाग" },
  ];

  for (const item of allContents) {
    if (item.status !== "published") continue;
    options.push({
      path: `/${item.moduleId}/${item.slug}`,
      label: getLocalizedText(item.title, "hi"),
      group: item.moduleId === "aarti" ? "आरतियाँ" : item.moduleId === "manohar-prasang" ? "संत प्रसंग" : "चालीसा, स्तोत्र व मंत्र",
    });
  }

  for (const temple of STARTER_TEMPLES) {
    if (temple.status !== "published") continue;
    options.push({
      path: `/temples/${temple.slug}`,
      label: `${getLocalizedText(temple.name, "hi")} (${temple.location.city})`,
      group: "तीर्थप्रभा मंदिर",
    });
  }

  for (const saint of STARTER_SAINTS) {
    if (saint.status !== "published") continue;
    options.push({
      path: `/saints/${saint.slug}`,
      label: getLocalizedText(saint.name, "hi"),
      group: "संत परिचय",
    });
  }

  return options;
}

const DAY_NAMES_HI = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];

interface DayPlanTemplate {
  morningPaths: string[];
  eveningPaths: string[];
  morningBadge: string;
  eveningBadge: string;
  morningTheme: PosterThemeId;
  eveningTheme: PosterThemeId;
}

const WEEKLY_ROTATION_PLAN: Record<number, DayPlanTemplate> = {
  // 1: Monday (Somvar - Shiv Ji)
  1: {
    morningPaths: ["/chalisa/shiv-chalisa", "/mantra/mahamrityunjaya-mantra", "/temples/trimbakeshwar"],
    eveningPaths: ["/aarti/shiv-aarti", "/aarti/om-jai-jagdish-hare"],
    morningBadge: "सोमवार प्रातः • हर हर महादेव",
    eveningBadge: "सोमवार संध्या आरती",
    morningTheme: "pothi-cream",
    eveningTheme: "sandhya-kumkum",
  },
  // 2: Tuesday (Mangalvar - Hanuman Ji)
  2: {
    morningPaths: ["/chalisa/hanuman-chalisa", "/stotra/bajrang-baan", "/stotra/sankat-mochan-hanumanashtak"],
    eveningPaths: ["/aarti/hanuman-aarti", "/aarti/ramayan-aarti"],
    morningBadge: "मंगलवार प्रातः • श्री हनुमान स्मरण",
    eveningBadge: "मंगलवार संध्या आरती",
    morningTheme: "pothi-cream",
    eveningTheme: "sandhya-kumkum",
  },
  // 3: Wednesday (Budhvar - Ganesh Ji)
  3: {
    morningPaths: ["/stotra/ganapati-atharvashirsha", "/mantra/ganesh-mantra"],
    eveningPaths: ["/aarti/ganesh-aarti", "/aarti/sukhkarta-dukhharta"],
    morningBadge: "बुधवार प्रातः • श्री गणेश वंदना",
    eveningBadge: "बुधवार संध्या आरती",
    morningTheme: "chandan-gold",
    eveningTheme: "sandhya-kumkum",
  },
  // 4: Thursday (Guruvar - Vishnu / Dattatreya / Saints)
  4: {
    morningPaths: ["/stotra/vishnu-sahasranama-sankshipta", "/stotra/bhagavad-gita-adhyay-12", "/saints/sant-tukaram-maharaj"],
    eveningPaths: ["/aarti/datta-aarti", "/aarti/gajanan-maharaj-aarti", "/aarti/saibaba-aarti"],
    morningBadge: "गुरुवार प्रातः • गुरु व हरि स्मरण",
    eveningBadge: "गुरुवार संध्या आरती",
    morningTheme: "chandan-gold",
    eveningTheme: "sandhya-kumkum",
  },
  // 5: Friday (Shukravar - Devi / Lakshmi / Durga)
  5: {
    morningPaths: ["/chalisa/durga-chalisa", "/mantra/mahalakshmi-mantra", "/temples/kamakhya-guwahati"],
    eveningPaths: ["/aarti/lakshmi-aarti", "/aarti/ambe-aarti"],
    morningBadge: "शुक्रवार प्रातः • माँ शक्ति वंदना",
    eveningBadge: "शुक्रवार संध्या आरती",
    morningTheme: "pothi-cream",
    eveningTheme: "sandhya-kumkum",
  },
  // 6: Saturday (Shanivar - Maruti / Vitthal / Gita)
  6: {
    morningPaths: ["/stotra/maruti-stotra", "/stotra/bhagavad-gita-adhyay-15", "/temples/vitthal-rukmini-pandharpur"],
    eveningPaths: ["/aarti/shani-dev-aarti", "/aarti/yei-ho-vitthale-aarti"],
    morningBadge: "शनिवार प्रातः • मारुती व साधना",
    eveningBadge: "शनिवार संध्या आरती",
    morningTheme: "pothi-cream",
    eveningTheme: "sandhya-kumkum",
  },
  // 0: Sunday (Ravivar - Surya / Aditya Hridaya / Bal Sanskar)
  0: {
    morningPaths: ["/stotra/aditya-hridayam", "/mantra/gayatri-mantra", "/bal-sanskar"],
    eveningPaths: ["/aarti/sandhya-deep-tulsi-prarthana", "/aarti/ghalin-lotangan"],
    morningBadge: "रविवार प्रातः • सूर्य व संस्कार",
    eveningBadge: "रविवार संध्या वंदना",
    morningTheme: "chandan-gold",
    eveningTheme: "sandhya-kumkum",
  },
};

export function getTodayIstDateIso(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

function addDaysIso(baseIso: string, addDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + addDays);
  return dt.toISOString().slice(0, 10);
}

function getMondayOfWeekIso(anchorIso: string): string {
  const [y, m, d] = anchorIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dow = dt.getUTCDay(); // 0=Sun..6=Sat
  const offsetToMon = dow === 0 ? -6 : 1 - dow;
  dt.setUTCDate(dt.getUTCDate() + offsetToMon);
  return dt.toISOString().slice(0, 10);
}

export const MORNING_SERIES_PLAYLIST: Array<{ path: string; label: string }> = [
  { path: "/chalisa/hanuman-chalisa", label: "१. श्री हनुमान चालीसा" },
  { path: "/chalisa/shiv-chalisa", label: "२. श्री शिव चालीसा" },
  { path: "/stotra/maruti-stotra", label: "३. श्री मारुती स्तोत्र" },
  { path: "/stotra/ganapati-atharvashirsha", label: "४. श्री गणपति अथर्वशीर्ष" },
  { path: "/chalisa/durga-chalisa", label: "५. श्री दुर्गा चालीसा" },
  { path: "/stotra/aditya-hridayam", label: "६. श्री आदित्यहृदयम्" },
  { path: "/stotra/vishnu-sahasranama-sankshipta", label: "७. श्री विष्णु सहस्रनाम" },
  { path: "/stotra/bajrang-baan", label: "८. श्री बजरंग बाण" },
];

export function buildWeeklyAutoSchedule(
  mode: "monday-sunday" | "next-7-days",
  usedPairs: Array<{ url: string; verseId?: string; verseText?: string }>,
  liveContents: ContentItem[] = STARTER_CONTENTS,
  startingSeriesPath: string = MORNING_SERIES_PLAYLIST[0].path
): WeeklySlotItem[] {
  const todayIso = getTodayIstDateIso();
  const startIso = mode === "monday-sunday" ? getMondayOfWeekIso(todayIso) : todayIso;
  const usedKeys = new Set(
    usedPairs.map((p) => `${cleanUrlToPathname(p.url)}::${p.verseId || p.verseText?.slice(0, 40) || ""}`)
  );

  // Ordered morning sequential playlist starting from admin's chosen active text
  const startIdx = Math.max(
    0,
    MORNING_SERIES_PLAYLIST.findIndex((s) => s.path === startingSeriesPath)
  );
  const orderedSeriesPaths = [
    ...MORNING_SERIES_PLAYLIST.slice(startIdx).map((s) => s.path),
    ...MORNING_SERIES_PLAYLIST.slice(0, startIdx).map((s) => s.path),
  ];

  const items: WeeklySlotItem[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const dateIso = addDaysIso(startIso, offset);
    const [y, m, d] = dateIso.split("-").map(Number);
    const dayOfWeek = new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay();
    const dayNameHi = DAY_NAMES_HI[dayOfWeek] || "दैनिक";
    const plan = WEEKLY_ROTATION_PLAN[dayOfWeek] ?? WEEKLY_ROTATION_PLAN[1];

    const slotDefs: Array<{
      slotPeriod: ScheduleSlotPeriod;
      slotLabelHi: string;
      paths: string[];
      badge: string;
      theme: PosterThemeId;
    }> = [
      {
        slotPeriod: "morning",
        slotLabelHi: "प्रातः ६:३० (क्रमवार पाठ)",
        paths: orderedSeriesPaths,
        badge: plan.morningBadge,
        theme: plan.morningTheme,
      },
      {
        slotPeriod: "evening",
        slotLabelHi: "साँझ ६:३० (संध्या आरती)",
        paths: plan.eveningPaths,
        badge: plan.eveningBadge,
        theme: plan.eveningTheme,
      },
    ];

    for (const def of slotDefs) {
      let chosenSource: ResolvedPosterSource | null = null;
      let chosenPath = def.paths[0] || "/";
      let chosenVerseId: string | undefined;

      for (const candidatePath of def.paths) {
        const resolved = resolvePageForPoster(candidatePath, liveContents);
        if (!resolved) continue;
        // Prefer the first unused verse part in this series (finishes text completely before moving to next!)
        const unusedChoice = resolved.verseChoices.find((vc) => {
          const k1 = `${cleanUrlToPathname(candidatePath)}::${vc.id}`;
          const k2 = `${cleanUrlToPathname(candidatePath)}::${vc.verseText.slice(0, 40)}`;
          return !usedKeys.has(k1) && !usedKeys.has(k2);
        });
        if (unusedChoice) {
          chosenSource = resolved;
          chosenPath = candidatePath;
          chosenVerseId = unusedChoice.id;
          usedKeys.add(`${cleanUrlToPathname(candidatePath)}::${unusedChoice.id}`);
          break;
        }
        if (!chosenSource) {
          chosenSource = resolved;
          chosenPath = candidatePath;
          chosenVerseId = resolved.verseChoices[0]?.id;
        }
      }

      if (!chosenSource) {
        chosenSource = resolvePageForPoster("/", liveContents)!;
        chosenPath = "/";
        chosenVerseId = chosenSource.verseChoices[0]?.id;
      }

      items.push({
        slotKey: `${dateIso}_${def.slotPeriod}`,
        dateIso,
        dayOfWeek,
        dayNameHi,
        slotPeriod: def.slotPeriod,
        slotLabelHi: def.slotLabelHi,
        recommendedPath: chosenPath,
        recommendedTheme: def.theme,
        recommendedDayBadge: def.badge,
        preferredVerseChoiceId: chosenVerseId,
        source: chosenSource,
      });
    }
  }

  return items;
}
