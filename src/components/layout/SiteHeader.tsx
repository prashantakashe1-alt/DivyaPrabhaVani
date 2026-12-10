"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Search, Bookmark, Globe } from "lucide-react";
import { useSmartBack } from "@/components/layout/BackNavBar";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { UI_LOCALE_OPTIONS, type UiKey, type UiLocale } from "@/lib/i18n/ui-dictionary";

const DESKTOP_NAV: { href: string; key: UiKey }[] = [
  { href: "/", key: "navHome" },
  { href: "/arunodaya", key: "navArunodaya" },
  { href: "/sandhya-deep", key: "navSandhya" },
  { href: "/temples", key: "navTemples" },
  { href: "/manohar", key: "navManohar" },
  { href: "/bal-sanskar", key: "navBalSanskar" },
  { href: "/saved", key: "navSaved" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { handleBack, isHome, isAdmin } = useSmartBack();
  const { locale, setLocale, t } = useLanguage();

  return (
    <header
      className="sticky top-0 z-40 w-full max-w-full border-b"
      style={{
        backgroundColor: "var(--bg-parchment)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-5xl mx-auto w-full px-2.5 sm:px-4 h-[56px] sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2 overflow-hidden">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
          {!isHome && !isAdmin && (
            <button
              type="button"
              onClick={handleBack}
              aria-label={t("backButton")}
              title={t("backButton")}
              className="p-[6px] sm:p-2 rounded-full border cursor-pointer shrink-0 transition-colors"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--accent-kumkum)",
              }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 group min-w-0">
            <span
              className="w-[30px] h-[30px] sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[14px] sm:text-base font-pothi border shrink-0"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
                borderColor: "var(--accent-brass)",
              }}
              aria-hidden="true"
            >
              ॐ
            </span>
            <div className="leading-tight min-w-0">
              <span
                className="block font-pothi text-[15px] sm:text-xl tracking-normal sm:tracking-wide truncate"
                style={{ color: "var(--ink-primary)" }}
              >
                {t("brandName")}
              </span>
              <span
                className="block text-[10px] sm:text-[12px] tracking-wider truncate"
                style={{ color: "var(--ink-muted)" }}
              >
                DivyaPrabhaVani
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation (1024px+): keeps tablets (768px-1023px) spacious */}
        <nav className="hidden lg:flex items-center gap-2.5 xl:gap-3.5 text-[13px] xl:text-sm">
          {DESKTOP_NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap transition-colors hover:underline underline-offset-4"
                style={{
                  color: active ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Dropdown + Search + Mobile Saved */}
        <div className="flex items-center gap-[4px] sm:gap-1.5 shrink-0">
          <div
            className="inline-flex items-center gap-[3px] sm:gap-1 px-[6px] sm:px-2 py-[4px] sm:py-1 rounded-full border text-[12px]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            <Globe className="w-[13px] h-[13px] sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as UiLocale)}
              aria-label={t("languageLabel")}
              title={t("languageLabel")}
              className="bg-transparent text-[12px] sm:text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
              style={{ color: "var(--ink-primary)" }}
            >
              {UI_LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/library"
            className="p-[6px] sm:p-2 rounded-full border shrink-0"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title={t("navSearchAll")}
            aria-label={t("navSearchAll")}
          >
            <Search className="w-4 h-4" />
          </Link>
          <Link
            href="/saved"
            className="lg:hidden p-[6px] sm:p-2 rounded-full border shrink-0"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title={t("navSaved")}
            aria-label={t("navSaved")}
          >
            <Bookmark className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
