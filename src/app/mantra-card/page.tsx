import type { Metadata } from "next";
import { MantraCardStudio } from "@/components/spiritual/MantraCardStudio";
import { buildBreadcrumbJsonLd, SITE_NAME_FULL, absoluteUrl } from "@/lib/seo/site-config";
import { safeJsonLd } from "@/lib/security/sanitize";

export const metadata: Metadata = {
  title: "आज का मंत्र एवं उत्सव WhatsApp कार्ड — अपने नाम से बनाएँ (Mantra Card)",
  description:
    "दिव्य प्रभा वाणी (DivyaPrabhaVani) पर हिंदी और मराठी में अपने या परिवार के नाम से आज का पावन मंत्र, वार-विशेष देव दर्शन एवं उत्सव WhatsApp कार्ड निःशुल्क बनाएँ और सीधे साझा करें।",
  keywords: [
    "आज का मंत्र कार्ड",
    "आजचा मंत्र कार्ड",
    "WhatsApp Mantra Card",
    "DivyaPrabhaVani Mantra Card",
    "Marathi Shubhechha Card",
    "Hindi Suprabhat Mantra Card",
    "Festival Greeting Card with Name",
  ],
  alternates: {
    canonical: "/mantra-card",
  },
  openGraph: {
    title: "आज का मंत्र एवं उत्सव WhatsApp कार्ड | DivyaPrabhaVani",
    description:
      "मराठी व हिंदी में अपने या परिवार के नाम से आज का पावन मंत्र एवं उत्सव WhatsApp कार्ड निःशुल्क बनाएँ — बिना किसी लॉगिन के।",
    url: absoluteUrl("/mantra-card"),
    type: "website",
    locale: "hi_IN",
    siteName: SITE_NAME_FULL,
    images: [
      {
        url: absoluteUrl("/images/deities/shri-ganesh.jpg"),
        width: 1200,
        height: 675,
        alt: "दिव्य प्रभा वाणी — आज का मंत्र WhatsApp कार्ड",
      },
    ],
  },
};

export default function MantraCardPage() {
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "मुख्य पृष्ठ", path: "/" },
    { name: "आज का मंत्र कार्ड", path: "/mantra-card" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <MantraCardStudio />
    </>
  );
}
