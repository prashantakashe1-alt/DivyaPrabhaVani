"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sunrise, Flame, Landmark, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "मुख्य", icon: Home },
  { href: "/arunodaya", label: "अरुणोदय", icon: Sunrise },
  { href: "/sandhya-deep", label: "संध्या दीप", icon: Flame },
  { href: "/temples", label: "तीर्थप्रभा", icon: Landmark },
  { href: "/manohar", label: "मनोहर", icon: Sparkles },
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
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
