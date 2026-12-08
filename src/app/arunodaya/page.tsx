import type { Metadata } from "next";
import Link from "next/link";
import { Sunrise, ArrowRight } from "lucide-react";
import { getPublishedContents } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";

export const metadata: Metadata = {
  title: "अरुणोदय पाठ · प्रातः पाठ",
  description:
    "प्रातःकालीन शुद्ध पाठ संग्रह — गायत्री मंत्र, वैदिक शांति मंत्र, श्री गणपति अथर्वशीर्ष और श्री हनुमान चालीसा।",
};

export default async function ArunodayaPage() {
  const all = await getPublishedContents();
  const morningTexts = all.filter((c) => c.ritualSlot?.includes("arunodaya"));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <Sunrise className="w-4 h-4" />
          <span>प्रातःकालीन साधना</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          अरुणोदय पाठ
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          दिन की पावन शुरुआत के लिए चुनिंदा प्रातः पाठ — गायत्री व वैदिक शांति मंत्र, श्री गणपति अथर्वशीर्ष एवं श्री हनुमान चालीसा।
        </p>
      </header>

      <OrnamentDivider symbol="☀" />

      <div className="grid gap-4 sm:grid-cols-2">
        {morningTexts.map((item) => (
          <Link
            key={item.id}
            href={`/${item.moduleId}/${item.slug}`}
            className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--accent-brass)" }}>{item.deity || "प्रातः पाठ"}</span>
                <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट पाठ</span>
              </div>
              <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(item.title, "hi")}
              </h2>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(item.summary, "hi")}
              </p>
            </div>
            <span
              className="text-xs font-medium inline-flex items-center gap-1"
              style={{ color: "var(--accent-kumkum)" }}
            >
              <span>पाठ आरंभ करें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <aside className="rounded-2xl p-5 sandal-surface text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
        <strong>शीघ्र जुड़ने वाले प्रातः पाठ:</strong> सूर्य प्रार्थना, श्री आदित्यहृदयम् एवं श्री राम रक्षा स्तोत्र।
      </aside>
    </div>
  );
}
