import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hadirly",
  description: "Platform absensi online multi-tenant untuk perusahaan modern",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
