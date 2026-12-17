"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

const NON_AD_PREFIXES = ["/admin", "/portal"];

export function AdSenseLoader() {
  const pathname = usePathname() || "/";
  const isExcluded = NON_AD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isExcluded) return null;

  return (
    <Script
      id="google-adsense-script"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9744017436012154"
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
