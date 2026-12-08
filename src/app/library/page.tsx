import type { Metadata } from "next";
import { getActiveModules, getPublishedContents } from "@/lib/data/repository";
import { LibraryBrowser } from "@/components/spiritual/LibraryBrowser";

export const metadata: Metadata = {
  title: "आध्यात्मिक पुस्तकालय — चालीसा, स्तोत्र, आरती",
  description: "तीर्थवाणी पर सभी प्रकाशित हिंदी चालीसा, स्तोत्र, आरती और मंत्र खोजें एवं पढ़ें।",
};

export const revalidate = 300;

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const params = await searchParams;
  const [contents, modules] = await Promise.all([
    getPublishedContents(),
    getActiveModules(),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          आध्यात्मिक पुस्तकालय
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          शुद्ध मूल पाठ और सरल हिंदी भावार्थ — मोबाइल पर सहज पठन के लिए।
        </p>
      </header>
      <LibraryBrowser
        contents={contents}
        modules={modules}
        initialModule={params.module || "all"}
      />
    </div>
  );
}
