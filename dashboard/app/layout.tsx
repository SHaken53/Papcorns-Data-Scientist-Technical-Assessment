import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Papcorns Subscription Dashboard",
  description:
    "Papcorns technical assessment dashboard for subscription revenue analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
