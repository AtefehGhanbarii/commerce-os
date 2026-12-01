import "./globals.css";
import "@fontsource-variable/vazirmatn";
import { AppProviders } from "@/src/components/providers/AppProviders";

export const metadata = {
  title: "Commerce OS | مدیریت فروشگاه",
  description: "سیستم مدیریت و فروشگاه اینترنتی",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
