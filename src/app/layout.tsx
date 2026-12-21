import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Exskcom Store — Digital Products",
    template: "%s | Exskcom Store"
  },
  description: "Discover practical digital products, guides, templates and resources from Exskcom.",
  applicationName: "Exskcom Store",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Exskcom Store",
    description: "Digital products. Practical value. Instant access.",
    type: "website"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#16070d"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}