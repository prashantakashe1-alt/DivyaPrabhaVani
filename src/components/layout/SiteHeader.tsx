"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Search, Bookmark, Globe, Sparkles } from "lucide-react";
import { useSmartBack } from "@/components/layout/BackNavBar";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { UI_LOCALE_OPTIONS, type UiKey, type UiLocale } from "@/lib/i18n/ui-dictionary";
import {
  HomeTempleIcon,
  SunriseVedicIcon,
  DiyaLampIcon,
  IndianTempleIcon,
  ManoharLotusIcon,
  BalSanskarIcon,
} from "@/components/spiritual/SpiritualIcons";

const DESKTOP_NAV: { href: string; key: UiKey; icon: typeof HomeTempleIcon | typeof Bookmark }[] = [
  { href: "/", key: "navHome", icon: HomeTempleIcon },
  { href: "/arunodaya", key: "navArunodaya", icon: SunriseVedicIcon },
  { href: "/sandhya-deep", key: "navSandhya", icon: DiyaLampIcon },
  { href: "/temples", key: "navTemples", icon: IndianTempleIcon },
  { href: "/manohar", key: "navManohar", icon: ManoharLotusIcon },
  { href: "/bal-sanskar", key: "navBalSanskar", icon: BalSanskarIcon },
  { href: "/mantra-card", key: "navMantraCard", icon: Sparkles },
  { href: "/saved", key: "navSaved", icon: Bookmark },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { handleBack, isHome, isAdmin } = useSmartBack();
  const { locale, setLocale, t } = useLanguage();

  return (
    <header
      className="site-header-bar sticky top-0 z-40 w-full max-w-full border-b transition-transform duration-200 ease-out"
      style={{
        backgroundColor: "var(--bg-parchment)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-5xl mx-auto w-full px-[10px] sm:px-4 h-[56px] sm:h-16 flex items-center justify-between gap-[6px] sm:gap-2">
        <div className="flex items-center gap-[6px] sm:gap-2 min-w-0">
          {!isHome && !isAdmin && (
            <button
              type="button"
              onClick={handleBack}
              aria-label={t("backButton")}
              title={t("backButton")}
              className="hidden md:inline-flex p-2 rounded-full border cursor-pointer shrink-0 transition-colors"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--accent-kumkum)",
              }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-[6px] sm:gap-2 group shrink-0">
            <span
              className="w-[28px] h-[28px] sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[13px] sm:text-base font-pothi border shrink-0"
              style={{
                backgroundColor: "var(--accent-kumkum)",
                color: "#FAF6EE",
                borderColor: "var(--accent-brass)",
              }}
              aria-hidden="true"
            >
              ॐ
            </span>
            <div className="leading-tight">
              <span
                className="block font-pothi text-[14.5px] sm:text-xl tracking-normal sm:tracking-wide whitespace-nowrap"
                style={{ color: "var(--ink-primary)" }}
              >
                {t("brandName")}
              </span>
              <span
                className="block text-[10px] sm:text-[12px] tracking-wider whitespace-nowrap"
                style={{ color: "var(--ink-muted)" }}
              >
                DivyaPrabhaVani
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation (1024px+): keeps tablets (768px-1023px) spacious */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-3 text-[12px] xl:text-[13px]">
          {DESKTOP_NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:underline underline-offset-4"
                style={{
                  color: active ? "var(--accent-kumkum)" : "var(--ink-secondary)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.href === "/saved" ? (
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                ) : item.href === "/mantra-card" ? (
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" active={active} />
                )}
                <span>{t(item.key)}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Dropdown + Search + Mobile Saved */}
        <div className="flex items-center gap-[4px] sm:gap-1.5 shrink-0">
          <div
            className="inline-flex items-center gap-[2px] sm:gap-1 px-[5px] sm:px-2 py-[3px] sm:py-1 rounded-full border text-[11.5px] sm:text-[12px]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            <Globe className="w-[12px] h-[12px] sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: "var(--accent-kumkum)" }} />
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as UiLocale)}
              aria-label={t("languageLabel")}
              title={t("languageLabel")}
              className="bg-transparent text-[11.5px] sm:text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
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
            className="p-[5px] sm:p-2 rounded-full border shrink-0"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title={t("navSearchAll")}
            aria-label={t("navSearchAll")}
          >
            <Search className="w-[15px] h-[15px] sm:w-4 sm:h-4" />
          </Link>
          <Link
            href="/saved"
            className="lg:hidden p-[5px] sm:p-2 rounded-full border shrink-0"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title={t("navSaved")}
            aria-label={t("navSaved")}
          >
            <Bookmark className="w-[15px] h-[15px] sm:w-4 sm:h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
