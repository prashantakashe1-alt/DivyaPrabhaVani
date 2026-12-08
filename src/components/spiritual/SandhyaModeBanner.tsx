"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

export function SandhyaModeBanner() {
  const { theme, toggleTheme } = useTheme();
  const isSandhya = theme === "sandhya";

  return (
    <div className="rounded-2xl p-4 sandal-surface flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
      <div className="space-y-0.5">
        <p className="font-medium" style={{ color: "var(--ink-primary)" }}>
          {isSandhya ? "संध्या (रात्रि) पठन मोड सक्रिय है" : "साँझ की शांत आरती के लिए संध्या मोड आज़माएँ"}
        </p>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          धीमी दीपक-सी रोशनी में आँखों को बिना थकाए आरती और प्रार्थना पढ़ें।
        </p>
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
        style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
      >
        {isSandhya ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        <span>{isSandhya ? "प्रभा (दिन) मोड" : "संध्या मोड चालू करें"}</span>
      </button>
    </div>
  );
}
