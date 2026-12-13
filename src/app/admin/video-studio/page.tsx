import type { Metadata } from "next";
import { ShortVideoStudio } from "@/components/admin/ShortVideoStudio";

export const metadata: Metadata = {
  title: "शॉर्ट वीडियो स्टूडियो | दिव्य प्रभा वाणी एडमिन",
  description: "DivyaPrabhaVani 1080x1920 YouTube Shorts व Reels निर्माण स्टूडियो",
  robots: { index: false, follow: false },
};

export default function AdminVideoStudioPage() {
  return <ShortVideoStudio />;
}
