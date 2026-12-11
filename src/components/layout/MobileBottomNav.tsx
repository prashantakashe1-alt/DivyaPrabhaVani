"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  X,
  Sparkles,
  Bookmark,
  Search,
  Info,
  Mail,
  ShieldCheck,
  Users,
  ChevronRight,
} from "lucide-react";
import {
  HomeTempleIcon,
  SunriseVedicIcon,
  DiyaLampIcon,
  IndianTempleIcon,
  ManoharLotusIcon,
} from "@/components/spiritual/SpiritualIcons";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { UiKey } from "@/lib/i18n/ui-dictionary";

const NAV_ITEMS: { href: string; key: UiKey; icon: typeof HomeTempleIcon }[] = [
  { href: "/", key: "navHome", icon: HomeTempleIcon },
  { href: "/arunodaya", key: "navArunodayaShort", icon: SunriseVedicIcon },
  { href: "/sandhya-deep", key: "navSandhya", icon: DiyaLampIcon },
  { href: "/temples", key: "navTemples", icon: IndianTempleIcon },
  { href: "/manohar", key: "navManoharShort", icon: ManoharLotusIcon },
];

const MORE_ROUTES = [
  "/bal-sanskar",
  "/dhyan",
  "/saved",
  "/library",
  "/saints",
  "/about",
  "/contact",
  "/disclaimer",
];

/**
 * Flush bottom navigation bar for mobile & tablet (<1024px) with the 5 primary pillars +
 * 6th "अन्य (More)" drawer button containing Bal Sanskar, Dhyan, Saved, Library, Saints, About, Contact & Disclaimer.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  // Automatically close the "अन्य" sheet on route change or Escape key
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moreOpen]);

  if (pathname?.startsWith("/admin")) return null;

  const isMoreRouteActive = MORE_ROUTES.some((route) => pathname?.startsWith(route));
  const moreActive = moreOpen || isMoreRouteActive;

  return (
    <>
      {/* Slide-up "अन्य" Menu Drawer above the bottom bar */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={t("moreSheetTitle")}
        >
          {/* Dimmed backdrop */}
          <button
            type="button"
            aria-label={t("closeLabel")}
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px] cursor-pointer"
          />

          {/* Pothi Drawer Sheet */}
          <div
            className="relative w-full max-w-[520px] rounded-t-3xl border-t px-4 pt-4 pb-6 shadow-2xl max-h-[82dvh] overflow-y-auto"
            style={{
              backgroundColor: "var(--bg-parchment)",
              borderColor: "rgba(198, 156, 77, 0.55)",
              paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))",
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-3 mb-3 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <h2 className="font-pothi text-lg leading-snug" style={{ color: "var(--ink-primary)" }}>
                  {t("moreSheetTitle")}
                </h2>
                <p className="text-[11px] leading-snug" style={{ color: "var(--ink-muted)" }}>
                  {t("moreSheetSub")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t("closeLabel")}
                className="p-1.5 rounded-full border cursor-pointer shrink-0"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--ink-secondary)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Highlighted Spiritual Pillars (Bal Sanskar + Dhyan) */}
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <Link
                href="/bal-sanskar"
                onClick={() => setMoreOpen(false)}
                className="rounded-2xl p-3 border flex flex-col justify-between gap-1.5 transition-shadow hover:shadow-sm"
                style={{
                  backgroundColor: pathname?.startsWith("/bal-sanskar")
                    ? "var(--accent-kumkum-soft)"
                    : "var(--bg-elevated)",
                  borderColor: pathname?.startsWith("/bal-sanskar")
                    ? "var(--accent-kumkum)"
                    : "var(--accent-brass)",
                }}
              >
                <div className="flex items-center justify-between">
                  <Sparkles className="w-4 h-4" style={{ color: "var(--accent-kumkum)" }} />
                  <ChevronRight className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                </div>
                <div>
                  <p className="font-pothi text-[15px] leading-snug" style={{ color: "var(--ink-primary)" }}>
                    {t("navBalSanskar")}
                  </p>
                  <p className="text-[10.5px] leading-tight mt-0.5" style={{ color: "var(--ink-muted)" }}>
                    श्लोक • कथा • पर्व • क्विज़
                  </p>
                </div>
              </Link>

              <Link
                href="/dhyan"
                onClick={() => setMoreOpen(false)}
                className="rounded-2xl p-3 border flex flex-col justify-between gap-1.5 transition-shadow hover:shadow-sm"
                style={{
                  backgroundColor: pathname?.startsWith("/dhyan")
                    ? "var(--accent-kumkum-soft)"
                    : "var(--bg-elevated)",
                  borderColor: pathname?.startsWith("/dhyan")
                    ? "var(--accent-kumkum)"
                    : "var(--border-subtle)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-pothi"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                    aria-hidden="true"
                  >
                    ॐ
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                </div>
                <div>
                  <p className="font-pothi text-[15px] leading-snug" style={{ color: "var(--ink-primary)" }}>
                    {t("navDhyan")}
                  </p>
                  <p className="text-[10.5px] leading-tight mt-0.5" style={{ color: "var(--ink-muted)" }}>
                    श्वास • टाइमर • १०८ जप माला
                  </p>
                </div>
              </Link>
            </div>

            {/* Additional Sections & Site Information List */}
            <div
              className="rounded-2xl border divide-y overflow-hidden"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {[
                {
                  href: "/saved",
                  label: t("navSaved"),
                  sub: "आपके बुकमार्क किए गए दैनिक पाठ",
                  icon: Bookmark,
                },
                {
                  href: "/library",
                  label: t("navSearchAll"),
                  sub: "चालीसा, स्तोत्र, आरती, मंत्र व मंदिर खोज",
                  icon: Search,
                },
                {
                  href: "/saints",
                  label: t("navSaints"),
                  sub: "भारत के पूज्य संतों का जीवन-परिचय एवं वाणी",
                  icon: Users,
                },
                {
                  href: "/about",
                  label: t("navAbout"),
                  sub: "दिव्य प्रभा वाणी (DivyaPrabhaVani) परिचय",
                  icon: Info,
                },
                {
                  href: "/contact",
                  label: t("navContact"),
                  sub: "नया पाठ जोड़ें या सुधार सुझाव भेजें",
                  icon: Mail,
                },
                {
                  href: "/disclaimer",
                  label: t("navDisclaimer"),
                  sub: "शास्त्रीय स्रोत, कॉपीराइट व मीडिया नीति",
                  icon: ShieldCheck,
                },
              ].map((entry) => {
                const EntryIcon = entry.icon;
                const active = pathname?.startsWith(entry.href);
                return (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent-kumkum-soft)" : "transparent",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          color: active ? "var(--accent-kumkum)" : "var(--accent-brass)",
                        }}
                      >
                        <EntryIcon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p
                          className="text-[13.5px] font-medium truncate"
                          style={{ color: active ? "var(--accent-kumkum)" : "var(--ink-primary)" }}
                        >
                          {entry.label}
                        </p>
                        <p className="text-[10.5px] truncate mt-0.5" style={{ color: "var(--ink-muted)" }}>
                          {entry.sub}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: "var(--ink-muted)" }} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fixed 6-Column Bottom Bar */}
      <nav
        aria-label="मोबाइल व टैबलेट नेविगेशन"
        className="lg:hidden fixed bottom-0 left-0 right-0 w-full max-w-[100vw] overflow-hidden z-40 rounded-t-2xl border-t"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "rgba(198, 156, 77, 0.5)",
          boxShadow: "0 -6px 24px -6px rgba(43, 24, 16, 0.14)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="grid grid-cols-6 w-full max-w-[460px] md:max-w-[700px] mx-auto px-[2px] sm:px-2 py-[5px] gap-0">
          {NAV_ITEMS.map((item) => {
            const active =
              !moreOpen &&
              (item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                aria-current={active ? "page" : undefined}
                className="min-w-0 group flex flex-col items-center justify-center gap-[2px] py-[2px] px-[1px] rounded-xl text-[10px] sm:text-xs leading-tight text-center transition-transform duration-150 active:scale-95"
              >
                <span
                  className="w-[36px] sm:w-11 h-[25px] rounded-full flex items-center justify-center transition-all duration-200"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--accent-kumkum)",
                          color: "#FAF6EE",
                          boxShadow: "0 2px 8px rgba(124, 45, 18, 0.28)",
                        }
                      : {
                          color: "var(--ink-secondary)",
                        }
                  }
                >
                  <Icon className="w-[17px] h-[17px] sm:w-5 sm:h-5" active={active} />
                </span>
                <span
                  className="truncate max-w-full transition-colors"
                  style={{
                    color: active ? "var(--accent-kumkum)" : "var(--ink-muted)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {t(item.key)}
                </span>
              </Link>
            );
          })}

          {/* 6th Tab: अन्य (More) */}
          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            aria-label={t("navMore")}
            className="min-w-0 group flex flex-col items-center justify-center gap-[2px] py-[2px] px-[1px] rounded-xl text-[10px] sm:text-xs leading-tight text-center transition-transform duration-150 active:scale-95 cursor-pointer"
          >
            <span
              className="w-[36px] sm:w-11 h-[25px] rounded-full flex items-center justify-center transition-all duration-200"
              style={
                moreActive
                  ? {
                      backgroundColor: "var(--accent-kumkum)",
                      color: "#FAF6EE",
                      boxShadow: "0 2px 8px rgba(124, 45, 18, 0.28)",
                    }
                  : {
                      color: "var(--ink-secondary)",
                    }
              }
            >
              <LayoutGrid className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]" />
            </span>
            <span
              className="truncate max-w-full transition-colors"
              style={{
                color: moreActive ? "var(--accent-kumkum)" : "var(--ink-muted)",
                fontWeight: moreActive ? 600 : 500,
              }}
            >
              {t("navMore")}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
