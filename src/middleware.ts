import { NextRequest, NextResponse } from "next/server";
import { getAdminPortalPath, INTERNAL_ADMIN_ROUTE } from "@/lib/admin-path";

const CANONICAL_HOST = "www.karviontechnologies.in";
const APEX_HOST = "karviontechnologies.in";

const LEGACY_REDIRECTS: Record<string, string> = {
  "/software-development": "/services/software-development/",
  "/web-development": "/services/web-development/",
  "/mobile-app-development": "/services/mobile-app-development/",
  "/cybersecurity": "/services/cybersecurity/",
  "/penetration-testing": "/services/penetration-testing/",
  "/ai-development": "/services/ai-development/",
  "/services/artificial-intelligence": "/services/ai-development/",
  "/api-development": "/services/api-development/",
  "/saas-development": "/services/saas-development/",
  "/vps-management": "/services/vps-management/",
  "/vps-selling": "/services/vps-selling-hosting/",
  "/telegram-bots": "/services/telegram-bot-development/",
  "/discord-bots": "/services/discord-bot-development/",
  "/reselling": "/services/digital-commerce-reselling/",
  "/cloud-devops": "/vps-cloud/",
  "/documentation": "/docs/",
  "/news": "/blog/",
  "/founder": "/about/arjun-kahar/",
  "/arjun-kahar": "/about/arjun-kahar/",
  "/privacy": "/privacy-policy/",
};

function isStaticOrApiPath(pathname: string): boolean {
  return (
    pathname.startsWith("/api/") ||
    pathname === "/api" ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/uploads/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/.well-known/") ||
    /\.[a-z0-9]+$/i.test(pathname)
  );
}

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  if (url.pathname === "/ads.txt") {
    return NextResponse.next();
  }
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const forwardedProto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();

  const lowerRaw = url.pathname.toLowerCase();
  const noTrailingRaw = lowerRaw === "/" ? "/" : lowerRaw.replace(/\/+$/, "");

  // Block public user login/portal routes and predictable /admin/ route completely (404)
  if (noTrailingRaw === "/api/portal" || noTrailingRaw.startsWith("/api/portal/")) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "User portal login is disabled." } },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (
    noTrailingRaw === "/portal" ||
    noTrailingRaw.startsWith("/portal/") ||
    noTrailingRaw === "/admin" ||
    noTrailingRaw.startsWith("/admin/")
  ) {
    return NextResponse.rewrite(new URL("/__karvion_blocked_404__", req.url), { status: 404 });
  }

  // Custom Admin Gateway Routing (supports env ADMIN_PORTAL_PATH override)
  const activeAdminPath = getAdminPortalPath();
  const activeAdminNoTrailing = activeAdminPath.slice(0, -1);
  const internalAdminNoTrailing = INTERNAL_ADMIN_ROUTE.slice(0, -1);

  if (
    activeAdminPath !== INTERNAL_ADMIN_ROUTE &&
    (noTrailingRaw === internalAdminNoTrailing || noTrailingRaw.startsWith(`${internalAdminNoTrailing}/`))
  ) {
    return NextResponse.rewrite(new URL("/__karvion_blocked_404__", req.url), { status: 404 });
  }

  if (noTrailingRaw === activeAdminNoTrailing) {
    const needsHostOrProto =
      hostHeader === APEX_HOST || (hostHeader === CANONICAL_HOST && forwardedProto === "http");
    if (needsHostOrProto || url.pathname !== activeAdminPath) {
      const origin =
        hostHeader === APEX_HOST || hostHeader === CANONICAL_HOST
          ? `https://${CANONICAL_HOST}`
          : url.origin;
      return NextResponse.redirect(new URL(activeAdminPath + url.search, origin), 308);
    }
    const adminRes =
      activeAdminPath === INTERNAL_ADMIN_ROUTE
        ? NextResponse.next()
        : NextResponse.rewrite(new URL(INTERNAL_ADMIN_ROUTE + url.search, req.url));
    adminRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    adminRes.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    return adminRes;
  }

  const skipPathNormalization = isStaticOrApiPath(url.pathname);
  const lowerPath = skipPathNormalization ? url.pathname : url.pathname.toLowerCase();
  const noTrailingPath = lowerPath === "/" ? "/" : lowerPath.replace(/\/+$/, "");
  const legacyTarget = LEGACY_REDIRECTS[noTrailingPath];

  let normalizedPath = legacyTarget || lowerPath;
  if (!skipPathNormalization && normalizedPath !== "/" && !normalizedPath.endsWith("/")) {
    normalizedPath = `${normalizedPath}/`;
  }

  const needsHostOrProtoRedirect =
    hostHeader === APEX_HOST || (hostHeader === CANONICAL_HOST && forwardedProto === "http");
  const needsPathRedirect = normalizedPath !== url.pathname;

  // Resolve host, HTTPS, lowercase, legacy alias, and trailing slash in ONE single 308 hop
  if (needsHostOrProtoRedirect || needsPathRedirect) {
    const origin =
      hostHeader === APEX_HOST || hostHeader === CANONICAL_HOST
        ? `https://${CANONICAL_HOST}`
        : url.origin;
    const destination = new URL(normalizedPath + url.search, origin);
    return NextResponse.redirect(destination, 308);
  }

  const res = NextResponse.next();

  // Prevent indexing of internal FAQ search result variations while preserving crawlability
  if (
    (url.pathname === "/faq" || url.pathname === "/faq/") &&
    (url.searchParams.has("q") || url.searchParams.has("s") || url.searchParams.has("search"))
  ) {
    res.headers.set("X-Robots-Tag", "noindex, follow");
  }

  // Prevent indexing of internal blog search or newsletter confirmation states
  // (?category= filter variants canonicalize cleanly to /blog/ without conflicting noindex)
  if (
    (url.pathname === "/blog" || url.pathname === "/blog/") &&
    (url.searchParams.has("q") ||
      url.searchParams.has("subscribed") ||
      url.searchParams.has("unsubscribed"))
  ) {
    res.headers.set("X-Robots-Tag", "noindex, follow");
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|ads\\.txt|favicon\\.ico|favicon.*\\.png|favicon\\.svg|apple-touch-icon\\.png|android-chrome.*\\.png|site\\.webmanifest|images/).*)",
  ],
};
