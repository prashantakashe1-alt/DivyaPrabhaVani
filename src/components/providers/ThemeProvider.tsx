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
