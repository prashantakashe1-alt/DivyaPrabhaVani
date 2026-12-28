import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { DeityFilteredContentList } from "@/components/spiritual/DeityFilteredContentList";
import { safeJsonLd } from "@/lib/security/sanitize";
import {
  SITE_NAME_FULL,
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
} from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title:
    "संपूर्ण कवच संग्रह — दुर्गा, राम रक्षा, नारायण, शिव, गणेश, हनुमान, दत्त व शनि कवच | All Hindu Kavach in Hindi & Marathi",
  description:
    "दिव्य प्रभा वाणी पर १२ प्रामाणिक कवच पाठ एक स्थान पर — श्री दुर्गा कवच, कामाख्या कवच, राम रक्षा स्तोत्र, नारायण कवच, शिव कवच, गणेश कवच, हनुमान कवच, सूर्य कवच, शनि वज्रपंजर कवच, दत्त वज्र कवच, महालक्ष्मी व सरस्वती कवच — शुद्ध उच्चारण संकेत, भावार्थ व निःशुल्क A4 PDF सहित।",
  keywords: [
    "कवच संग्रह",
    "All Hindu Kavach in Hindi",
    "Durga Kavach PDF",
    "Ram Raksha Stotra",
    "Narayan Kavach in Hindi",
    "Shiv Kavach",
    "Ganesh Kavach",
    "Hanuman Kavach",
    "Datta Vajra Kavach",
    "Shani Vajrapanjar Kavach",
    "Surya Kavach",
    "Mahalakshmi Kavach",
    "Saraswati Kavach",
  ],
  alternates: {
    canonical: "/kavach",
  },
  openGraph: {
    title: "संपूर्ण कवच संग्रह (१२ पावन कवच) | DivyaPrabhaVani",
    description:
      "१२ प्रामाणिक वैदिक व पौराणिक कवच — शुद्ध संस्कृत पाठ, उच्चारण संकेत, सरल हिंदी भावार्थ एवं निःशुल्क A4 पोथी PDF डाउनलोड सहित।",
    url: absoluteUrl("/kavach"),
    type: "website",
    locale: "hi_IN",
    siteName: SITE_NAME_FULL,
    images: [
      {
        url: absoluteUrl("/images/deities/maa-durga-kavach.jpg"),
        width: 1200,
        height: 675,
        alt: "दिव्य प्रभा वाणी — संपूर्ण कवच संग्रह",
      },
    ],
  },
};

const KAVACH_HUB_FAQS = [
  {
    question: "कवच पाठ क्या होता है और इसे कब पढ़ना चाहिए?",
    answer:
      "कवच का अर्थ आध्यात्मिक रक्षा-आवरण होता है। पारंपरिक परंपरा में प्रातःकाल स्नान के उपरांत या संध्या दीप प्रज्वलित कर शांत मन से अपने आराध्य देव के कवच का पाठ किया जाता है।",
  },
  {
    question: "क्या दिव्य प्रभा वाणी पर सभी १२ कवच निःशुल्क A4 PDF में उपलब्ध हैं?",
    answer:
      "जी हाँ, प्रत्येक कवच पृष्ठ पर ऊपर दिए 'PDF' बटन से आप शुद्ध पाठ अथवा भावार्थ सहित सुंदर A4 पोथी PDF बिना किसी लॉगिन व विज्ञापन के एक क्लिक में डाउनलोड कर सकते हैं।",
  },
  {
    question: "इस कवच संग्रह में कौन-कौन से प्रमुख कवच शामिल हैं?",
    answer:
      "इस संग्रह में श्री गणेश कवच, श्री शिव कवच, श्री दुर्गा कवच, श्री कामाख्या कवच, श्री महालक्ष्मी कवच, श्री सरस्वती कवच, श्री राम रक्षा स्तोत्र, श्री नारायण कवच, श्री हनुमान कवच, श्री दत्त वज्र कवच, श्री सूर्य कवच एवं श्री शनि वज्रपंजर कवच शुद्ध उच्चारण संकेत सहित शामिल हैं।",
  },
];

function isKavachContent(slug: string, titleHi: string): boolean {
  const hay = `${slug} ${titleHi}`.toLowerCase();
  return hay.includes("kavach") || hay.includes("कवच") || hay.includes("ram-raksha") || hay.includes("राम रक्षा");
}

export default async function KavachHubPage() {
  const all = await getPublishedContents();
  const kavachItems = all.filter((c) => isKavachContent(c.slug, getLocalizedText(c.title, "hi")));

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "मुख्य पृष्ठ", path: "/" },
      { name: "कवच संग्रह", path: "/kavach" },
    ]),
    buildItemListJsonLd(
      "दिव्य प्रभा वाणी — संपूर्ण कवच संग्रह",
      kavachItems.map((k) => ({
        name: getLocalizedText(k.title, "hi"),
        path: `/${k.moduleId}/${k.slug}`,
      }))
    ),
    buildFaqJsonLd(KAVACH_HUB_FAQS),
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <Shield className="w-4 h-4" />
          <span>प्रामाणिक रक्षा-स्तोत्र एवं कवच</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          संपूर्ण कवच संग्रह
        </h1>
        <p className="text-sm max-w-2xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          प्रमुख देवी-देवताओं के प्रामाणिक कवच — शुद्ध संस्कृत पाठ, सरल उच्चारण संकेत (·), हिंदी भावार्थ एवं निःशुल्क A4 पोथी PDF सहित।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      <DeityFilteredContentList
        sections={[
          {
            id: "all-kavach",
            heading: `प्रमुख पावन कवच पाठ (${kavachItems.length})`,
            subheading: "प्रथम पूज्य श्री गणेश क्रम में — किसी भी कवच को खोलकर शुद्ध पाठ पढ़ें या A4 PDF डाउनलोड करें",
            ctaLabel: "कवच पाठ पढ़ें",
            fallbackBadge: "कवच पाठ",
            items: kavachItems.map((item) => ({
              id: item.id,
              slug: item.slug,
              moduleId: item.moduleId,
              deity: item.deity,
              titleHi: getLocalizedText(item.title, "hi"),
              summaryHi: getLocalizedText(item.summary, "hi"),
              readingTimeMin: item.readingTimeMin,
              order: item.order ?? 99,
            })),
          },
        ]}
      />

      {/* Kavach Hub FAQs */}
      <section className="space-y-3" aria-label="कवच संग्रह संबंधी सामान्य प्रश्न">
        <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
          कवच पाठ संबंधी सामान्य प्रश्न (FAQ)
        </h2>
        <div className="space-y-2.5">
          {KAVACH_HUB_FAQS.map((faq, i) => (
            <details key={i} open={i === 0} className="rounded-2xl px-4 py-3 pothi-card">
              <summary
                className="font-semibold text-sm cursor-pointer list-none flex items-center justify-between gap-2"
                style={{ color: "var(--ink-primary)" }}
              >
                <span>{faq.question}</span>
                <span className="text-xs shrink-0" style={{ color: "var(--accent-brass)" }}>
                  ▾
                </span>
              </summary>
              <p
                className="text-xs sm:text-sm leading-relaxed mt-2 pt-2 border-t"
                style={{ color: "var(--ink-secondary)", borderColor: "var(--border-subtle)" }}
              >
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/arunodaya"
          className="rounded-2xl p-4 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-[11px]" style={{ color: "var(--accent-brass)" }}>प्रातःकालीन साधना</p>
            <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>अरुणोदय पाठ देखें</p>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
        </Link>
        <Link
          href="/sandhya-deep"
          className="rounded-2xl p-4 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-[11px]" style={{ color: "var(--accent-brass)" }}>साँझ की आरती</p>
            <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>संध्या दीप देखें</p>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
        </Link>
      </div>
    </div>
  );
}
