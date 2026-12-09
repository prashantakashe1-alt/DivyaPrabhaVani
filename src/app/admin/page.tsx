import type { Metadata } from "next";
import { getAllModules } from "@/lib/data/repository";
import { AdminCmsWorkspace } from "@/components/admin/AdminCmsWorkspace";

export const metadata: Metadata = {
  title: "Admin Login — DivyaPrabhaVani",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const modules = await getAllModules();
  return <AdminCmsWorkspace modules={modules} />;
}
