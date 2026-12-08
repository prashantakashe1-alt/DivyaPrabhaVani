"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Landmark, Bookmark, Info } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "मुख्य", icon: Home },
  { href: "/library", label: "पुस्तकालय", icon: BookOpen },
  { href: "/temples", label: "तीर्थ", icon: Landmark },
  { href: "/saved", label: "सहेजे गए", icon: Bookmark },
  { href: "/disclaimer", label: "जानकारी", icon: Info },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-elevated) 94%, transparent)",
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
              className="flex flex-col items-center justify-center gap-1 text-[11px]"
              style={{
                color: active ? "var(--accent-kumkum)" : "var(--ink-muted)",
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
