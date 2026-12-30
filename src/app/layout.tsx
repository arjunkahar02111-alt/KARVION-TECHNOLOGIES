import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { AdSenseLoader } from "@/components/AdSenseLoader";
import { SiteShell } from "@/components/SiteShell";
import { getSiteConfig } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: "../fonts/plus-jakarta-sans-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-jakarta",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../fonts/space-grotesk-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    {
      path: "../fonts/instrument-serif-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/instrument-serif-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin.woff2",
  weight: "400 600",
  style: "normal",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "KARVION TECHNOLOGIES | Software, AI, APIs & Cybersecurity",
      template: `%s`,
    },
    description:
      "KARVION TECHNOLOGIES delivers custom software development, AI solutions, REST APIs, bots, cybersecurity, and managed VPS cloud infrastructure worldwide.",
    keywords: [
      "KARVION TECHNOLOGIES",
      "Karvion Technologies",
      "custom software development",
      "cybersecurity services",
      "authorized penetration testing",
      "AI agent and RAG engineering",
      "REST API development",
      "SaaS development",
      "Linux VPS management and DevOps",
      "mobile app development",
    ],
    authors: [{ name: "KARVION TECHNOLOGIES", url: SITE_URL }],
    creator: "KARVION TECHNOLOGIES",
    publisher: "KARVION TECHNOLOGIES",
    category: "Technology",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      shortcut: [{ url: "/favicon.ico" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/site.webmanifest",
    alternates: {
      types: {
        "application/rss+xml": `${SITE_URL}/rss.xml`,
      },
    },
    verification: {
      ...(cfg.googleVerification ? { google: cfg.googleVerification } : {}),
      ...(cfg.yandexVerification ? { yandex: cfg.yandexVerification } : {}),
      ...(cfg.bingVerification ? { other: { "msvalidate.01": cfg.bingVerification } } : {}),
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const config = getSiteConfig();
  const rawGaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim();
  const gaMeasurementId = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : "";

  return (
    <html
      lang="en"
      className={`bg-[#06080d] text-white ${inter.variable} ${plusJakartaSans.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="google-adsense-account" content="ca-pub-9744017436012154" />
      </head>
      <body className="bg-[#06080d] text-white antialiased overflow-x-hidden">
        <AdSenseLoader />
        {gaMeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
        <SiteShell config={config}>{children}</SiteShell>
      </body>
    </html>
  );
}
