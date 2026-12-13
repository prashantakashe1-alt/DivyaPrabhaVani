/**
 * Central SEO configuration & Schema.org JSON-LD helpers for DivyaPrabhaVani (दिव्य प्रभा वाणी).
 *
 * Uses NEXT_PUBLIC_SITE_URL when a custom domain (e.g. https://divyaprabhavani.in) is connected,
 * and defaults to the active live Firebase Hosting URL (https://divyaprabhavani.web.app)
 * so sitemap.xml, robots.txt, and canonical tags always point to a live, indexable origin.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://divyaprabhavani.com"
).replace(/\/+$/, "");

export const SITE_NAME_HI = "दिव्य प्रभा वाणी";
export const SITE_NAME_EN = "DivyaPrabhaVani";
export const SITE_NAME_FULL = "दिव्य प्रभा वाणी (DivyaPrabhaVani)";
export const SITE_CONTACT_EMAIL = "divyaprabhavani@gmail.com";
export const SITE_INSTAGRAM_URL = "https://www.instagram.com/divyaprabhavani/";
export const SITE_FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61597138694762";
export const SITE_YOUTUBE_URL = "https://www.youtube.com/@DivyaPrabhaVaniOfficial";
export const SITE_SOCIAL_SAME_AS: string[] = [
  SITE_INSTAGRAM_URL,
  SITE_FACEBOOK_URL,
  SITE_YOUTUBE_URL,
];

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildItemListJsonLd(
  name: string,
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildWebsiteAndOrgJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME_FULL,
      alternateName: [
        SITE_NAME_HI,
        SITE_NAME_EN,
        "Divya Prabha Vani",
        "divyaprabhavani",
        "divyaprabhavani.com",
      ],
      url: `${SITE_URL}/`,
      inLanguage: "hi-IN",
      description:
        "हिंदी, मराठी और अंग्रेज़ी में शांत एवं विज्ञापन-मुक्त आध्यात्मिक मंच (divyaprabhavani.com) जिसके ६ प्रमुख स्तंभ हैं: अरुणोदय पाठ (चालीसा, स्तोत्र व मंत्र), संध्या दीप (आरतियाँ), तीर्थप्रभा (भारत के पावन मंदिर — १२ ज्योतिर्लिंग व ८ अष्टविनायक सहित), मनोहर संग्रह (संत प्रसंग), ध्यान एवं श्वास साधना, तथा बाल संस्कार (श्लोक, कथाएँ व प्रश्नोत्तरी)।",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/library?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME_FULL,
      alternateName: [
        SITE_NAME_HI,
        SITE_NAME_EN,
        "Divya Prabha Vani",
        "divyaprabhavani",
      ],
      url: `${SITE_URL}/`,
      email: SITE_CONTACT_EMAIL,
      logo: `${SITE_URL}/icon.svg`,
      sameAs: SITE_SOCIAL_SAME_AS,
    },
  ];
}
