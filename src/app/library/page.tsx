import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getActiveModules,
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
} from "@/lib/data/repository";
import { LibraryBrowser } from "@/components/spiritual/LibraryBrowser";

export const metadata: Metadata = {
  title: "खोज एवं आध्यात्मिक पुस्तकालय — चालीसा, स्तोत्र, आरती, मंत्र, तीर्थ",
  description:
    "दिव्य प्रभा वाणी पर हिंदी या अंग्रेज़ी में चालीसा, स्तोत्र, आरती, मंत्र, मंदिर (तीर्थप्रभा) और संत-प्रसंग तुरंत खोजें एवं पढ़ें।",
  alternates: {
    canonical: "/library",
  },
};

export default async function LibraryPage() {
  const [contents, modules, temples, saints] = await Promise.all([
    getPublishedContents(),
    getActiveModules(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          खोज एवं आध्यात्मिक पुस्तकालय
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          हिंदी या अंग्रेज़ी में खोजें — चालीसा, स्तोत्र, आरती, मंत्र, तीर्थप्रभा मंदिर एवं संत प्रसंग।
        </p>
      </header>
      <Suspense fallback={null}>
        <LibraryBrowser
          contents={contents}
          modules={modules}
          temples={temples}
          saints={saints}
        />
      </Suspense>
    </div>
  );
}
