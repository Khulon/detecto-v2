import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { PublicExtras } from "@/components/PublicExtras";
import "./globals.css";

import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Detecto – Online Mystery Game",
  description:
    "Detecto is an interactive mystery-solving game where you uncover story puzzle pieces and solve the mystery. Free to play online.",
  keywords: [
    "mystery game",
    "detective game",
    "puzzle game online",
    "solve mystery online",
    "browser detective game",
    "free puzzle game",
  ],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.png", apple: "/logo.png" },
  openGraph: {
    type: "website",
    title: "Detecto – Daily Mystery Puzzle Game",
    description: "Solve mysteries through strategic yes/no questions. New puzzles daily!",
    url: SITE_URL,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Detecto – Daily Mystery Puzzle Game",
    description: "Solve mysteries through yes/no questions. New puzzles daily!",
    images: ["/og-image.png"],
  },
  verification: { google: "tur9yLHgCCzb480N7OY3y-h1xmKlZyIoO5s3E2tHVHs" },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Detecto",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        {children}
        <Suspense fallback={null}>
          <PublicExtras />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
