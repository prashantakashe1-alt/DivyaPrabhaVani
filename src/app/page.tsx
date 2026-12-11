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
import {
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
} from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { DailyShlokaHero } from "@/components/spiritual/DailyShlokaHero";
import { HomeBannerCarousel } from "@/components/spiritual/HomeBannerCarousel";
import { safeJsonLd } from "@/lib/security/sanitize";
import { buildFaqJsonLd, buildItemListJsonLd } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const PAVAN_DARSHAN_STRIP: Array<{
  href: string;
  title: string;
  subtitle: string;
  image: string;
  isPortrait?: boolean;
}> = [
  {
    href: "/stotra/ganapati-atharvashirsha",
    title: "श्री गणेश",
    subtitle: "गणपति अथर्वशीर्ष",
    image: "/images/deities/shri-ganesh.jpg?v=2",
  },
  {
    href: "/chalisa/hanuman-chalisa",
    title: "श्री हनुमान",
    subtitle: "हनुमान चालीसा",
    image: "/images/deities/shri-hanuman.jpg?v=2",
  },
  {
    href: "/chalisa/shiv-chalisa",
    title: "भगवान शिव",
    subtitle: "शिव चालीसा",
    image: "/images/deities/bhagwan-shiv.jpg?v=2",
  },
  {
    href: "/aarti/lakshmi-aarti",
    title: "माँ महालक्ष्मी",
    subtitle: "ॐ जय लक्ष्मी माता",
    image: "/images/deities/maa-lakshmi.jpg?v=2",
  },
  {
    href: "/aarti/jyeshtha-gauri-aarti",
    title: "माँ ज्येष्ठा गौरी",
    subtitle: "आरती करू लक्ष्मीला",
    image: "/images/deities/jyeshtha-gauri-original.jpg?v=2",
    isPortrait: true,
  },
  {
    href: "/stotra/aditya-hridayam",
    title: "श्री सूर्यदेव",
    subtitle: "आदित्यहृदयम्",
    image: "/images/deities/bhagwan-surya.jpg?v=2",
  },
];

const HOME_FAQS = [
  {
    question: "दिव्य प्रभा वाणी (DivyaPrabhaVani) क्या है और इसके ६ प्रमुख स्तंभ कौन-से हैं?",
    answer:
      "दिव्य प्रभा वाणी (divyaprabhavani.com) हिंदी, मराठी और अंग्रेज़ी में उपलब्ध एक शांत, विज्ञापन-मुक्त आध्यात्मिक मंच है। इसके ६ प्रमुख स्तंभ हैं: (१) अरुणोदय पाठ — चालीसा, स्तोत्र, मंत्र व दैनिक श्लोक संग्रह, (२) संध्या दीप — पारंपरिक आरतियाँ व संध्या प्रार्थना, (३) तीर्थप्रभा — भारत के पावन मंदिरों का इतिहास (१२ ज्योतिर्लिंग एवं ८ अष्टविनायक सहित), (४) मनोहर संग्रह — संतों के प्रेरक प्रसंग, (५) ध्यान एवं श्वास साधना — श्वास अभ्यास, ध्यान टाइमर व १०८ जप माला, तथा (६) बाल संस्कार — बाल श्लोक, सद्गुण, नीति-कथाएँ, पर्व और प्रश्नोत्तरी खेल।",
  },
  {
    question: "क्या दिव्य प्रभा वाणी पर पाठ पढ़ने या जप माला उपयोग करने के लिए लॉगिन आवश्यक है?",
    answer:
      "नहीं। आप बिना किसी लॉगिन के मोबाइल और कंप्यूटर पर हिंदी, मराठी या अंग्रेज़ी इंटरफ़ेस के साथ सभी चालीसा, आरती, मंत्र, ध्यान टाइमर, १०८ डिजिटल जप माला और बाल संस्कार क्विज़ का उपयोग कर सकते हैं तथा अपने पसंदीदा पाठ 'मेरा पाठ-संग्रह' में सहेज सकते हैं।",
  },
  {
    question: "क्या यह वेबसाइट मोबाइल पर बिना इंटरनेट (ऑफ़लाइन) भी चलती है?",
    answer:
      "जी हाँ, दिव्य प्रभा वाणी एक Progressive Web App (PWA) है। इसे मोबाइल की होम स्क्रीन पर इंस्टॉल किया जा सकता है और पहले खोले गए पाठ, जप माला व बाल संस्कार ऑफ़लाइन भी उपलब्ध रहते हैं।",
  },
];

const FOUR_PILLARS = [
  {
    href: "/arunodaya",
    title: "अरुणोदय पाठ",
    subtitle: "प्रातः पाठ",
    desc: "गायत्री व शांति मंत्र, श्री गणपति अथर्वशीर्ष और श्री हनुमान चालीसा।",
    icon: SunriseVedicIcon,
  },
  {
    href: "/sandhya-deep",
    title: "संध्या दीप",
    subtitle: "साँझ की आरती और प्रार्थना",
    desc: "श्री गणेश आरती, आरती कीजै हनुमान लला की एवं ॐ जय जगदीश हरे।",
    icon: DiyaLampIcon,
  },
  {
    href: "/temples",
    title: "तीर्थप्रभा",
    subtitle: "तीर्थ और मंदिर",
    desc: "पावन मंदिरों का प्रमाणित इतिहास, लोककथाएँ, स्थापत्य और दर्शन जानकारी।",
    icon: IndianTempleIcon,
  },
  {
    href: "/manohar",
    title: "मनोहर संग्रह",
    subtitle: "संतों के प्रसंग एवं वाणी",
    desc: "संतों और भक्तों के प्रेरणादायक प्रसंग, संत परंपरा एवं आध्यात्मिक बोध।",
    icon: ManoharLotusIcon,
  },
];

export default async function HomePage() {
  const [contents, temples, saints] = await Promise.all([
    getPublishedContents(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

  const devotionalTexts = contents.filter((c) => c.moduleId !== "manohar-prasang");

  const homeJsonLd = [
    buildFaqJsonLd(HOME_FAQS),
    buildItemListJsonLd(
      "दिव्य प्रभा वाणी — प्रमुख भक्ति पाठ एवं विभाग",
      PAVAN_DARSHAN_STRIP.map((d) => ({ name: `${d.title} — ${d.subtitle}`, path: d.href }))
    ),
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-5 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(homeJsonLd) }}
      />

      {/* Serene Top Five-Scene Devotional Banner Carousel (Above आज का मंत्र) */}
      <HomeBannerCarousel />

      {/* Mobile/Tablet First-Screen Quick Access for Pillars Not in Bottom Bar */}
      <div className="lg:hidden grid grid-cols-2 gap-2.5" aria-label="त्वरित आध्यात्मिक प्रवेश">
        <Link
          href="/bal-sanskar"
          className="rounded-xl px-3 py-2.5 sandal-surface border flex items-center justify-between gap-2 transition-shadow hover:shadow-sm"
          style={{ borderColor: "var(--accent-brass)" }}
        >
          <div className="min-w-0 leading-tight">
            <span className="inline-flex items-center gap-1.5 font-pothi text-[14px]" style={{ color: "var(--ink-primary)" }}>
              <BalSanskarIcon className="w-4 h-4 shrink-0" style={{ color: "var(--accent-kumkum)" }} active />
              <span>बाल संस्कार</span>
            </span>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--accent-kumkum)" }}>
              श्लोक • कथा • क्विज़
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
        </Link>
        <Link
          href="/dhyan"
          className="rounded-xl px-3 py-2.5 pothi-card flex items-center justify-between gap-2 transition-shadow hover:shadow-sm"
        >
          <div className="min-w-0 leading-tight">
            <span className="inline-flex items-center gap-1.5 font-pothi text-[14px]" style={{ color: "var(--ink-primary)" }}>
              <DhyanOmIcon className="w-4 h-4 shrink-0" style={{ color: "var(--accent-kumkum)" }} active />
              <span>ध्यान साधना</span>
            </span>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--accent-brass)" }}>
              श्वास • १०८ जप माला
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
        </Link>
      </div>

      {/* Daily Shloka / Sacred Hero — Auto-rotates daily across 31 authentic shlokas (IST) */}
      <DailyShlokaHero />

      {/* Clickable Deity Darshan Strip (पावन दर्शन) */}
      <section className="space-y-3" aria-label="पावन दर्शन">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              पावन दर्शन
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              चित्र पर टैप करें और सीधा मूल पाठ पढ़ें
            </p>
          </div>
          <Link
            href="/library"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी पाठ →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PAVAN_DARSHAN_STRIP.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl overflow-hidden pothi-card hover:shadow-sm transition-shadow flex flex-col"
            >
              <div
                className="relative aspect-video w-full overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: item.isPortrait ? "#FAF6EE" : "var(--bg-parchment)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.subtitle}`}
                  loading="eager"
                  decoding="async"
                  className={
                    item.isPortrait
                      ? "w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
                      : "w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                  }
                />
              </div>
              <div className="px-3 py-2 text-center">
                <p className="font-pothi text-base leading-tight" style={{ color: "var(--ink-primary)" }}>
                  {item.title}
                </p>
                <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--accent-brass)" }}>
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Four Sacred Pillars */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              दैनिक आध्यात्मिक क्रम
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              प्रातः पाठ, साँझ की आरती, पावन तीर्थ और संत प्रसंग
            </p>
          </div>
          <Link
            href="/library"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी खोजें →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {FOUR_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.href}
                href={pillar.href}
                className="rounded-2xl p-4 sm:p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col gap-2"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent-kumkum)",
                  }}
                >
                  <Icon className="w-6 h-6" active />
                </span>
                <p className="text-[11px]" style={{ color: "var(--accent-brass)" }}>
                  {pillar.subtitle}
                </p>
                <h3 className="font-pothi text-lg sm:text-xl leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {pillar.title}
                </h3>
                <p className="text-xs line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                  {pillar.desc}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Calm Companion Strips: Dhyan Sadhana + Bal Sanskar */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Link
            href="/dhyan"
            className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-kumkum)" }}
              >
                <DhyanOmIcon className="w-6 h-6" active />
              </span>
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-brass)" }}>
                  प्रातः श्वास • मौन टाइमर • १०८ जप माला
                </p>
                <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  ध्यान एवं श्वास साधना
                </h3>
                <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                  बिना लॉगिन के ऑफ़लाइन श्वास अभ्यास, ध्यान टाइमर और डिजिटल जप माला।
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
          </Link>

          <Link
            href="/bal-sanskar"
            className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-kumkum)" }}
              >
                <BalSanskarIcon className="w-6 h-6" active />
              </span>
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-brass)" }}>
                  श्लोक • सद्‌गुण • नीति-कथाएँ • पर्व • क्विज़
                </p>
                <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  बाल संस्कार एवं प्रश्नोत्तरी
                </h3>
                <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                  बच्चों के लिए दैनिक बाल श्लोक, अच्छी आदतें, कथाएँ, पर्व और प्रश्नोत्तरी खेल।
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
          </Link>
        </div>
      </section>

      {/* Featured Devotional Texts */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          प्रमुख दैनिक पाठ एवं आरतियाँ
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {devotionalTexts.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--accent-brass)" }}>{item.deity || "भक्ति पाठ"}</span>
                <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट पाठ</span>
              </div>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(item.title, "hi")}
              </h3>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(item.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* TirthPrabha & Saints Highlights */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              तीर्थप्रभा एवं संत परंपरा
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              प्रमाणित इतिहास और लोक मान्यताओं का स्पष्ट विवरण
            </p>
          </div>
          <Link
            href="/temples"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            सभी तीर्थप्रभा →
          </Link>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {temples.slice(0, 2).map((temple) => (
            <Link
              key={temple.id}
              href={`/temples/${temple.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-1.5"
            >
              <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
                {temple.location.city}, {temple.location.state}
              </p>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(temple.name, "hi")}
              </h3>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(temple.summary, "hi")}
              </p>
            </Link>
          ))}
          {saints.slice(0, 1).map((saint) => (
            <Link
              key={saint.id}
              href={`/saints/${saint.slug}`}
              className="rounded-2xl p-5 sandal-surface hover:shadow-sm transition-shadow space-y-1.5 sm:col-span-2"
            >
              <p className="text-xs" style={{ color: "var(--accent-kumkum)" }}>
                मनोहर संग्रह • {getLocalizedText(saint.era, "hi")}
              </p>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(saint.name, "hi")}
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(saint.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* About DivyaPrabhaVani & Six Sacred Pillars Summary */}
      <section className="rounded-2xl p-5 sm:p-6 pothi-card space-y-3" aria-label="दिव्य प्रभा वाणी के बारे में">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] tracking-wider font-medium" style={{ color: "var(--accent-brass)" }}>
              About DivyaPrabhaVani · divyaprabhavani.com
            </p>
            <h2 className="font-pothi text-xl sm:text-2xl" style={{ color: "var(--ink-primary)" }}>
              दिव्य प्रभा वाणी — हमारे ६ प्रमुख स्तंभ
            </h2>
          </div>
          <Link
            href="/about"
            className="text-xs font-medium hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            विस्तृत परिचय →
          </Link>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-justify" style={{ color: "var(--ink-secondary)" }}>
          <strong>दिव्य प्रभा वाणी (DivyaPrabhaVani)</strong> हिंदी, मराठी और अंग्रेज़ी भाषा में बिना लॉगिन व विज्ञापन के चलने वाला एक शांत आध्यात्मिक मंच है। इसके ६ प्रमुख स्तंभ हैं —{" "}
          <Link href="/arunodaya" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>अरुणोदय पाठ</Link> (चालीसा, स्तोत्र, मंत्र व दैनिक श्लोक),{" "}
          <Link href="/sandhya-deep" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>संध्या दीप</Link> (पारंपरिक आरतियाँ व संध्या प्रार्थना),{" "}
          <Link href="/temples" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>तीर्थप्रभा</Link> (भारत के प्रमुख मंदिर — १२ ज्योतिर्लिंग व ८ अष्टविनायक सहित),{" "}
          <Link href="/manohar" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>मनोहर संग्रह</Link> (संतों के प्रेरक प्रसंग),{" "}
          <Link href="/dhyan" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>ध्यान एवं श्वास साधना</Link> (श्वास अभ्यास, ध्यान टाइमर व १०८ जप माला) तथा{" "}
          <Link href="/bal-sanskar" className="underline underline-offset-2" style={{ color: "var(--ink-primary)" }}>बाल संस्कार</Link> (बाल श्लोक, सद्‌गुण, नीति-कथाएँ, पर्व व प्रश्नोत्तरी खेल)।
        </p>
      </section>
    </div>
  );
}
