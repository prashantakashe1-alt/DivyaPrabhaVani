import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { BalSanskarExplorer } from "@/components/spiritual/BalSanskarExplorer";
import { BalSanskarIcon } from "@/components/spiritual/SpiritualIcons";
import { buildFaqJsonLd } from "@/lib/seo/site-config";
import { safeJsonLd } from "@/lib/security/sanitize";

export const metadata: Metadata = {
  title: "बाल संस्कार · दैनिक बाल श्लोक, सद्गुण, नीति-कथाएँ, पर्व एवं प्रश्नोत्तरी खेल",
  description:
    "बच्चों और परिवारों के लिए ५ उप-विभाग — १० दैनिक बाल श्लोक, १० सद्गुण, १० प्रेरक नीति-कथाएँ, १० भारतीय पर्व और KBC-शैली बाल संस्कार प्रश्नोत्तरी खेल।",
  alternates: {
    canonical: "/bal-sanskar",
  },
};

const BAL_SANSKAR_FAQS = [
  {
    question: "बाल संस्कार में बच्चों के लिए कौन-कौन से पाठ और खेल उपलब्ध हैं?",
    answer:
      "यहाँ ५ उप-विभाग हैं: १० दैनिक बाल श्लोक (कराग्रे वसते लक्ष्मी, सरस्वती वंदना, भोजन मंत्र आदि), १० सद्गुण और अच्छी आदतें, १० संस्कार व नीति-कथाएँ (प्रह्लाद, ध्रुव, श्रवण कुमार, एकलव्य आदि), १० प्रमुख भारतीय पर्वों का महत्व और ३ स्तरों वाला KBC-शैली प्रश्नोत्तरी खेल (सहभागिता प्रशस्ति-पत्र सहित)।",
  },
  {
    question: "बच्चों को दैनिक बाल श्लोक किस उम्र से सिखाए जा सकते हैं?",
    answer:
      "४–५ वर्ष की आयु से ही छोटे-छोटे श्लोक जैसे प्रातः कर-दर्शन, सरस्वती वंदना और भोजन मंत्र माता-पिता व दादा-दादी के साथ दोहराकर सहज रूप से सिखाए जा सकते हैं।",
  },
];

export default function BalSanskarPage() {
  const faqJsonLd = buildFaqJsonLd(BAL_SANSKAR_FAQS);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />

      <header className="text-center space-y-2.5">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <BalSanskarIcon className="w-4 h-4" active />
          <span>बच्चों एवं परिवारों की पावन पाठशाला</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          बाल संस्कार
        </h1>
        <p className="text-sm sm:text-base max-w-2xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          नई पीढ़ी के लिए शुद्ध संस्कृत बाल श्लोक, जीवन के सद्‌गुण व अच्छी आदतें, महापुरुषों व संतों की नीति-कथाएँ, भारतीय तीज-त्योहार और रोचक प्रश्नोत्तरी खेल।
        </p>
      </header>

      <OrnamentDivider symbol="ॐ" />

      <BalSanskarExplorer />

      {/* Gentle Family Companion Links */}
      <section className="rounded-2xl p-5 sandal-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
            पढ़ाई से पहले ३–५ मिनट शांत श्वास अभ्यास
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
            ध्यान एवं श्वास साधना से बच्चों की एकाग्रता और मन की शांति बढ़ती है।
          </p>
        </div>
        <Link
          href="/dhyan"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium shrink-0"
          style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
        >
          <span>ध्यान साधना खोलें</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
