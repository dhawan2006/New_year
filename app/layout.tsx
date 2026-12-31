import type { Metadata, Viewport } from "next";
import content from "@/content/site.json";
import { withBasePath } from "@/lib/paths";
import "@/styles/tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: content.meta.title,
  description: content.meta.description,
  icons: {
    icon: [
      { url: withBasePath("/images/favicon/favicon-32x32.png"), sizes: "32x32", type: "image/png" },
      { url: withBasePath("/images/favicon/favicon-16x16.png"), sizes: "16x16", type: "image/png" },
    ],
    apple: withBasePath("/images/favicon/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e8e8e8",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
