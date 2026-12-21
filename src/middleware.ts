import { NextRequest, NextResponse } from "next/server";

const CANONICAL_HOST = "www.karviontechnologies.in";
const APEX_HOST = "karviontechnologies.in";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const forwardedProto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();

  const hasUppercasePath =
    /[A-Z]/.test(url.pathname) &&
    !url.pathname.startsWith("/api/") &&
    !url.pathname.startsWith("/_next/") &&
    !url.pathname.startsWith("/uploads/");

  // Enforce 1-hop permanent redirect for apex domain, HTTP->HTTPS, or uppercase path variations
  if (
    hostHeader === APEX_HOST ||
    (hostHeader === CANONICAL_HOST && forwardedProto === "http") ||
    hasUppercasePath
  ) {
    const targetPath = hasUppercasePath ? url.pathname.toLowerCase() : url.pathname;
    const origin =
      hostHeader === APEX_HOST || hostHeader === CANONICAL_HOST
        ? `https://${CANONICAL_HOST}`
        : url.origin;
    const destination = new URL(targetPath + url.search, origin);
    return NextResponse.redirect(destination, 308);
  }

  // Consolidate legacy /contact/?kind=...&service=... URLs via 1-hop permanent redirect to fragment prefill
  if (
    (url.pathname === "/contact" || url.pathname === "/contact/") &&
    (url.searchParams.has("kind") || url.searchParams.has("service"))
  ) {
    const hashParams = new URLSearchParams();
    const kind = url.searchParams.get("kind");
    const service = url.searchParams.get("service");
    if (kind) hashParams.set("kind", kind);
    if (service) hashParams.set("service", service);

    const remainingSearch = new URLSearchParams(url.searchParams);
    remainingSearch.delete("kind");
    remainingSearch.delete("service");
    const qs = remainingSearch.toString();

    const origin =
      hostHeader === APEX_HOST || hostHeader === CANONICAL_HOST
        ? `https://${CANONICAL_HOST}`
        : url.origin;
    const destination = new URL(`/contact/${qs ? `?${qs}` : ""}#${hashParams.toString()}`, origin);
    return NextResponse.redirect(destination, 308);
  }

  const res = NextResponse.next();

  // Prevent indexing of internal FAQ search result variations while preserving crawlability
  if ((url.pathname === "/faq" || url.pathname === "/faq/") && (url.searchParams.has("q") || url.searchParams.has("s") || url.searchParams.has("search"))) {
    res.headers.set("X-Robots-Tag", "noindex, follow");
  }

  // Prevent indexing of internal blog search or newsletter confirmation states
  // (?category= filter variants canonicalize to /blog/ without conflicting noindex)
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
    "/((?!_next/static|_next/image|favicon\\.ico|favicon.*\\.png|favicon\\.svg|apple-touch-icon\\.png|android-chrome.*\\.png|site\\.webmanifest|images/).*)",
  ],
};
