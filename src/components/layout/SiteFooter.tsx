"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SITE_FACEBOOK_URL, SITE_INSTAGRAM_URL, SITE_YOUTUBE_URL } from "@/lib/seo/site-config";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "@/components/spiritual/SpiritualIcons";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer
      className="mt-16 border-t py-10 text-sm"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--ink-secondary)",
      }}
    >
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              {t("brandName")} (DivyaPrabhaVani)
            </p>
            <p className="text-xs mt-0.5 font-medium" style={{ color: "var(--accent-kumkum)" }}>
              {t("brandTagline")}
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
              {t("brandSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link href="/arunodaya" className="hover:underline">
              {t("navArunodaya")}
            </Link>
            <Link href="/sandhya-deep" className="hover:underline">
              {t("navSandhya")}
            </Link>
            <Link href="/temples" className="hover:underline">
              {t("navTemples")}
            </Link>
            <Link href="/manohar" className="hover:underline">
              {t("navManohar")}
            </Link>
            <Link href="/dhyan" className="hover:underline">
              {t("navDhyan")}
            </Link>
            <Link href="/bal-sanskar" className="hover:underline">
              {t("navBalSanskar")}
            </Link>
            <Link href="/library" className="hover:underline">
              {t("navSearchAll")}
            </Link>
            <Link href="/about" className="hover:underline">
              {t("navAbout")}
            </Link>
            <Link href="/contact" className="hover:underline">
              {t("navContact")}
            </Link>
            <Link href="/disclaimer" className="hover:underline">
              {t("navDisclaimer")}
            </Link>
            <a
              href={SITE_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium hover:underline"
              style={{ color: "var(--accent-kumkum)" }}
              aria-label="Instagram @divyaprabhavani"
            >
              <InstagramIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Instagram</span>
            </a>
            <a
              href={SITE_FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium hover:underline"
              style={{ color: "var(--accent-kumkum)" }}
              aria-label="Facebook DivyaPrabhaVani"
            >
              <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Facebook</span>
            </a>
            <a
              href={SITE_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium hover:underline"
              style={{ color: "var(--accent-kumkum)" }}
              aria-label="YouTube @DivyaPrabhaVaniOfficial"
            >
              <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
              <span>YouTube</span>
            </a>
          </div>
        </div>

        {/* Humble Authenticity & Correction Request Note (Common on every page) */}
        <div
          className="rounded-xl px-4 py-3 text-xs leading-relaxed border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
            color: "var(--ink-secondary)",
          }}
        >
          {t("footerCorrectionNotePrefix")}{" "}
          <Link
            href="/contact"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--accent-kumkum)" }}
          >
            {t("navContact")}
          </Link>{" "}
          {t("footerCorrectionOr")}{" "}
          <a
            href="mailto:divyaprabhavani@gmail.com?subject=%E0%A4%B8%E0%A5%81%E0%A4%A7%E0%A4%BE%E0%A4%B0%20%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A4%A8%E0%A4%BE%20%E2%80%94%20%E0%A4%A6%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%AD%E0%A4%BE%20%E0%A4%B5%E0%A4%BE%E0%A4%A3%E0%A5%80"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--accent-kumkum)" }}
          >
            divyaprabhavani@gmail.com
          </a>{" "}
          {t("footerCorrectionNoteSuffix")}
        </div>

        <div
          className="pt-4 border-t text-xs flex flex-col sm:flex-row justify-between gap-2"
          style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
        >
          <p>{t("footerPublicDomain")}</p>
          <p>© {new Date().getFullYear()} {t("brandName")} (DivyaPrabhaVani)</p>
        </div>
      </div>
    </footer>
  );
}
