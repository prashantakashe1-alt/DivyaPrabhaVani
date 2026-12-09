"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translateUi, type UiKey, type UiLocale } from "@/lib/i18n/ui-dictionary";

const LOCALE_STORAGE_KEY = "divyaprabhavani-locale";

interface LanguageContextValue {
  locale: UiLocale;
  setLocale: (next: UiLocale) => void;
  t: (key: UiKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "hi",
  setLocale: () => {},
  t: (key) => translateUi("hi", key),
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<UiLocale>("hi");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as UiLocale | null;
      if (saved === "hi" || saved === "mr" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = (next: UiLocale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const t = (key: UiKey) => translateUi(locale, key);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
