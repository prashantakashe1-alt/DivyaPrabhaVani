"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import type { SavedBookmark } from "@/components/spiritual/ReadingExperience";

const BOOKMARKS_KEY = "tirthvani-bookmarks";

export default function SavedPage() {
  const [items, setItems] = useState<SavedBookmark[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const removeItem = (slug: string, moduleId: string) => {
    const next = items.filter((b) => !(b.slug === slug && b.moduleId === moduleId));
    setItems(next);
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          मेरा पाठ-संग्रह
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          आपके डिवाइस पर सुरक्षित — बिना लॉगिन के दैनिक पाठ के लिए तुरंत उपलब्ध।
        </p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl p-10 text-center pothi-card space-y-3">
          <Bookmark className="w-8 h-8 mx-auto" style={{ color: "var(--accent-brass)" }} />
          <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
            अभी आपके पाठ-संग्रह में कोई पाठ नहीं है। किसी भी चालीसा, आरती, मंत्र या स्तोत्र के ऊपर दिए बुकमार्क आइकन पर टैप करें।
          </p>
          <Link
            href="/library"
            className="inline-block px-4 py-2 rounded-full text-xs font-medium"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            पुस्तकालय देखें
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={`${item.moduleId}-${item.slug}`}
              className="rounded-2xl p-4 pothi-card flex items-start justify-between gap-4"
            >
              <Link href={`/${item.moduleId}/${item.slug}`} className="flex-1 space-y-1">
                <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
                  {item.title}
                </h2>
                <p className="text-xs line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                  {item.summary}
                </p>
              </Link>
              <button
                type="button"
                onClick={() => removeItem(item.slug, item.moduleId)}
                className="p-2 rounded-full border cursor-pointer"
                style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
                aria-label="हटाएँ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
