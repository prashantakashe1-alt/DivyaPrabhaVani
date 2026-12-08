"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, Search, Bookmark, ShieldCheck } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

const DESKTOP_NAV = [
  { href: "/", label: "मुख्य" },
  { href: "/arunodaya", label: "अरुणोदय पाठ" },
  { href: "/sandhya-deep", label: "संध्या दीप" },
  { href: "/temples", label: "तीर्थप्रभा" },
  { href: "/manohar", label: "मनोहर संग्रह" },
  { href: "/saved", label: "सहेजे गए" },
];

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "var(--bg-parchment)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-base font-pothi border"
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
              className="block font-pothi text-lg sm:text-xl tracking-wide whitespace-nowrap"
              style={{ color: "var(--ink-primary)" }}
            >
              तीर्थ प्रभा वाणी
            </span>
            <span
              className="block text-[10px] sm:text-[11px] tracking-widest uppercase"
              style={{ color: "var(--ink-muted)" }}
            >
              TirthPrabhaVani
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-4 text-sm">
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
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href="/library"
            className="p-2 rounded-full border"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title="सभी पाठ खोजें"
            aria-label="सभी पाठ खोजें"
          >
            <Search className="w-4 h-4" />
          </Link>
          <Link
            href="/saved"
            className="md:hidden p-2 rounded-full border"
            style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            title="सहेजे गए पाठ"
            aria-label="सहेजे गए पाठ"
          >
            <Bookmark className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-secondary)",
            }}
            title={theme === "pothi" ? "संध्या (रात्रि) मोड" : "प्रभा (दिन) मोड"}
          >
            {theme === "pothi" ? (
              <>
                <Moon className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                <span className="hidden sm:inline">संध्या</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" style={{ color: "var(--accent-brass)" }} />
                <span className="hidden sm:inline">प्रभा</span>
              </>
            )}
          </button>
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--ink-muted)",
            }}
            title="Admin CMS"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>CMS</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
