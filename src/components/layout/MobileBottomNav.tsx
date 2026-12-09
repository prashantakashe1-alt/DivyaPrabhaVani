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
 * Flush bottom navigation bar for mobile & tablet (<1024px) constrained strictly to 100% viewport width,
 * solid Pothi surface, rounded top corners, and kumkum-accented active icon pill.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  if (pathname?.startsWith("/admin")) return null;

  return (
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
      <div className="grid grid-cols-5 w-full max-w-[448px] md:max-w-[672px] mx-auto px-[4px] py-[6px] gap-0">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="min-w-0 group flex flex-col items-center justify-center gap-[2px] py-[3px] px-[2px] rounded-xl text-[11px] sm:text-xs leading-tight text-center transition-transform duration-150 active:scale-95"
            >
              <span
                className="w-[42px] sm:w-12 h-[26px] rounded-full flex items-center justify-center transition-all duration-200"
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
                <Icon className="w-[19px] h-[19px] sm:w-5 sm:h-5" active={active} />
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
  );
}
