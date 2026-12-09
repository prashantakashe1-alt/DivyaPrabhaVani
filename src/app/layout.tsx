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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — हनुमान चालीसा, आरती, मंत्र, स्तोत्र एवं भारत के पावन तीर्थ",
    template: "%s | दिव्य प्रभा वाणी (DivyaPrabhaVani)",
  },
  description:
    "संपूर्ण श्री हनुमान चालीसा, गणपति अथर्वशीर्ष, संध्या आरती संग्रह (सुखकर्ता दुःखहर्ता, ॐ जय जगदीश हरे, लक्ष्मी आरती), वैदिक मंत्र, द्वादश ज्योतिर्लिंग, अष्टविनायक मंदिर इतिहास एवं ध्यान साधना — शांत, विज्ञापन-मुक्त मोबाइल हिंदी मंच।",
  keywords: [
    "दिव्य प्रभा वाणी",
    "DivyaPrabhaVani",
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
    canonical: "/",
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
  verification: googleVerification ? { google: googleVerification } : undefined,
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "hi_IN",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME_FULL,
    title: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — शुद्ध भक्ति पाठ, आरती, मंत्र एवं पावन तीर्थ",
    description:
      "हनुमान चालीसा, गणपति अथर्वशीर्ष, संध्या आरती, वैदिक मंत्र, ४० पावन मंदिरों का इतिहास और संत वाणी — शांत, विज्ञापन-मुक्त डिजिटल मंच।",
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
    title: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — शुद्ध भक्ति पाठ, आरती एवं पावन तीर्थ",
    description:
      "हनुमान चालीसा, गणपति अथर्वशीर्ष, आरती संग्रह, वैदिक मंत्र और भारत के पावन मंदिरों का प्रमाणित इतिहास।",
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
