import type { Metadata } from "next";
import { SocialPosterStudio } from "@/components/admin/SocialPosterStudio";

export const metadata: Metadata = {
  title: "सोशल मीडिया पोस्टर स्टूडियो — Admin | DivyaPrabhaVani",
  robots: { index: false, follow: false },
};

export default function AdminSocialStudioPage() {
  return <SocialPosterStudio />;
}
