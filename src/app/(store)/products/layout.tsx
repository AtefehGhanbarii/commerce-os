import type { ReactNode } from "react";

export default function ProductsRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
