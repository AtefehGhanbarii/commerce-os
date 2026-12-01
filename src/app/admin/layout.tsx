import type { ReactNode } from "react";

import { AdminLayout } from "@/src/components/admin/AdminLayout";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
