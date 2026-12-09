"use client";

import { createContext, useContext, useEffect } from "react";
import { initFirebaseAppCheck } from "@/lib/firebase/client";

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
    // Phase 1: keep only warm Day (Pothi) view and prevent browser auto-dark inversion
    document.documentElement.setAttribute("data-theme", "pothi");
    document.documentElement.style.colorScheme = "light only";
    try {
      window.localStorage.removeItem("tirthvani-theme");
    } catch {
      // ignore
    }
    // Initialize Firebase App Check when configured (zero-breaking if env var is unset)
    initFirebaseAppCheck();

    if ("serviceWorker" in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let refreshing = false;

      const onControllerChange = () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          // Immediately check for latest deployed build
          reg.update().catch(() => {});

          // Also check whenever user returns to an already-open tab on mobile/desktop
          const onVisible = () => {
            if (document.visibilityState === "visible") {
              reg.update().catch(() => {});
            }
          };
          document.addEventListener("visibilitychange", onVisible);
        })
        .catch(() => {});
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
