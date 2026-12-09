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

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-subtle)",
      }}
      aria-label="मोबाइल व टैबलेट नेविगेशन"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg md:max-w-2xl mx-auto">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-0.5 text-[12px] leading-tight text-center px-0.5"
              style={{
                color: active ? "var(--accent-kumkum)" : "var(--ink-muted)",
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon className="w-6 h-6" active={active} />
              <span className="truncate max-w-full">{t(item.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
