import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Analytics from "@/app/components/Analytics";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

// Public pages override this with the editable settings in
// app/(site)/layout.tsx; admin pages keep it to avoid a content query.
export const metadata: Metadata = {
  // Resolves relative canonical, Open Graph and image URLs.
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Siang Origin Technologies",
    template: "%s — Siang Origin",
  },
};

export const viewport: Viewport = {
  themeColor: "#fafaf9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={geist.variable}>
      <body className="font-sans">
        <noscript>
          <style>{`[data-reveal]{opacity:1;transform:none}`}</style>
        </noscript>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
