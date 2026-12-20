import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SMIS — School, in sync",
    template: "%s | SMIS",
  },
  description:
    "A thoughtful school management experience for Ghanaian learning communities.",
  applicationName: "SMIS",
};

export const viewport: Viewport = {
  themeColor: "#123b5d",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
