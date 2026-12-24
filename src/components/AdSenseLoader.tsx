"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

/**
 * Policy-safe AdSense loader:
 * - Never injects adsbygoogle.js on admin, portal, legal, form-only utility,
 *   coming-soon product, sensitive security-testing, or unknown 404 routes.
 * - Restricts ad script execution to verified, content-rich editorial and engineering pages.
 */
const AD_ALLOWED_EXACT = new Set([
  "/",
  "/about/",
  "/about/arjun-kahar/",
  "/company-profile/",
  "/mission-vision/",
  "/services/",
  "/solutions/",
  "/industries/",
  "/products/",
  "/projects/",
  "/case-studies/",
  "/technologies/",
  "/how-we-work/",
  "/why-choose-us/",
  "/trust-center/",
  "/pricing/",
  "/blog/",
  "/insights/",
  "/guides/",
  "/knowledge-base/",
  "/docs/",
  "/faq/",
  "/free-tools/",
  "/free-seo-tools/",
  "/resources/",
  "/security-center/",
  "/glossary/",
  "/project-planner/",
  "/project-estimator/",
  "/vps-cloud/",
]);

const AD_ALLOWED_SERVICE_SLUGS = new Set([
  "/services/software-development/",
  "/services/custom-software-development/",
  "/services/saas-development/",
  "/services/web-development/",
  "/services/mobile-app-development/",
  "/services/android-app-development/",
  "/services/ios-app-development/",
  "/services/ai-development/",
  "/services/ai-chatbot-development/",
  "/services/ai-agent-development/",
  "/services/machine-learning/",
  "/services/api-development/",
  "/services/api-integration/",
  "/services/game-development/",
  "/services/game-backend-development/",
  "/services/network-engineering/",
  "/services/cloud-computing/",
  "/services/devops/",
  "/services/linux-server-administration/",
  "/services/vps-management/",
  "/services/vps-selling-hosting/",
  "/services/business-automation/",
  "/services/telegram-bot-development/",
  "/services/discord-bot-development/",
  "/services/digital-commerce-reselling/",
  "/services/database-development/",
  "/services/ui-ux-engineering/",
  "/services/technology-consulting/",
]);

const AD_ALLOWED_PREFIXES = ["/blog/", "/projects/"];

function isEligibleForAdSense(rawPath: string): boolean {
  const normalized = rawPath === "/" ? "/" : rawPath.endsWith("/") ? rawPath : `${rawPath}/`;
  if (AD_ALLOWED_EXACT.has(normalized)) return true;
  if (AD_ALLOWED_SERVICE_SLUGS.has(normalized)) return true;
  return AD_ALLOWED_PREFIXES.some((prefix) => normalized.startsWith(prefix) && normalized.length > prefix.length);
}

export function AdSenseLoader() {
  const pathname = usePathname() || "/";
  if (!isEligibleForAdSense(pathname)) return null;

  return (
    <Script
      id="google-adsense-script"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9744017436012154"
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
