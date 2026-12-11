import type { Metadata } from "next";
import Link from "next/link";
import { Music, ArrowRight } from "lucide-react";
import { getPublishedContents, getPublishedSaints } from "@/lib/data/repository";
import { getLocalizedText } from "@/lib/schemas/spiritual";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { ManoharLotusIcon } from "@/components/spiritual/SpiritualIcons";

export const metadata: Metadata = {
  title: "मनोहर संग्रह · संतों के प्रसंग एवं वाणी",
  description:
    "संतों और भक्तों के जीवन के प्रेरणादायक मनोहर प्रसंग एवं संत परंपरा की पावन वाणी।",
  alternates: {
    canonical: "/manohar",
  },
};

export default async function ManoharPage() {
  const [prasangList, saints] = await Promise.all([
    getPublishedContents("manohar-prasang"),
    getPublishedSaints(),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <header className="text-center space-y-2">
        <p
          className="text-xs tracking-[0.18em] uppercase inline-flex items-center gap-1.5"
          style={{ color: "var(--accent-brass)" }}
        >
          <ManoharLotusIcon className="w-4 h-4" active />
          <span>संतों के प्रसंग, वाणी एवं आध्यात्मिक शांति</span>
        </p>
        <h1 className="font-pothi text-3xl sm:text-4xl" style={{ color: "var(--ink-primary)" }}>
          मनोहर संग्रह
        </h1>
        <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
          संतों और भक्तों के जीवन से प्रमाणित, हृदयस्पर्शी प्रसंग एवं संत परंपरा के पावन उपदेश।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      {/* Manohar Prasang (Sourced Stories) */}
      <section className="space-y-4">
        <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          मनोहर प्रसंग (संतों और भक्तों की कथाएँ)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {prasangList.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl p-5 pothi-card flex flex-col justify-between gap-4"
            >
              <Link href={`/${item.moduleId}/${item.slug}`} className="space-y-2 block">
                <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
                  {item.deity || "संत प्रसंग"} • {item.readingTimeMin} मिनट
                </p>
                <h3 className="font-pothi text-xl leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {getLocalizedText(item.title, "hi")}
                </h3>
                <p className="text-xs sm:text-sm line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
                  {getLocalizedText(item.summary, "hi")}
                </p>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                <Link
                  href={`/${item.moduleId}/${item.slug}`}
                  className="font-medium inline-flex items-center gap-1"
                  style={{ color: "var(--accent-kumkum)" }}
                >
                  <span>प्रसंग पढ़ें</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                {item.relatedSaintSlug && (
                  <Link
                    href={`/saints/${item.relatedSaintSlug}`}
                    className="underline underline-offset-2"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    संपूर्ण जीवन परिचय →
                  </Link>
                )}
                {item.relatedTempleSlug && (
                  <Link
                    href={`/temples/${item.relatedTempleSlug}`}
                    className="underline underline-offset-2"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    तीर्थ दर्शन →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saints Biographies */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            संत एवं गुरु परंपरा
          </h2>
          <Link href="/saints" className="text-xs hover:underline" style={{ color: "var(--accent-kumkum)" }}>
            सभी संत →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {saints.map((saint) => (
            <Link
              key={saint.id}
              href={`/saints/${saint.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-1.5"
            >
              <p className="text-xs" style={{ color: "var(--accent-brass)" }}>
                {getLocalizedText(saint.era, "hi")}
              </p>
              <h3 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(saint.name, "hi")}
              </h3>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(saint.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Meditation & Breathing Tool Link */}
      <Link
        href="/dhyan"
        className="rounded-2xl p-6 pothi-card hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--accent-kumkum)" }}>
            ध्यान एवं श्वास साधना • लाइव
          </p>
          <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            प्रातः श्वास साधना, मौन ध्यान टाइमर एवं १०८ जप माला
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
            ४-४-६ श्वास अभ्यास, ५–२० मिनट का शांत टाइमर और डिजिटल जप काउंटर।
          </p>
        </div>
        <ArrowRight className="w-5 h-5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
      </Link>

      {/* Phase 2 Calm Preview Card: Manohar Sangeet */}
      <section className="rounded-2xl p-6 sandal-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p
            className="text-xs uppercase tracking-widest inline-flex items-center gap-1.5"
            style={{ color: "var(--accent-brass)" }}
          >
            <Music className="w-3.5 h-3.5" />
            <span>द्वितीय चरण (Phase 2 — शीघ्र उपलब्ध)</span>
          </p>
          <h2 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            मनोहर संगीत
          </h2>
          <p className="text-xs sm:text-sm max-w-xl" style={{ color: "var(--ink-secondary)" }}>
            प्रातःकालीन बाँसुरी, तानपुरा, वीणा वादन और शांत ध्यान संगीत — शीघ्र ही यहाँ जोड़ा जाएगा।
          </p>
        </div>
      </section>
    </div>
  );
}
