"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

/**
 * Floating rounded parchment-glass bottom dock for mobile & tablet (<1024px)
 * with kumkum-accented active icon pill and thumb-friendly spacing.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none px-2.5 sm:px-4"
      style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
    >
      <nav
        aria-label="मोबाइल व टैबलेट नेविगेशन"
        className="pointer-events-auto max-w-md md:max-w-2xl mx-auto rounded-2xl border backdrop-blur-md"
        style={{
          backgroundColor: "rgba(253, 250, 243, 0.93)",
          borderColor: "rgba(198, 156, 77, 0.45)",
          boxShadow: "0 10px 28px -8px rgba(43, 24, 16, 0.2), 0 2px 6px rgba(198, 156, 77, 0.14)",
        }}
      >
        <div className="grid grid-cols-5 px-1.5 py-1.5 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 rounded-xl text-[11.5px] leading-tight text-center transition-transform duration-150 active:scale-95"
              >
                <span
                  className="w-11 sm:w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200"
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
                  <Icon className="w-5 h-5" active={active} />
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
        </div>
      </nav>
    </div>
  );
}
