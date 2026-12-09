import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "मेरा पाठ-संग्रह (सहेजे गए पाठ)",
  description: "आपके द्वारा ब्राउज़र में सहेजे गए पसंदीदा भक्ति पाठ, आरती और मंदिर।",
  alternates: {
    canonical: "/saved",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SavedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
