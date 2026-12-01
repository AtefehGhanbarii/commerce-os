import { StoreHeader } from "@/src/components/header/StoreHeader";

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <StoreHeader />
      {children}
    </>
  );
}
