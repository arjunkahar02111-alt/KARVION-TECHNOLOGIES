import type { NextConfig } from "next";

const gaEnabled = /^G-[A-Z0-9]+$/i.test((process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim());

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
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
      { source: "/api-development", destination: "/services/api-development/", permanent: true },
      { source: "/saas-development", destination: "/services/saas-development/", permanent: true },
      { source: "/vps-management", destination: "/services/vps-management/", permanent: true },
      { source: "/vps-selling", destination: "/services/vps-selling-hosting/", permanent: true },
      { source: "/telegram-bots", destination: "/services/telegram-bot-development/", permanent: true },
      { source: "/discord-bots", destination: "/services/discord-bot-development/", permanent: true },
      { source: "/reselling", destination: "/services/digital-commerce-reselling/", permanent: true },
      { source: "/cloud-devops", destination: "/vps-cloud/", permanent: true },
      { source: "/privacy", destination: "/privacy-policy/", permanent: true },
    ];
  },
  async headers() {
    const scriptSrc = gaEnabled
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";
    const connectSrc = gaEnabled
      ? "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com"
      : "connect-src 'self'";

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
            value: `default-src 'self'; ${scriptSrc}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://images.unsplash.com; media-src 'self' https://d8j0ntlcm91z4.cloudfront.net; ${connectSrc}; frame-ancestors 'none'; base-uri 'self'; form-action 'self';`,
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/favicon.svg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/apple-touch-icon.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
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
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
