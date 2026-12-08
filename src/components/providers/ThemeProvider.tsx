"use client";

import { createContext, useContext, useEffect, useState } from "react";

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
  const [theme, setTheme] = useState<ThemeMode>("pothi");

  useEffect(() => {
    const saved = window.localStorage.getItem("tirthvani-theme") as ThemeMode | null;
    if (saved === "sandhya" || saved === "pothi") {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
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

  const toggleTheme = () => {
    const next: ThemeMode = theme === "pothi" ? "sandhya" : "pothi";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("tirthvani-theme", next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
