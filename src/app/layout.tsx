import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AdminSessionBar } from "@/components/admin/AdminSessionBar";
import { BackNavBar } from "@/components/layout/BackNavBar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { safeJsonLd } from "@/lib/security/sanitize";
import {
  SITE_URL,
  SITE_NAME_FULL,
  buildWebsiteAndOrgJsonLd,
} from "@/lib/seo/site-config";

const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  "U_K_S27P5NGwut0vsT9FDpQcX5gqmk1RdL_tcIPKu8c";

const bingVerification = (
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || ""
).trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — हनुमान चालीसा, आरती, मंत्र, स्तोत्र एवं भारत के पावन तीर्थ",
    template: "%s | दिव्य प्रभा वाणी (DivyaPrabhaVani)",
  },
  description:
    "दिव्य प्रभा वाणी (DivyaPrabhaVani) — हिंदी, मराठी और अंग्रेज़ी में ६ स्तंभों वाला शांत आध्यात्मिक मंच: अरुणोदय पाठ (हनुमान चालीसा, स्तोत्र, मंत्र), संध्या दीप (आरती संग्रह), तीर्थप्रभा (पावन मंदिर — १२ ज्योतिर्लिंग, अष्टविनायक), मनोहर संग्रह (संत प्रसंग), ध्यान साधना एवं बाल संस्कार क्विज़।",
  keywords: [
    "दिव्य प्रभा वाणी",
    "DivyaPrabhaVani",
    "divyaprabhavani",
    "divyaprabhavani.com",
    "अरुणोदय पाठ",
    "संध्या दीप",
    "तीर्थप्रभा",
    "मनोहर संग्रह",
    "बाल संस्कार",
    "हनुमान चालीसा हिंदी",
    "Hanuman Chalisa in Hindi",
    "गणपति अथर्वशीर्ष",
    "Ganapati Atharvashirsha",
    "सुखकर्ता दुःखहर्ता आरती",
    "आरती संग्रह हिंदी",
    "Aarti Sangrah Hindi",
    "गायत्री मंत्र",
    "महामृत्युंजय मंत्र",
    "द्वादश ज्योतिर्लिंग",
    "12 Jyotirlinga in India",
    "अष्टविनायक मंदिर महाराष्ट्र",
    "Ashtavinayak Temples",
    "ध्यान साधना",
    "108 Jaap Mala",
  ],
  alternates: {
    languages: {
      "hi-IN": "/",
      "x-default": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification:
    googleVerification || bingVerification
      ? {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        }
      : undefined,
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "hi_IN",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME_FULL,
    title: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — अरुणोदय पाठ, संध्या दीप, तीर्थप्रभा, संत वाणी, ध्यान एवं बाल संस्कार",
    description:
      "हिंदी, मराठी और अंग्रेज़ी में ६ स्तंभ: अरुणोदय पाठ, संध्या दीप आरतियाँ, पावन मंदिरों की तीर्थप्रभा, मनोहर संत संग्रह, ध्यान साधना एवं बाल संस्कार — बिना लॉगिन व विज्ञापन-मुक्त मंच।",
    images: [
      {
        url: "/images/deities/shri-ganesh.jpg",
        width: 1200,
        height: 675,
        alt: "दिव्य प्रभा वाणी — शुद्ध भक्ति पाठ एवं भारतीय आध्यात्मिक विरासत",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — ६ स्तंभों वाला शांत आध्यात्मिक मंच",
    description:
      "अरुणोदय पाठ, संध्या दीप, तीर्थप्रभा (भारत के पावन मंदिर), मनोहर संत संग्रह, ध्यान साधना एवं बाल संस्कार — हिंदी, मराठी व अंग्रेज़ी में।",
    images: ["/images/deities/shri-ganesh.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="only light" />
        <meta name="supported-color-schemes" content="only light" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600&family=Tiro+Devanagari+Hindi&display=swap"
        />
      </head>
      <body className="min-h-dvh w-full max-w-full flex flex-col pb-[76px] lg:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(buildWebsiteAndOrgJsonLd()) }}
        />
        <GoogleAnalytics />
        <ThemeProvider>
          <LanguageProvider>
            <AdminSessionBar />
            <SiteHeader />
            <main className="flex-1">
              <BackNavBar />
              {children}
            </main>
            <SiteFooter />
            <MobileBottomNav />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
