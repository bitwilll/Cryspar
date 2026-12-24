import type { Metadata, Viewport } from "next";
import { Albert_Sans, Spectral } from "next/font/google";
import { Suspense } from "react";
import { PlacesRemembered } from "@/components/PlacesRemembered";
import { isIndexable, shareImage, siteUrl } from "@/lib/site";
import { KEEP_STILL } from "@/lib/still";
import "./globals.css";

/* Spectral carries the voice: light, crystalline, unhurried. */
const spectral = Spectral({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-spectral",
  display: "swap",
});

/* Albert Sans does the work: navigation, forms, the member portal. */
const albert = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert",
  display: "swap",
});

const description =
  "Cryopreservation at −196 °C after legal death, gene-editing research and a legacy plan for the people you love, payable in US dollars or Bitcoin.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Cryspar — Cryopreservation after legal death",
    template: "%s — Cryspar",
  },
  description,
  applicationName: "Cryspar",
  robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  // Each public page sets its own share card with pageMetadata().
  openGraph: { type: "website", siteName: "Cryspar", images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage] },
};

export const viewport: Viewport = {
  themeColor: "#b5ddf5",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The page scrolls smoothly to a place on itself (globals.css). This attribute keeps the router from
    // doing the same between pages, where it would come to rest part of the way down the next one.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spectral.variable} ${albert.variable} antialiased`}
      // The script below may add data-still before React compares the page with its own.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: KEEP_STILL }} />
      </head>
      <body className="min-h-dvh">
        <div className="atmosphere" aria-hidden="true" />
        {children}
        <Suspense>
          <PlacesRemembered />
        </Suspense>
      </body>
    </html>
  );
}
