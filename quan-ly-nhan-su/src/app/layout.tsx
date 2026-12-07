import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/roboto";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { LanguageProvider } from "@/i18n/LanguageProvider";

export const metadata: Metadata = {
  title: "Hệ thống Quản lý hàn ray · Thành Phát",
  description: "Hệ thống Quản lý hàn ray — Rail Welding Management System",
  applicationName: "Thành Phát",
  // Lưu vào màn hình chính (iPhone/iPad): tên ngắn dưới biểu tượng.
  appleWebApp: { capable: true, title: "Thành Phát", statusBarStyle: "default" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
