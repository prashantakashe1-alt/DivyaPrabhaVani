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

const NAV_ITEMS = [
  { href: "/", label: "मुख्य", icon: HomeTempleIcon },
  { href: "/arunodaya", label: "अरुणोदय", icon: SunriseVedicIcon },
  { href: "/sandhya-deep", label: "संध्या दीप", icon: DiyaLampIcon },
  { href: "/temples", label: "तीर्थप्रभा", icon: IndianTempleIcon },
  { href: "/manohar", label: "मनोहर", icon: ManoharLotusIcon },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-subtle)",
      }}
      aria-label="मोबाइल नेविगेशन"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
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
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
