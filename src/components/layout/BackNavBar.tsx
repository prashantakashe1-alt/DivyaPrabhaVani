"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

/**
 * Determines a logical parent route if the user landed directly on an inner page
 * (e.g., from a WhatsApp share or Google search) where browser history has no previous in-app page.
 */
export function getParentFallbackRoute(pathname: string | null): string {
  if (!pathname || pathname === "/") return "/";
  if (pathname.startsWith("/temples/")) return "/temples";
  if (pathname.startsWith("/saints/")) return "/manohar";
  if (pathname.startsWith("/manohar-prasang/")) return "/manohar";
  if (pathname.startsWith("/aarti/")) return "/sandhya-deep";
  if (
    pathname.startsWith("/chalisa/") ||
    pathname.startsWith("/stotra/") ||
    pathname.startsWith("/mantra/")
  ) {
    return "/arunodaya";
  }
  return "/";
}

export function useSmartBack() {
  const router = useRouter();
  const pathname = usePathname();

  const handleBack = () => {
    const hasSameOriginReferrer =
      typeof document !== "undefined" &&
      document.referrer !== "" &&
      document.referrer.startsWith(window.location.origin);

    if (typeof window !== "undefined" && (window.history.length > 2 || hasSameOriginReferrer)) {
      router.back();
    } else {
      router.push(getParentFallbackRoute(pathname));
    }
  };

  return { handleBack, isHome: !pathname || pathname === "/", isAdmin: pathname?.startsWith("/admin") };
}

/**
 * Clean Back navigation bar shown at the top of every inner page (mobile + desktop).
 */
export function BackNavBar() {
  const { handleBack, isHome, isAdmin } = useSmartBack();
  const { t } = useLanguage();

  if (isHome || isAdmin) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 pt-3 pb-0">
      <button
        type="button"
        onClick={handleBack}
        aria-label={t("backButton")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors hover:opacity-90 cursor-pointer"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-subtle)",
          color: "var(--ink-secondary)",
        }}
      >
        <ArrowLeft className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
        <span>{t("backButton")}</span>
      </button>
    </div>
  );
}
