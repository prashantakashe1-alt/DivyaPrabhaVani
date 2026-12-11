import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  SunriseVedicIcon,
  DiyaLampIcon,
  IndianTempleIcon,
  ManoharLotusIcon,
  DhyanOmIcon,
  BalSanskarIcon,
} from "@/components/spiritual/SpiritualIcons";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/site-config";
import { safeJsonLd } from "@/lib/security/sanitize";

export const metadata: Metadata = {
  title: "दिव्य प्रभा वाणी के बारे में — हमारे ६ प्रमुख स्तंभ (About DivyaPrabhaVani)",
  description:
    "दिव्य प्रभा वाणी (DivyaPrabhaVani) हिंदी, मराठी और अंग्रेज़ी में एक शांत, विज्ञापन-मुक्त आध्यात्मिक मंच है जिसके ६ प्रमुख स्तंभ हैं: अरुणोदय पाठ, संध्या दीप, तीर्थप्रभा, मनोहर संग्रह, ध्यान एवं श्वास साधना तथा बाल संस्कार।",
  alternates: {
    canonical: "/about",
  },
};

const SIX_PILLARS = [
  {
    order: "१",
    href: "/arunodaya",
    title: "अरुणोदय पाठ (Arunodaya Path)",
    subtitle: "प्रातःकालीन स्तोत्र, चालीसा, मंत्र एवं दैनिक श्लोक",
    desc: "दिन की पावन शुरुआत के लिए श्री हनुमान चालीसा, शिव चालीसा, दुर्गा चालीसा, गणपति अथर्वशीर्ष, आदित्यहृदयम्, राम रक्षा स्तोत्र, कनकधारा स्तोत्र, निर्वाणषट्कम्, कालभैरव अष्टकम्, संपूर्ण श्री विष्णु सहस्रनाम, दुर्गा सप्तशती, गायत्री व महामृत्युंजय मंत्र तथा दैनिक श्लोक संग्रह सरल भावार्थ सहित।",
    icon: SunriseVedicIcon,
  },
  {
    order: "२",
    href: "/sandhya-deep",
    title: "संध्या दीप (Sandhya Deep)",
    subtitle: "साँझ की पारंपरिक आरतियाँ व संध्या प्रार्थना",
    desc: "श्री गणेश आरती, सुखकर्ता दुःखहर्ता, शेंदूर लाल चढ़ायो, हनुमान आरती, ॐ जय जगदीश हरे, शिव आरती, अम्बे गौरी, रामायण जी की आरती, महालक्ष्मी व माँ ज्येष्ठा गौरी आरती, श्री दत्त, विट्ठल, साईं बाबा, गजानन महाराज व बसवेश्वर आरती सहित दीप वंदना, कुबेर-लक्ष्मी मंत्र एवं क्षमा प्रार्थना।",
    icon: DiyaLampIcon,
  },
  {
    order: "३",
    href: "/temples",
    title: "तीर्थप्रभा (Tirthprabha)",
    subtitle: "भारत के पावन तीर्थ एवं मंदिरों की धरोहर",
    desc: "संपूर्ण द्वादश (१२) ज्योतिर्लिंग, महाराष्ट्र के ८ अष्टविनायक, चारधाम और प्रमुख शक्तिपीठों सहित भारत के पावन मंदिरों का प्रमाणित ऐतिहासिक विवरण, लोक-मान्यताएँ, स्थापत्य तथा दर्शन-यात्रा मार्गदर्शन।",
    icon: IndianTempleIcon,
  },
  {
    order: "४",
    href: "/manohar",
    title: "मनोहर संग्रह (Manohar Sangrah)",
    subtitle: "संत परंपरा एवं प्रेरक जीवन-प्रसंग",
    desc: "संत तुकाराम महाराज, संत ज्ञानेश्वर महाराज (पसायदान), श्री गजानन महाराज, महात्मा बसवेश्वर, संत कबीर, मीराबाई, संत रविदास, गोस्वामी तुलसीदास, आदि गुरु शंकराचार्य और स्वामी विवेकानंद के प्रामाणिक प्रेरक प्रसंग व वाणी।",
    icon: ManoharLotusIcon,
  },
  {
    order: "५",
    href: "/dhyan",
    title: "ध्यान एवं श्वास साधना (Dhyan Sadhana)",
    subtitle: "प्रातः श्वास अभ्यास, मौन टाइमर और १०८ जप माला",
    desc: "बिना किसी लॉगिन के शांत लयबद्ध श्वास अभ्यास (४-४-६ चक्र), ५ से २० मिनट का मौन ध्यान टाइमर तथा नाम-जप के लिए ऑफ़लाइन चलने वाली १०८ मनकों की डिजिटल जप माला।",
    icon: DhyanOmIcon,
  },
  {
    order: "६",
    href: "/bal-sanskar",
    title: "बाल संस्कार (Bal Sanskar)",
    subtitle: "दैनिक बाल श्लोक, सद्‌गुण, नीति-कथाएँ, पर्व एवं क्विज़",
    desc: "बच्चों व परिवारों के लिए ५ उप-विभाग — शुद्ध संस्कृत बाल श्लोक, अच्छी आदतें व सद्‌गुण, प्रेरक नीति-कथाएँ (ध्रुव, प्रह्लाद, श्रवण कुमार, एकलव्य आदि), भारतीय पर्वों का अर्थ तथा KBC-शैली प्रश्नोत्तरी खेल।",
    icon: BalSanskarIcon,
  },
];

const ABOUT_FAQS = [
  {
    question: "दिव्य प्रभा वाणी (DivyaPrabhaVani) के ६ प्रमुख स्तंभ कौन-से हैं?",
    answer:
      "दिव्य प्रभा वाणी के ६ मुख्य स्तंभ हैं: (१) अरुणोदय पाठ, (२) संध्या दीप, (३) तीर्थप्रभा, (४) मनोहर संग्रह, (५) ध्यान एवं श्वास साधना और (६) बाल संस्कार।",
  },
  {
    question: "दिव्य प्रभा वाणी किन भाषाओं में उपलब्ध है?",
    answer:
      "यह मंच हिंदी, मराठी और अंग्रेज़ी (Hindi, Marathi & English) इंटरफ़ेस के साथ उपलब्ध है, और मूल संस्कृत व पारंपरिक पाठ केवल मूल पाठ अथवा हिंदी भावार्थ सहित बड़े साफ़ अक्षरों में पढ़े जा सकते हैं।",
  },
];

export default function AboutPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "मुख्य पृष्ठ", path: "/" },
      { name: "हमारे बारे में (६ स्तंभ)", path: "/about" },
    ]),
    buildFaqJsonLd(ABOUT_FAQS),
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <header className="space-y-3 text-center">
        <p className="text-xs tracking-[0.18em]" style={{ color: "var(--accent-brass)" }}>
          About DivyaPrabhaVani · divyaprabhavani.com
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          दिव्य प्रभा वाणी (DivyaPrabhaVani) के बारे में
        </h1>
        <p className="text-sm sm:text-base max-w-2xl mx-auto leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          <strong>दिव्य प्रभा वाणी</strong> भारतीय भक्ति, स्तोत्र-चालीसा, मंदिर-धरोहर, संत वाणी, ध्यान साधना और बाल संस्कार को समर्पित एक शांत, विज्ञापन-मुक्त एवं निःशुल्क डिजिटल मंच है — जहाँ आप <strong>हिंदी, मराठी और अंग्रेज़ी</strong> भाषा में बिना किसी लॉगिन के सहज पठन कर सकते हैं।
        </p>
      </header>

      <OrnamentDivider symbol="ॐ" />

      <section className="space-y-4" aria-label="दिव्य प्रभा वाणी के ६ प्रमुख स्तंभ">
        <div className="space-y-1">
          <h2 className="font-pothi text-2xl sm:text-3xl" style={{ color: "var(--ink-primary)" }}>
            वेबसाइट के ६ प्रमुख स्तंभ (Our 6 Core Pillars)
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
            घर के बड़ों से लेकर बच्चों तक — पूरे परिवार की दैनिक आध्यात्मिक आवश्यकताओं के अनुरूप ६ सुव्यवस्थित विभाग:
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {SIX_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.href}
                href={pillar.href}
                className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                      style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent-brass)" }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>स्तंभ {pillar.order}</span>
                    </span>
                    <ArrowRight className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                  </div>
                  <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-medium" style={{ color: "var(--accent-kumkum)" }}>
                    {pillar.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-justify" style={{ color: "var(--ink-secondary)" }}>
                    {pillar.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl p-5 sm:p-6 sandal-surface space-y-2.5">
        <h2 className="font-pothi text-xl sm:text-2xl" style={{ color: "var(--ink-primary)" }}>
          प्रमुख विशेषताएँ
        </h2>
        <ul className="space-y-1.5 text-xs sm:text-sm list-disc pl-5" style={{ color: "var(--ink-secondary)" }}>
          <li>बिना लॉगिन और बिना किसी विज्ञापन के मोबाइल व कंप्यूटर पर सहज पाठ।</li>
          <li><strong>केवल पाठ</strong> अथवा <strong>पाठ + सरल हिंदी भावार्थ</strong> देखने का विकल्प, तथा ऑफ़लाइन PWA सुविधा।</li>
          <li><strong>हिंदी, मराठी और अंग्रेज़ी</strong> में त्वरित खोज और पसंदीदा पाठ <em>मेरा पाठ-संग्रह</em> में सहेजने की सुविधा।</li>
          <li>अभिलेखीय इतिहास और पारंपरिक लोक-मान्यताओं की स्पष्ट, सम्मानजनक प्रस्तुति।</li>
        </ul>
      </section>
    </div>
  );
}
