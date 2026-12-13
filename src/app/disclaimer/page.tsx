import type { Metadata } from "next";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

export const metadata: Metadata = {
  title: "अस्वीकरण, कॉपीराइट एवं गोपनीयता नीति",
  description:
    "दिव्य प्रभा वाणी (DivyaPrabhaVani) का आध्यात्मिक अस्वीकरण, AI चित्रण प्रकटीकरण, कॉपीराइट एवं त्रुटि सुधार नीति।",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          अस्वीकरण, कॉपीराइट एवं गोपनीयता नीति
        </h1>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          Spiritual Disclaimer, AI Disclosure, Copyright & Privacy Policy — DivyaPrabhaVani (दिव्य प्रभा वाणी)
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      <section className="rounded-2xl p-6 pothi-card space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
          १. आध्यात्मिक एवं ऐतिहासिक सामग्री अस्वीकरण (Disclaimer)
        </h2>
        <p>
          दिव्य प्रभा वाणी पर प्रकाशित समस्त भक्ति पाठ, स्तोत्र, आरती, संत-परिचय एवं मंदिर विवरण केवल आध्यात्मिक अध्ययन, भक्ति और भारतीय सांस्कृतिक विरासत के प्रसार के उद्देश्य से प्रस्तुत किए गए हैं।
        </p>
        <p>
          प्रत्येक मंदिर पृष्ठ पर <strong>प्रमाणित ऐतिहासिक तथ्य (Documented History)</strong> तथा <strong>पौराणिक व लोक मान्यताएँ (Traditional Legends & Beliefs)</strong> स्पष्ट रूप से अलग दर्शाई गई हैं। दर्शन समय एवं नियम समय-समय पर बदल सकते हैं — यात्रा से पूर्व कृपया संबंधित आधिकारिक मंदिर ट्रस्ट की वेबसाइट अवश्य जाँचें।
        </p>
        <p>
          इस मंच पर दी गई कोई भी आध्यात्मिक या ध्यान संबंधी जानकारी चिकित्सीय या मनोवैज्ञानिक परामर्श का विकल्प नहीं है।
        </p>
      </section>

      <section className="rounded-2xl p-6 pothi-card space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
          २. कलात्मक चित्रण एवं वास्तविक चित्र प्रकटीकरण (AI & Media Disclosure)
        </h2>
        <p>
          दिव्य प्रभा वाणी पर भक्ति भाव व्यक्त करने हेतु उपयोग किए गए मूल AI-निर्मित चित्रों को स्पष्ट रूप से <strong>&quot;कलात्मक चित्रण (AI Illustration)&quot;</strong> के रूप में चिह्नित किया जाता है। मंदिरों के वास्तविक छायाचित्र (Real Photographs) केवल प्रमाणित या क्रिएटिव कॉमन्स स्रोतों से उचित श्रेय (Credit) के साथ प्रकाशित किए जाते हैं।
        </p>
      </section>

      <section className="rounded-2xl p-6 pothi-card space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
          ३. कॉपीराइट एवं त्रुटि सुधार नीति (Copyright & Correction Policy)
        </h2>
        <p>
          शास्त्रीय चालीसा, स्तोत्र, आरतियाँ एवं प्राचीन श्लोक पारंपरिक व लोक-सुलभ (Public Domain) हैं। उनके सरल हिंदी भावार्थ, मंदिर इतिहास, संत-प्रसंग तथा बाल संस्कार सामग्री जन-सुलभ प्रामाणिक स्रोतों के आधार पर दिव्य प्रभा वाणी द्वारा संकलित, संपादित और मानव-सत्यापित कर प्रस्तुत किए गए हैं।
        </p>
        <p>
          यदि आपको किसी संस्कृत/हिंदी मात्रा में त्रुटि दिखे अथवा किसी चित्र/संदर्भ के कॉपीराइट के संबंध में कोई आपत्ति हो, तो कृपया हमें{" "}
          <a
            href="mailto:divyaprabhavani@gmail.com?subject=%E0%A4%B8%E0%A5%81%E0%A4%A7%E0%A4%BE%E0%A4%B0%20%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A4%A8%E0%A4%BE%20%E2%80%94%20%E0%A4%A6%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%AD%E0%A4%BE%20%E0%A4%B5%E0%A4%BE%E0%A4%A3%E0%A5%80"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--accent-kumkum)" }}
          >
            divyaprabhavani@gmail.com
          </a>{" "}
          पर सूचित करें — हम तत्काल समीक्षा कर सुधार अथवा निवारण करेंगे।
        </p>
      </section>

      <section className="rounded-2xl p-6 pothi-card space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
          ४. गोपनीयता नीति (Privacy Policy)
        </h2>
        <p>
          दिव्य प्रभा वाणी पर पाठ पढ़ने के लिए किसी प्रकार का लॉगिन या व्यक्तिगत जानकारी अनिवार्य नहीं है। आपके द्वारा सहेजे गए पाठ (Bookmarks) और जप गिनती केवल आपके अपने डिवाइस (ब्राउज़र) में सुरक्षित रहती है। वेबसाइट की गुणवत्ता सुधारने हेतु केवल अनाम (Anonymous) विज़िटर संख्या का विश्लेषण (Google/Firebase Analytics) उपयोग किया जा सकता है।
        </p>
      </section>
    </article>
  );
}
