"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

const ADSENSE_ELIGIBLE_PREFIXES = [
  "/blog",
  "/guides",
  "/insights",
  "/free-tools",
  "/free-seo-tools",
  "/resources",
  "/glossary",
  "/docs",
  "/knowledge-base",
];

export function AdSenseLoader() {
  const pathname = usePathname() || "/";
  const isEligible = ADSENSE_ELIGIBLE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isEligible) return null;

  return (
    <Script
      id="google-adsense-script"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9744017436012154"
      strategy="lazyOnload"
      crossOrigin="anonymous"
    />
  );
}
