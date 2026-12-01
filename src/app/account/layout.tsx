import type { ReactNode } from "react";

import { ProtectedRoute } from "@/src/features/auth/components/ProtectedRoute";
import { AccountLayoutShell } from "@/src/features/account/components/AccountLayoutShell";
import { StoreHeader } from "@/src/components/header/StoreHeader";

interface AccountLayoutProps {
  children: ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  return (
    <ProtectedRoute>
      <>
        <StoreHeader />
        <AccountLayoutShell>{children}</AccountLayoutShell>
      </>
    </ProtectedRoute>
  );
}
