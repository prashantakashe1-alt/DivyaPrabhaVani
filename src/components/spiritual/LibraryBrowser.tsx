"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import {
  getLocalizedText,
  type ContentItem,
  type SpiritualModule,
} from "@/lib/schemas/spiritual";

export function LibraryBrowser({
  contents,
  modules,
  initialModule = "all",
}: {
  contents: ContentItem[];
  modules: SpiritualModule[];
  initialModule?: string;
}) {
  const searchParams = useSearchParams();
  const [selectedModule, setSelectedModule] = useState<string>(initialModule);
  const [queryText, setQueryText] = useState<string>("");

  useEffect(() => {
    const mod = searchParams.get("module");
    if (mod) setSelectedModule(mod);
  }, [searchParams]);

  const textModules = useMemo(
    () => modules.filter((m) => m.contentType === "devotional_text" || m.contentType === "scripture"),
    [modules]
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return contents.filter((item) => {
      if (selectedModule !== "all" && item.moduleId !== selectedModule) return false;
      if (!q) return true;
      const haystack = [
        item.title.hi,
        item.title.en,
        item.summary.hi,
        item.deity,
        item.slug,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [contents, selectedModule, queryText]);

  return (
    <div className="space-y-6">
      {/* Search box */}
      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2"
          style={{ color: "var(--ink-muted)" }}
        />
        <input
          type="search"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="चालीसा, स्तोत्र, आरती या देवता खोजें (उदा. हनुमान, गणेश)..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl text-sm pothi-card focus:outline-none"
          style={{ color: "var(--ink-primary)" }}
        />
      </div>

      {/* Module filter pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedModule("all")}
          className="px-3.5 py-1.5 rounded-full text-xs border cursor-pointer"
          style={{
            backgroundColor: selectedModule === "all" ? "var(--accent-kumkum)" : "var(--bg-elevated)",
            color: selectedModule === "all" ? "#FAF6EE" : "var(--ink-secondary)",
            borderColor: "var(--border-subtle)",
          }}
        >
          सभी पाठ
        </button>
        {textModules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setSelectedModule(mod.slug)}
            className="px-3.5 py-1.5 rounded-full text-xs border cursor-pointer"
            style={{
              backgroundColor:
                selectedModule === mod.slug ? "var(--accent-kumkum)" : "var(--bg-elevated)",
              color: selectedModule === mod.slug ? "#FAF6EE" : "var(--ink-secondary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {getLocalizedText(mod.title, "hi")}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl p-8 text-center pothi-card text-sm" style={{ color: "var(--ink-muted)" }}>
          इस खोज के लिए अभी कोई प्रकाशित पाठ उपलब्ध नहीं है।
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/${item.moduleId}/${item.slug}`}
              className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--accent-brass)" }}>{item.deity || item.moduleId}</span>
                <span style={{ color: "var(--ink-muted)" }}>{item.readingTimeMin} मिनट</span>
              </div>
              <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                {getLocalizedText(item.title, "hi")}
              </h2>
              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                {getLocalizedText(item.summary, "hi")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
