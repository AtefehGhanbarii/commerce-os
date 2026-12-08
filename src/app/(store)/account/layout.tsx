import type { ReactNode } from "react";

import { ProtectedRoute } from "@/src/features/auth/components/ProtectedRoute";
import { AccountLayoutShell } from "@/src/features/account/components/AccountLayoutShell";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <AccountLayoutShell>{children}</AccountLayoutShell>
    </ProtectedRoute>
  );
}
