import type { Metadata } from "next";
import { getAllContentsForAdmin, getAllModules } from "@/lib/data/repository";
import { AdminCmsWorkspace } from "@/components/admin/AdminCmsWorkspace";

export const metadata: Metadata = {
  title: "TirthPrabhaVani Admin CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [contents, modules] = await Promise.all([
    getAllContentsForAdmin(),
    getAllModules(),
  ]);

  return <AdminCmsWorkspace initialContents={contents} modules={modules} />;
}
