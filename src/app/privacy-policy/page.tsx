import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME_FULL, absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo/site-config";
import { safeJsonLd } from "@/lib/security/sanitize";

export const metadata: Metadata = {
  title: "गोपनीयता नीति (Privacy Policy) — DivyaPrabhaVani",
  description:
    "DivyaPrabhaVani (दिव्य प्रभा वाणी) वेबसाइट एवं Android ऐप की गोपनीयता नीति — विज्ञापन-मुक्त, बिना लॉगिन, सुरक्षित आध्यात्मिक मंच।",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "Privacy Policy — DivyaPrabhaVani",
    description: "Privacy Policy for DivyaPrabhaVani website and Android application.",
    url: absoluteUrl("/privacy-policy"),
    siteName: SITE_NAME_FULL,
  },
};

export default function PrivacyPolicyPage() {
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "मुख्य पृष्ठ", path: "/" },
    { name: "गोपनीयता नीति (Privacy Policy)", path: "/privacy-policy" },
  ]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <header className="space-y-2 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-xs font-bold tracking-[0.18em]" style={{ color: "var(--accent-brass)" }}>
          DivyaPrabhaVani · Legal &amp; Privacy
        </p>
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          गोपनीयता नीति (Privacy Policy)
        </h1>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          Effective Date: December 31, 2026 • Applies to divyaprabhavani.com &amp; DivyaPrabhaVani Android App (com.divyaprabhavani.app)
        </p>
      </header>

      <section className="rounded-2xl p-5 sm:p-7 pothi-card space-y-5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        <div className="space-y-1.5">
          <h2 className="font-pothi text-lg font-bold" style={{ color: "var(--accent-kumkum)" }}>
            1. Zero Forced Login &amp; Zero Ads (निर्मल एवं विज्ञापन-मुक्त मंच)
          </h2>
          <p>
            <strong>DivyaPrabhaVani</strong> (दिव्य प्रभा वाणी) is a free, ad-free devotional reading and spiritual heritage platform. Visitors can read all Chalisas, Stotras, Aartis, Mantras, Temple histories, Saint teachings, Bal Sanskar lessons, use the Dhyan / 108 Jaap Mala, and create personalized WhatsApp Mantra Cards <strong>without creating an account or signing in</strong>.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-pothi text-lg font-bold" style={{ color: "var(--accent-kumkum)" }}>
            2. Information Stored Locally on Your Device
          </h2>
          <p>
            To improve your daily reading convenience, preferences such as selected language (Hindi / Marathi / English), reading font size, theme, saved bookmarks, Jaap count, and the optional family name you type on the <strong>Mantra Card</strong> page are stored <strong>strictly inside your own browser/device local storage (<code>localStorage</code>)</strong>. This information is never uploaded to our servers or shared with any third party.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-pothi text-lg font-bold" style={{ color: "var(--accent-kumkum)" }}>
            3. Anonymous Analytics &amp; Infrastructure
          </h2>
          <p>
            We use <strong>Google Analytics 4 (GA4)</strong> solely to understand aggregate, anonymized usage patterns (such as popular prayers or daily card shares) so we can improve content quality. Our website and Android Trusted Web Activity (TWA) app are hosted on <strong>Google Firebase Hosting &amp; Cloud Firestore</strong> over encrypted HTTPS/TLS. We do not sell, rent, or trade user data, and we do not display third-party behavioral advertising.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-pothi text-lg font-bold" style={{ color: "var(--accent-kumkum)" }}>
            4. Children&apos;s Privacy (बाल संस्कार)
          </h2>
          <p>
            Our <em>Bal Sanskar</em> section provides family-friendly shlokas, moral stories, and interactive quizzes suitable for children and families. Because the platform requires no login and collects no personal information from visitors, no personal data is knowingly collected from children under 13.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-pothi text-lg font-bold" style={{ color: "var(--accent-kumkum)" }}>
            5. Contact Us (संपर्क)
          </h2>
          <p>
            If you have any questions regarding this Privacy Policy or content on DivyaPrabhaVani, please reach out via our{" "}
            <Link href="/contact" className="underline font-semibold" style={{ color: "var(--accent-kumkum)" }}>
              Contact Page (संपर्क पृष्ठ)
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
