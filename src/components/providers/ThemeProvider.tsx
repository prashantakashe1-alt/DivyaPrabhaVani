"use client";

import { createContext, useContext, useEffect } from "react";

type ThemeMode = "pothi" | "sandhya";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "pothi",
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Phase 1: keep only warm Day (Pothi) view; Night mode reserved for future release
    document.documentElement.setAttribute("data-theme", "pothi");
    try {
      window.localStorage.removeItem("tirthvani-theme");
    } catch {
      // ignore
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    // Load Devanagari web fonts non-blocking after first paint for instant mobile FCP
    const fontHref =
      "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600&family=Tiro+Devanagari+Hindi&display=swap";
    if (!document.querySelector(`link[href="${fontHref}"][rel="stylesheet"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = fontHref;
      document.head.appendChild(link);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: "pothi", toggleTheme: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
