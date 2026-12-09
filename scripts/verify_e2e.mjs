import assert from "node:assert/strict";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

async function checkRoute(path, expectedStatus = 200, mustContain = "") {
  const res = await fetch(`${BASE}${path}`);
  assert.equal(res.status, expectedStatus, `Expected ${expectedStatus} for ${path}, got ${res.status}`);
  if (mustContain) {
    const html = await res.text();
    assert.ok(html.includes(mustContain), `Expected ${path} body to include "${mustContain}"`);
  }
}

async function main() {
  console.log(`Running Karvion E2E verification against ${BASE}...`);

  await checkRoute("/", 200, "Karvion");
  await checkRoute("/services/", 200, "Technology");
  await checkRoute("/company-profile/", 200, "CORPORATE CAPABILITY BRIEF");
  await checkRoute("/vps-cloud/", 200, "Live Server Header");
  await checkRoute("/free-tools/", 200, "Security Headers");
  await checkRoute("/projects/api-management-platform/", 200, "System Topology");
  await checkRoute("/admin/", 200, "Verifying admin session");
  await checkRoute("/portal/", 200, "Client Portal");
  await checkRoute("/rss.xml", 200, "<rss version=\"2.0\"");
  await checkRoute("/sitemap.xml", 200, "/company-profile/");
  await checkRoute("/robots.txt", 200, "Sitemap:");
  await checkRoute("/api/health/", 200);

  // Verify SSRF guard on security-headers checker rejects private / localhost targets
  const ssrfRes = await fetch(`${BASE}/api/tools/security-headers/?target=127.0.0.1`);
  assert.equal(ssrfRes.status, 400, "Expected SSRF guard to reject 127.0.0.1 with 400");

  // Verify unauthenticated admin and portal APIs return 401
  const adminRes = await fetch(`${BASE}/api/admin/overview/`);
  assert.equal(adminRes.status, 401, "Expected /api/admin/overview/ to return 401 without session");
  const portalRes = await fetch(`${BASE}/api/portal/overview/`);
  assert.equal(portalRes.status, 401, "Expected /api/portal/overview/ to return 401 without session");

  // Verify admin login + MFA status endpoint + logout roundtrip
  const loginRes = await fetch(`${BASE}/api/admin/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL || "admin@karviontechnologies.in",
      password: process.env.ADMIN_SEED_PASSWORD || "ChangeMe!Karvion2026",
    }),
  });
  assert.equal(loginRes.status, 200, "Expected seeded admin login to succeed");
  const setCookie = loginRes.headers.get("set-cookie") || "";
  assert.ok(setCookie.includes("karvion_admin_session="), "Expected session cookie on login");
  const cookieHeader = setCookie.split(";")[0];

  const mfaRes = await fetch(`${BASE}/api/admin/auth/mfa/`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(mfaRes.status, 200, "Expected authenticated MFA status check to return 200");

  const cmsRes = await fetch(`${BASE}/api/admin/cms/`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(cmsRes.status, 200, "Expected authenticated CMS endpoint to return 200");
  const cmsData = await cmsRes.json();
  assert.ok(Array.isArray(cmsData?.data?.auditLogs), "Expected auditLogs array in CMS payload");

  const smtpStatusRes = await fetch(`${BASE}/api/admin/email-test/`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(smtpStatusRes.status, 200, "Expected /api/admin/email-test/ GET to return 200 for authenticated admin");

  await fetch(`${BASE}/api/admin/auth/logout/`, {
    method: "POST",
    headers: { Cookie: cookieHeader },
  });

  // Verify Client Portal login, workspace overview, and role isolation (when enabled) or 403 gate (when disabled)
  const portalLoginRes = await fetch(`${BASE}/api/portal/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.CLIENT_PORTAL_DEMO_EMAIL || "client@karviontechnologies.in",
      password: process.env.CLIENT_PORTAL_DEMO_PASSWORD || "ClientPortal!2026",
    }),
  });
  if (process.env.ENABLE_CLIENT_PORTAL === "true") {
    assert.equal(portalLoginRes.status, 200, "Expected seeded client portal login to succeed");
    const portalCookie = (portalLoginRes.headers.get("set-cookie") || "").split(";")[0];

    const portalOvRes = await fetch(`${BASE}/api/portal/overview/`, {
      headers: { Cookie: portalCookie },
    });
    assert.equal(portalOvRes.status, 200, "Expected portal overview to return 200");
    const portalOvData = await portalOvRes.json();
    assert.ok((portalOvData?.data?.engagements || []).length >= 1, "Expected seeded engagement in portal");

    // Client cookie must NOT grant access to admin endpoints
    const clientToAdmin = await fetch(`${BASE}/api/admin/users/`, {
      headers: { Cookie: portalCookie },
    });
    assert.equal(clientToAdmin.status, 401, "Expected client session to be rejected on admin route");

    await fetch(`${BASE}/api/portal/auth/logout/`, {
      method: "POST",
      headers: { Cookie: portalCookie },
    });
  } else {
    assert.equal(portalLoginRes.status, 403, "Expected disabled client portal login to return 403");
  }

  console.log("All Karvion E2E verification checks passed!");
}

main().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});
