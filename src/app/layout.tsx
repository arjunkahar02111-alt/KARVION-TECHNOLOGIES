import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { getSiteConfig } from "@/lib/db";
import { organizationJsonLd, SITE_URL, websiteJsonLd } from "@/lib/seo";

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-inter",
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
      default: `${cfg.companyName} | Software Development, Cybersecurity & AI Engineering`,
      template: `%s`,
    },
    description:
      "Karvion Technologies delivers custom software development, authorized cybersecurity & penetration testing, AI engineering, API development, mobile apps, and cloud infrastructure worldwide.",
    keywords: [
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
    authors: [{ name: cfg.companyName, url: SITE_URL }],
    creator: cfg.companyName,
    publisher: cfg.companyName,
    category: "Technology",
    icons: {
      icon: [
        { url: "/images/karvion-logo.png", type: "image/png" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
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
      className={`bg-[#0a0a0a] text-white ${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd(), websiteJsonLd()]),
          }}
        />
      </head>
      <body className="bg-[#0a0a0a] text-white antialiased overflow-x-hidden">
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
