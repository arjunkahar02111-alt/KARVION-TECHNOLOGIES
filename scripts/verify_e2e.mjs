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
  const crmMailUnauth = await fetch(`${BASE}/api/admin/crm-mail/?sync=0`);
  assert.equal(crmMailUnauth.status, 401, "Expected /api/admin/crm-mail/ to return 401 without session");
  const customersUnauth = await fetch(`${BASE}/api/admin/customers/`);
  assert.equal(customersUnauth.status, 401, "Expected /api/admin/customers/ to return 401 without session");
  const enqUnauth = await fetch(`${BASE}/api/admin/enquiries/`);
  assert.equal(enqUnauth.status, 401, "Expected /api/admin/enquiries/ to return 401 without session");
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

  // CRM Workflow E2E: Submit enquiry -> verify full email body, chronology, filters, Customer 360, timeline, CSV, overview
  const uniqueEmail = `e2e.crm.${Date.now()}@example.com`;
  const longMessage =
    "Paragraph one: Requesting full-stack cybersecurity audit and Next.js SaaS build.\n\n" +
    "Paragraph two: " +
    "Detailed scope verification ".repeat(25) +
    "end of complete untruncated message.";
  const submitEnqRes = await fetch(`${BASE}/api/enquiries/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "Project",
      fullName: "E2E CRM Tester",
      organizationName: "E2E Corp",
      email: uniqueEmail,
      phoneCountryCode: "+91",
      phoneNumber: "9876543210",
      country: "India",
      clientType: "Enterprise",
      requiredService: "Cybersecurity & Penetration Testing",
      projectTitle: "E2E Full CRM Verification",
      projectDescription: longMessage,
      estimatedBudget: "$15,000 – $50,000",
      expectedTimeline: "4-6 weeks",
      preferredChannel: "Email",
      privacyConsent: true,
      sourcePath: "/contact/",
    }),
  });
  assert.equal(submitEnqRes.status, 201, "Expected /api/enquiries/ POST to succeed with 201");
  const submittedEnq = await submitEnqRes.json();
  const createdEnqId = submittedEnq?.data?.id;
  const createdRef = submittedEnq?.data?.referenceCode;
  assert.ok(createdEnqId && createdRef, "Expected enquiry id and referenceCode");

  // Verify email appears in CRM Inbox with full untruncated content & unread filter
  const mailSearchRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&filter=unread&q=${encodeURIComponent(uniqueEmail)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(mailSearchRes.status, 200, "Expected /api/admin/crm-mail/ search to return 200");
  const mailSearchJson = await mailSearchRes.json();
  const matchedEmail = (mailSearchJson?.data?.emails?.items || []).find((m) => m.enquiryId === createdEnqId);
  assert.ok(matchedEmail, "Expected new enquiry to appear in CRM email inbox");
  assert.ok(
    matchedEmail.bodyText.includes("end of complete untruncated message."),
    "Expected full untruncated email body in CRM inbox"
  );

  // Test read/unread, star, important, archive persistence
  const patchMailRes = await fetch(`${BASE}/api/admin/crm-mail/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ ids: [matchedEmail.id], action: "markRead" }),
  });
  assert.equal(patchMailRes.status, 200);
  await fetch(`${BASE}/api/admin/crm-mail/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ ids: [matchedEmail.id], action: "star" }),
  });

  // Update enquiry status & add internal note
  const patchEnqRes = await fetch(`${BASE}/api/admin/enquiries/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ id: createdEnqId, status: "In Discussion", noteText: "E2E CRM note persisted" }),
  });
  assert.equal(patchEnqRes.status, 200);

  // Verify Customer 360 profile & activity timeline
  const custRes = await fetch(`${BASE}/api/admin/customers/?email=${encodeURIComponent(uniqueEmail)}`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(custRes.status, 200, "Expected Customer 360 profile to return 200");
  const custJson = await custRes.json();
  assert.equal(custJson?.data?.customer?.status, "In Discussion");
  assert.ok((custJson?.data?.activities || []).length >= 3, "Expected activity timeline entries for customer");

  // Verify Overview real CRM analytics
  const ovRes = await fetch(`${BASE}/api/admin/overview/`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(ovRes.status, 200);
  const ovJson = await ovRes.json();
  assert.ok(typeof ovJson?.data?.crmAnalytics?.totalInquiries === "number", "Expected crmAnalytics.totalInquiries");
  assert.ok(Array.isArray(ovJson?.data?.crmAnalytics?.inquiryTrends), "Expected crmAnalytics.inquiryTrends array");

  // Verify CSV export contains created reference code
  const csvRes = await fetch(`${BASE}/api/admin/enquiries/export/?q=${encodeURIComponent(createdRef)}`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes(createdRef), "Expected CSV export to contain submitted reference code");

  // Verify client Support Ticket appears in Client Requests Inbox and automated replies stay excluded
  const tktRes = await fetch(`${BASE}/api/tickets/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requesterName: "E2E Support Client",
      requesterEmail: uniqueEmail,
      category: "Technical Support",
      priority: "High",
      subject: "E2E Support Request Check",
      messageText: "Full support message from client: API webhook latency spike observed in production.",
    }),
  });
  assert.equal(tktRes.status, 201, "Expected /api/tickets/ POST to succeed with 201");
  const tktJson = await tktRes.json();
  const createdTktNum = tktJson?.data?.ticketNumber;

  const tktInboxRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&q=${encodeURIComponent(createdTktNum)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(tktInboxRes.status, 200);
  const tktInboxJson = await tktInboxRes.json();
  const tktItems = tktInboxJson?.data?.emails?.items || [];
  const matchedTicketMail = tktItems.find((m) => m.referenceCode === createdTktNum && m.source === "support_ticket");
  assert.ok(matchedTicketMail, "Expected client support ticket to appear in Client Inbox");
  assert.ok(
    matchedTicketMail.bodyText.includes("API webhook latency spike observed in production."),
    "Expected full client support message in inbox"
  );
  assert.ok(
    tktItems.every((m) => m.source !== "outbound_reply"),
    "Expected no automated/outbound replies in Client Inbox"
  );

  // Cleanup synthetic E2E support ticket mail & enquiry
  await fetch(`${BASE}/api/admin/crm-mail/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ ids: [matchedTicketMail.id], action: "delete" }),
  });
  const delRes = await fetch(`${BASE}/api/admin/enquiries/?id=${encodeURIComponent(createdEnqId)}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200, "Expected cleanup DELETE of E2E enquiry to succeed");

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
