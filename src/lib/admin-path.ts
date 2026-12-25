export const INTERNAL_ADMIN_ROUTE = "/kv-console-94x7/";
export const DEFAULT_ADMIN_PORTAL_PATH = "/kv-console-94x7/";

/**
 * Resolves the custom administrator login URL path.
 * Configurable via ADMIN_PORTAL_PATH env var (e.g. "/my-private-ops-84x/").
 * Predictable paths like "/admin/" and "/portal/" are explicitly rejected.
 */
export function getAdminPortalPath(): string {
  const raw = (process.env.ADMIN_PORTAL_PATH || "").trim().toLowerCase();
  if (!raw) return DEFAULT_ADMIN_PORTAL_PATH;

  const trimmed = raw.replace(/^\/+|\/+$/g, "");
  if (
    !trimmed ||
    trimmed === "admin" ||
    trimmed.startsWith("admin/") ||
    trimmed === "portal" ||
    trimmed.startsWith("portal/") ||
    trimmed === "api" ||
    trimmed.startsWith("api/") ||
    !/^[a-z0-9][a-z0-9_-]{4,64}$/.test(trimmed)
  ) {
    return DEFAULT_ADMIN_PORTAL_PATH;
  }

  return `/${trimmed}/`;
}

export function getAdminPortalUrl(domain?: string): string {
  const base = (domain || process.env.NEXT_PUBLIC_SITE_URL || "https://www.karviontechnologies.in")
    .trim()
    .replace(/\/+$/, "");
  return `${base}${getAdminPortalPath()}`;
}
