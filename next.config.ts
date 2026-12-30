import type { NextConfig } from "next";

const gaEnabled = /^G-[A-Z0-9]+$/i.test((process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim());

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  htmlLimitedBots:
    /Googlebot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|AhrefsBot|SemrushBot|Screaming Frog|OAI-SearchBot|GPTBot|ChatGPT-User|PerplexityBot|ClaudeBot|curl/i,
  images: {
    unoptimized: true,
  },
  experimental: {
    inlineCss: true,
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  async redirects() {
    return [
      { source: "/software-development", destination: "/services/software-development/", permanent: true },
      { source: "/web-development", destination: "/services/web-development/", permanent: true },
      { source: "/mobile-app-development", destination: "/services/mobile-app-development/", permanent: true },
      { source: "/cybersecurity", destination: "/services/cybersecurity/", permanent: true },
      { source: "/penetration-testing", destination: "/services/penetration-testing/", permanent: true },
      { source: "/ai-development", destination: "/services/ai-development/", permanent: true },
      { source: "/services/artificial-intelligence", destination: "/services/ai-development/", permanent: true },
      { source: "/api-development", destination: "/services/api-development/", permanent: true },
      { source: "/saas-development", destination: "/services/saas-development/", permanent: true },
      { source: "/vps-management", destination: "/services/vps-management/", permanent: true },
      { source: "/vps-selling", destination: "/services/vps-selling-hosting/", permanent: true },
      { source: "/telegram-bots", destination: "/services/telegram-bot-development/", permanent: true },
      { source: "/discord-bots", destination: "/services/discord-bot-development/", permanent: true },
      { source: "/reselling", destination: "/services/digital-commerce-reselling/", permanent: true },
      { source: "/cloud-devops", destination: "/vps-cloud/", permanent: true },
      { source: "/documentation", destination: "/docs/", permanent: true },
      { source: "/news", destination: "/blog/", permanent: true },
      { source: "/founder", destination: "/about/arjun-kahar/", permanent: true },
      { source: "/arjun-kahar", destination: "/about/arjun-kahar/", permanent: true },
      { source: "/privacy", destination: "/privacy-policy/", permanent: true },
    ];
  },
  async headers() {
    const adsenseScriptDomains =
      "https://pagead2.googlesyndication.com https://*.googlesyndication.com https://www.googletagservices.com https://adservice.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://www.google.com";
    const adsenseConnectDomains =
      "https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google https://csi.gstatic.com https://fundingchoicesmessages.google.com";
    const adsenseImgDomains =
      "https://*.googlesyndication.com https://*.doubleclick.net https://*.googleusercontent.com https://*.gstatic.com https://*.google.com https://*.adtrafficquality.google";
    const adsenseFrameDomains =
      "https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google https://www.google.com https://fundingchoicesmessages.google.com";

    const scriptSrc = gaEnabled
      ? `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com ${adsenseScriptDomains}`
      : `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${adsenseScriptDomains}`;
    const connectSrc = gaEnabled
      ? `connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com ${adsenseConnectDomains}`
      : `connect-src 'self' ${adsenseConnectDomains}`;

    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; ${scriptSrc}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://images.unsplash.com ${adsenseImgDomains}; media-src 'self' https://d8j0ntlcm91z4.cloudfront.net; frame-src 'self' ${adsenseFrameDomains}; ${connectSrc}; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests;`,
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/favicon.ico",
        headers: [
          {
            key: "Content-Type",
            value: "image/x-icon",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/favicon.svg",
        headers: [
          {
            key: "Content-Type",
            value: "image/svg+xml",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/favicon-48x48.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/favicon-96x96.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/apple-touch-icon.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/android-chrome-192x192.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/android-chrome-512x512.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/ads.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, must-revalidate",
          },
        ],
      },
      {
        source: "/site.webmanifest",
        headers: [
          {
            key: "Content-Type",
            value: "application/manifest+json; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/portal/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/portal/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
