import { NextRequest, NextResponse } from "next/server";

const CANONICAL_HOST = "www.karviontechnologies.in";
const APEX_HOST = "karviontechnologies.in";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const forwardedProto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();

  // Enforce 1-hop permanent redirect for apex domain or HTTP->HTTPS on production domain
  if (
    hostHeader === APEX_HOST ||
    (hostHeader === CANONICAL_HOST && forwardedProto === "http")
  ) {
    const destination = new URL(url.pathname + url.search, `https://${CANONICAL_HOST}`);
    return NextResponse.redirect(destination, 308);
  }

  const res = NextResponse.next();

  // Prevent indexing of internal FAQ search result variations while preserving crawlability
  if ((url.pathname === "/faq" || url.pathname === "/faq/") && url.searchParams.has("q")) {
    res.headers.set("X-Robots-Tag", "noindex, follow");
  }

  // Prevent indexing of internal blog search, filter, or newsletter confirmation states
  if (
    (url.pathname === "/blog" || url.pathname === "/blog/") &&
    (url.searchParams.has("q") ||
      url.searchParams.has("category") ||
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
