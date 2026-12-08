import type { ReactNode } from "react";

import { StoreHeader } from "@/src/components/header/StoreHeader";
import { StoreFooter } from "@/src/components/footer/StoreFooter";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <div className="flex-1">{children}</div>

      <StoreFooter />
    </div>
  );
}
