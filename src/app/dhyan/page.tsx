import type { Metadata } from "next";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { DhyanExperience } from "@/components/spiritual/DhyanExperience";
import { DhyanOmIcon } from "@/components/spiritual/SpiritualIcons";

export const metadata: Metadata = {
  title: "ध्यान एवं श्वास साधना · प्रातः श्वास, मौन ध्यान टाइमर व १०८ जप माला",
  description:
    "दिव्य प्रभा वाणी पर शांत ध्यान साधना — ४-४-६ प्रातः श्वास अभ्यास, ५ से २० मिनट का मौन ध्यान टाइमर और १०८ डिजिटल जप माला (ऑफ़लाइन व बिना लॉगिन)।",
  alternates: {
    canonical: "/dhyan",
  },
};

export default function DhyanPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <DhyanOmIcon className="w-4 h-4" active />
          <span>आंतरिक शांति एवं एकाग्रता</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          ध्यान एवं श्वास साधना
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          प्रतिदिन कुछ शांत मिनट — सहज श्वास अभ्यास, मौन ध्यान और नाम-स्मरण के साथ।
        </p>
      </header>

      <OrnamentDivider symbol="ॐ" />

      <DhyanExperience />

      {/* Simple Written Guidance */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl p-5 pothi-card space-y-2">
          <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
            प्रातः ५ मिनट सरल विधि
          </h2>
          <ol className="list-decimal pl-5 text-sm space-y-1.5" style={{ color: "var(--ink-secondary)" }}>
            <li>रीढ़ सीधी रखकर किसी शांत स्थान पर आराम से बैठें।</li>
            <li>आँखें कोमलता से बंद करें और ५ बार ४–४–६ लय में श्वास लें।</li>
            <li>आज के दिन के प्रति कृतज्ञता और शुभ संकल्प का भाव रखें।</li>
          </ol>
        </div>

        <div className="rounded-2xl p-5 pothi-card space-y-2">
          <h2 className="font-pothi text-xl" style={{ color: "var(--accent-kumkum)" }}>
            साँझ १० मिनट शांत ध्यान
          </h2>
          <ol className="list-decimal pl-5 text-sm space-y-1.5" style={{ color: "var(--ink-secondary)" }}>
            <li>दिन भर के कार्यों को मन से धीरे-धीरे जाने दें।</li>
            <li>१० मिनट का मौन टाइमर लगाकर केवल अपनी स्वाभाविक श्वास को देखें।</li>
            <li>समापन पर शांति मंत्र या अपनी प्रिय आरती का स्मरण करें।</li>
          </ol>
        </div>
      </section>

      <p className="text-center text-xs" style={{ color: "var(--ink-muted)" }}>
        सूचना: यह ध्यान व श्वास अभ्यास केवल मानसिक शांति और दैनिक एकाग्रता हेतु है; यह किसी चिकित्सीय परामर्श का विकल्प नहीं है।
      </p>
    </div>
  );
}
