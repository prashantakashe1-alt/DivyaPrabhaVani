import type { Metadata } from "next";
import { AdminLoggedOutCard } from "@/components/admin/AdminLoggedOutCard";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "CMS लॉगआउट | दिव्य प्रभा वाणी",
  description: "DivyaPrabhaVani एडमिन सत्र सफलतापूर्वक समाप्त।",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLoggedOutPage() {
  return <AdminLoggedOutCard />;
}
