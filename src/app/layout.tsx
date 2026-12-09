import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BackNavBar } from "@/components/layout/BackNavBar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://divyaprabhavani.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "दिव्य प्रभा वाणी (DivyaPrabhaVani) — शुद्ध हिंदी भक्ति पाठ, स्तोत्र एवं पावन तीर्थ",
    template: "%s | दिव्य प्रभा वाणी (DivyaPrabhaVani)",
  },
  description:
    "श्री हनुमान चालीसा, गणपति अथर्वशीर्ष, आरती संग्रह, भारत के पावन मंदिरों का प्रमाणित इतिहास एवं संत परंपरा — शांत, विज्ञापन-मुक्त मोबाइल पठन अनुभव।",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "दिव्य प्रभा वाणी (DivyaPrabhaVani)",
    title: "दिव्य प्रभा वाणी — शुद्ध भक्ति पाठ एवं भारतीय आध्यात्मिक विरासत",
    description:
      "चालीसा, स्तोत्र, आरती, मंदिर इतिहास और संत वाणी का शांत और प्रमाणित डिजिटल मंच।",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600&family=Tiro+Devanagari+Hindi&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col pb-20 md:pb-0">
        <GoogleAnalytics />
        <ThemeProvider>
          <SiteHeader />
          <main className="flex-1">
            <BackNavBar />
            {children}
          </main>
          <SiteFooter />
          <MobileBottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
