import Link from "next/link";
import { BookOpen, Home, Sparkles } from "lucide-react";

export default function NotFoundPage() {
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
          🪔
        </div>

        <p
          className="text-xs font-bold tracking-[0.2em]"
          style={{ color: "var(--accent-brass)" }}
        >
          DivyaPrabhaVani • 404
        </p>

        <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
          यह पृष्ठ उपलब्ध नहीं है
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          आप जिस लिंक पर आए हैं वह बदल गया है या उपलब्ध नहीं है। आप नीचे से सीधे दिव्य प्रभा वाणी के पावन अनुभागों पर जा सकते हैं।
        </p>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          तुम्ही शोधत असलेले पृष्ठ येथे उपलब्ध नाही — खालील मुख्य विभागांवर जा.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            <Home className="w-4 h-4" />
            <span>मुख्य पृष्ठ</span>
          </Link>

          <Link
            href="/arunodaya"
            className="px-4 py-2.5 rounded-full text-sm font-semibold border inline-flex items-center gap-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            <BookOpen className="w-4 h-4" />
            <span>अरुणोदय पाठ</span>
          </Link>

          <Link
            href="/mantra-card"
            className="px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            style={{ backgroundColor: "#16803C", color: "#FFFFFF" }}
          >
            <Sparkles className="w-4 h-4" />
            <span>आज का मंत्र कार्ड</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
