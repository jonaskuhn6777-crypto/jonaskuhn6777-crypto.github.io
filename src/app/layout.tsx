import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Merriweather, Public_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LogoIntroOverlay } from "@/components/LogoIntroOverlay";
import { buildWebSiteJsonLd, getSiteUrl } from "@/lib/seo";
import "./globals.css";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-serif",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#162E51",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "International Department of FILES — Jonas Kûhn Archiv",
    template: "%s · International Department of FILES",
  },
  description:
    "Behördliches Editorial- & Dokumentenarchiv rund um Vorfälle, Protokolle und den gesammelten Schnickschnack von Jonas Kûhn. Artikel veröffentlichen, PDFs hochladen und mit automatisch vergebener Signatur im Volltext finden.",
  applicationName: "International Department of FILES",
  keywords: [
    "International Department of Files",
    "Jonas Kûhn",
    "Jonas Kühn",
    "Dokumentenbibliothek",
    "Aktenverzeichnis",
    "PDF Volltextsuche",
    "Schnickschnack Archiv",
  ],
  authors: [{ name: "International Department of FILES" }],
  creator: "International Department of FILES",
  publisher: "International Department of FILES",
  manifest: "/manifest.webmanifest",
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${siteUrl}/feed.xml`,
      "application/feed+json": `${siteUrl}/feed.json`,
    },
  },
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: `${siteUrl}/`,
    siteName: "International Department of FILES · Jonas Kûhn",
    title: "International Department of FILES — Jonas Kûhn Archiv",
    description:
      "Artikel veröffentlichen, Dokumente hochladen, automatisch eindeutige .pdf-Aktenzeichen vergeben und alle Inhalte im Volltext durchsuchen.",
    images: [
      {
        url: "/brand/idf-logo-full.jpg",
        width: 1024,
        height: 576,
        alt: "International Department of FILES — Jonas Kûhn",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "International Department of FILES — Jonas Kûhn Archiv",
    description:
      "Behördliche Volltext-Bibliothek mit automatischer PDF-Signaturvergabe, Datei-Upload und KI-/SEO-Schnittstellen.",
    images: ["/brand/idf-logo-full.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteJsonLd = buildWebSiteJsonLd(siteUrl);

  return (
    <html
      lang="de"
      className={`${merriweather.variable} ${publicSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="LLMs.txt Verzeichnis"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#E5A000]/25 selection:text-[#162E51]">
        <a
          href="#hauptinhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-[#162E51] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#162E51] focus:shadow-lg"
        >
          Zum Hauptinhalt springen
        </a>
        <LogoIntroOverlay />
        <Header />
        <main id="hauptinhalt" className="flex-1 bg-[var(--color-surface-white)]">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
