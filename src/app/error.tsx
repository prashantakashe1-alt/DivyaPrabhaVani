"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw } from "lucide-react";

export default function GlobalPageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log minimal non-sensitive error marker for local debugging
    if (process.env.NODE_ENV !== "production") {
      console.error("[DivyaPrabhaVani Error Boundary]", error);
    }
  }, [error]);

  return (
    <div className="max-w-lg mx-auto px-4 py-14 text-center">
      <div
        className="rounded-3xl p-7 sm:p-9 pothi-card border space-y-4"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div
          className="w-14 h-14 rounded-full mx-auto flex items-center justify-center text-2xl border"
          style={{
            backgroundColor: "var(--accent-kumkum)",
            borderColor: "var(--accent-gold)",
            color: "#FAF6EE",
          }}
        >
          ॐ
        </div>

        <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          क्षमा करें — अस्थायी तकनीकी बाधा
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          यह पृष्ठ लोड करने में क्षणिक बाधा आई है। कृपया नीचे दिए बटन से पुनः प्रयास करें या मुख्य पृष्ठ पर लौटें।
        </p>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          हे पृष्ठ लोड करताना तात्पुरती अडचण आली आहे. कृपया पुन्हा प्रयत्न करा.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            <RefreshCw className="w-4 h-4" />
            <span>पुनः प्रयास करें</span>
          </button>

          <Link
            href="/"
            className="px-5 py-2.5 rounded-full text-sm font-semibold border inline-flex items-center gap-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            <Home className="w-4 h-4" />
            <span>मुख्य पृष्ठ पर जाएँ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
