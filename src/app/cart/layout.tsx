import type { ReactNode } from "react";
import { StoreHeader } from "@/src/components/header/StoreHeader";

export default function CartRootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StoreHeader />
      {children}
    </>
  );
}
