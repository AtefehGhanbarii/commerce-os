import type { ReactNode } from "react";
import { StoreHeader } from "@/src/components/header/StoreHeader";

export default function ProductsRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <StoreHeader />
      {children}
    </>
  );
}
