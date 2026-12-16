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

  // Verify client Support Ticket is strictly segregated from Live Mail & appears in Dedicated Support Tickets with full thread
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
  const createdTktId = tktJson?.data?.id;
  const createdTktNum = tktJson?.data?.ticketNumber;
  const createdTktToken = tktJson?.data?.accessToken;
  assert.ok(createdTktId && createdTktNum && createdTktToken, "Expected ticket id, ticketNumber, and accessToken");

  // 1) Support ticket must NOT pollute Live Mail / CRM Email Inbox
  const tktInboxRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&q=${encodeURIComponent(createdTktNum)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(tktInboxRes.status, 200);
  const tktInboxJson = await tktInboxRes.json();
  const tktItems = tktInboxJson?.data?.emails?.items || [];
  assert.ok(
    tktItems.every((m) => m.source !== "support_ticket" && m.referenceCode !== createdTktNum),
    "Expected support tickets to stay segregated from Live Mail inbox"
  );
  assert.ok(
    tktInboxJson?.data?.emails?.counts?.bySource,
    "Expected counts.bySource segregation counters in CRM Mail response"
  );

  // Verify source=website_form contains the enquiry, while source=imap_inbox does not
  const webSourceRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&source=website_form&q=${encodeURIComponent(uniqueEmail)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(webSourceRes.status, 200);
  const webSourceJson = await webSourceRes.json();
  assert.ok(
    (webSourceJson?.data?.emails?.items || []).some((m) => m.enquiryId === createdEnqId),
    "Expected website enquiry under source=website_form"
  );

  const imapSourceRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&source=imap_inbox&q=${encodeURIComponent(uniqueEmail)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(imapSourceRes.status, 200);
  const imapSourceJson = await imapSourceRes.json();
  assert.ok(
    (imapSourceJson?.data?.emails?.items || []).every((m) => m.source === "imap_inbox"),
    "Expected source=imap_inbox to strictly filter Live Mail"
  );

  // Verify sync=1 handles offline/unreachable IMAP gracefully without failing inbox load
  const syncGracefulRes = await fetch(`${BASE}/api/admin/crm-mail/?sync=1&source=all`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(syncGracefulRes.status, 200, "Expected /api/admin/crm-mail/?sync=1 to return 200 even if IMAP unreachable");
  const syncGracefulJson = await syncGracefulRes.json();
  assert.equal(syncGracefulJson.ok, true);
  assert.ok(Array.isArray(syncGracefulJson?.data?.emails?.items), "Expected emails.items array on sync=1");

  // Verify outbound compose appears under source=outbound_reply and NOT in inbound source=all
  const composeRes = await fetch(`${BASE}/api/admin/crm-mail/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      action: "compose",
      toEmail: uniqueEmail,
      recipientName: "E2E CRM Tester",
      subject: `E2E Outbound Segregation ${createdRef}`,
      message: "Outbound reply segregation verification message.",
      enquiryId: createdEnqId,
    }),
  });
  assert.equal(composeRes.status, 200);
  const outboundRes = await fetch(
    `${BASE}/api/admin/crm-mail/?sync=0&source=outbound_reply&q=${encodeURIComponent(createdRef)}`,
    { headers: { Cookie: cookieHeader } }
  );
  assert.equal(outboundRes.status, 200);
  const outboundJson = await outboundRes.json();
  assert.ok(
    (outboundJson?.data?.emails?.items || []).some((m) => m.source === "outbound_reply"),
    "Expected composed email under source=outbound_reply"
  );

  // 2) Support ticket MUST appear in /api/admin/tickets/ with full message thread
  const adminTicketsRes = await fetch(`${BASE}/api/admin/tickets/?refresh=1`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(adminTicketsRes.status, 200);
  const adminTicketsJson = await adminTicketsRes.json();
  const matchedAdminTicket = (adminTicketsJson?.data || []).find((t) => t.ticket_number === createdTktNum);
  assert.ok(matchedAdminTicket, "Expected created ticket in /api/admin/tickets/");
  assert.ok(
    (matchedAdminTicket.messages || []).some((m) =>
      m.message_text.includes("API webhook latency spike observed in production.")
    ),
    "Expected full client message thread on /api/admin/tickets/"
  );

  // 3) Admin reply + status update + client live lookup + client follow-up reply
  const adminReplyRes = await fetch(`${BASE}/api/admin/tickets/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      ticketId: createdTktId,
      messageText: "Investigating webhook latency right now.",
      status: "Waiting on Client",
    }),
  });
  assert.equal(adminReplyRes.status, 200);

  const clientLookupRes = await fetch(
    `${BASE}/api/tickets?ticketNumber=${encodeURIComponent(createdTktNum)}&email=${encodeURIComponent(uniqueEmail)}&token=${encodeURIComponent(createdTktToken)}`
  );
  assert.equal(clientLookupRes.status, 200);
  const clientLookupJson = await clientLookupRes.json();
  assert.equal(clientLookupJson?.data?.ticket?.status, "Waiting on Client");
  assert.ok(
    (clientLookupJson?.data?.messages || []).some((m) => m.message_text.includes("Investigating webhook latency")),
    "Expected live admin reply visible to client ticket lookup"
  );

  const clientFollowupRes = await fetch(`${BASE}/api/tickets/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ticketNumber: createdTktNum,
      email: uniqueEmail,
      token: createdTktToken,
      messageText: "Client follow-up: logs attached from US-East node.",
    }),
  });
  assert.equal(clientFollowupRes.status, 200);
  const clientFollowupJson = await clientFollowupRes.json();
  assert.equal(clientFollowupJson?.data?.ticket?.status, "In Progress");
  assert.ok(
    (clientFollowupJson?.data?.messages || []).some((m) => m.message_text.includes("logs attached from US-East node")),
    "Expected client follow-up reply persisted on ticket"
  );

  // Cleanup synthetic E2E support ticket & enquiry
  const delTktRes = await fetch(`${BASE}/api/admin/tickets/?id=${encodeURIComponent(createdTktId)}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delTktRes.status, 200, "Expected cleanup DELETE of E2E ticket to succeed");
  const delRes = await fetch(`${BASE}/api/admin/enquiries/?id=${encodeURIComponent(createdEnqId)}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200, "Expected cleanup DELETE of E2E enquiry to succeed");

  // Real-Time Announcement System E2E: auth guard, XSS/URL validation, scheduling, expiration, SSE & cleanup
  const annUnauthRes = await fetch(`${BASE}/api/admin/announcements/`);
  assert.equal(annUnauthRes.status, 401, "Expected /api/admin/announcements/ to return 401 without session");

  const xssAnnRes = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "XSS Test",
      message: "Should reject javascript URL",
      category: "Special Offer",
      ctaText: "Click",
      ctaUrl: "javascript:alert(1)",
    }),
  });
  assert.equal(xssAnnRes.status, 400, "Expected javascript: CTA URL to be rejected with 400");

  const annAnalyticsUnauth = await fetch(`${BASE}/api/admin/announcements/analytics/`);
  assert.equal(annAnalyticsUnauth.status, 401, "Expected /api/admin/announcements/analytics/ to return 401 without session");

  const promoCriticalReject = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "Invalid Critical Promo",
      message: "Should reject Critical priority on promotional category.",
      category: "Special Offer",
      priorityLevel: "Critical",
      isActive: true,
    }),
  });
  assert.equal(promoCriticalReject.status, 400, "Expected Critical priority on Special Offer to be rejected with 400");

  const countdownNoExpReject = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "Invalid Countdown",
      message: "Should reject countdown without expiresAt.",
      category: "Special Offer",
      countdownEnabled: true,
      isActive: true,
    }),
  });
  assert.equal(countdownNoExpReject.status, 400, "Expected countdownEnabled without expiresAt to be rejected with 400");

  const nowTs = Date.now();
  const createLiveAnnRes = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "E2E Live Launch Promo",
      message: "20% off security audits and cloud deployments this week.",
      category: "Special Offer",
      icon: "sparkles",
      ctaText: "Explore Now",
      ctaUrl: "/contact/",
      priority: 90,
      priorityLevel: "High",
      countdownEnabled: true,
      countdownLabel: "Offer ends in",
      expiresAt: new Date(nowTs + 7200_000).toISOString(),
      displayDurationSec: 6,
      scrollingEnabled: true,
      scrollSpeed: "normal",
      isActive: true,
      dismissible: true,
    }),
  });
  assert.equal(createLiveAnnRes.status, 201, "Expected active announcement creation to return 201");
  const liveAnnId = (await createLiveAnnRes.json())?.data?.id;
  assert.ok(liveAnnId, "Expected created announcement id");

  // Track deduplicated analytics: 2 same-session Desktop impressions -> 1 recorded, 1 Mobile impression -> 1 recorded, 1 CTA click, 1 conversion
  const imp1 = await fetch(`${BASE}/api/announcements/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ announcementId: liveAnnId, eventType: "IMPRESSION", sessionKey: "e2e-sess-desk-1", deviceCategory: "Desktop" }),
  });
  assert.equal((await imp1.json())?.data?.recorded, true);
  const imp1Dup = await fetch(`${BASE}/api/announcements/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ announcementId: liveAnnId, eventType: "IMPRESSION", sessionKey: "e2e-sess-desk-1", deviceCategory: "Desktop" }),
  });
  assert.equal((await imp1Dup.json())?.data?.recorded, false, "Expected duplicate same-session impression to be deduplicated");
  await fetch(`${BASE}/api/announcements/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ announcementId: liveAnnId, eventType: "IMPRESSION", sessionKey: "e2e-sess-mob-1", deviceCategory: "Mobile" }),
  });
  await fetch(`${BASE}/api/announcements/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ announcementId: liveAnnId, eventType: "CTA_CLICK", sessionKey: "e2e-sess-mob-1", deviceCategory: "Mobile" }),
  });
  await fetch(`${BASE}/api/announcements/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ announcementId: liveAnnId, eventType: "CONVERSION", sessionKey: "e2e-sess-mob-1", deviceCategory: "Mobile", conversionRef: "KT-E2E-CONV-1" }),
  });

  const analyticsRes = await fetch(`${BASE}/api/admin/announcements/analytics/?days=30`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(analyticsRes.status, 200, "Expected authenticated analytics endpoint to return 200");
  const analyticsJson = await analyticsRes.json();
  const campMetric = (analyticsJson?.data?.byCampaign || []).find((c) => c.announcementId === liveAnnId);
  assert.ok(campMetric, "Expected campaign metrics row for E2E announcement");
  assert.equal(campMetric.totalImpressions, 2, "Expected 2 deduplicated impressions (1 Desktop, 1 Mobile)");
  assert.equal(campMetric.ctaClicks, 1, "Expected 1 CTA click");
  assert.equal(campMetric.conversions, 1, "Expected 1 conversion");
  assert.equal(campMetric.desktopImpressions, 1);
  assert.equal(campMetric.mobileImpressions, 1);

  const createSchedAnnRes = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "E2E Future Scheduled",
      message: "Should remain hidden until startAt.",
      category: "New Service",
      startAt: new Date(nowTs + 3600_000).toISOString(),
      isActive: true,
    }),
  });
  assert.equal(createSchedAnnRes.status, 201);
  const schedAnnId = (await createSchedAnnRes.json())?.data?.id;

  const createExpAnnRes = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      title: "E2E Expired Notice",
      message: "Should not appear publicly after expiration.",
      category: "Maintenance",
      expiresAt: new Date(nowTs - 60_000).toISOString(),
      isActive: true,
    }),
  });
  assert.equal(createExpAnnRes.status, 201);
  const expAnnId = (await createExpAnnRes.json())?.data?.id;

  const pubAnnRes = await fetch(`${BASE}/api/announcements/`, { cache: "no-store" });
  assert.equal(pubAnnRes.status, 200);
  const pubAnnJson = await pubAnnRes.json();
  const pubIds = new Set((pubAnnJson?.data || []).map((a) => a.id));
  assert.ok(pubIds.has(liveAnnId), "Expected active announcement in public /api/announcements/");
  assert.ok(!pubIds.has(schedAnnId), "Expected future scheduled announcement to stay hidden publicly");
  assert.ok(!pubIds.has(expAnnId), "Expected expired announcement to stay hidden publicly");

  // Verify SSE stream emits initial announcements event
  const sseCtrl = new AbortController();
  const sseRes = await fetch(`${BASE}/api/announcements/stream/`, { signal: sseCtrl.signal });
  assert.equal(sseRes.status, 200, "Expected SSE /api/announcements/stream/ to return 200");
  const reader = sseRes.body.getReader();
  const firstChunk = await reader.read();
  const sseText = new TextDecoder().decode(firstChunk.value || new Uint8Array());
  assert.ok(sseText.includes("event: announcements") && sseText.includes(liveAnnId), "Expected SSE stream to emit active announcement");
  sseCtrl.abort();

  // Disable active announcement and verify it hides immediately
  const toggleAnnRes = await fetch(`${BASE}/api/admin/announcements/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ id: liveAnnId, action: "toggleActive", isActive: false }),
  });
  assert.equal(toggleAnnRes.status, 200);
  const pubAfterToggle = await (await fetch(`${BASE}/api/announcements/`, { cache: "no-store" })).json();
  assert.ok(!(pubAfterToggle?.data || []).some((a) => a.id === liveAnnId), "Expected disabled announcement to vanish immediately");

  // Cleanup synthetic E2E announcements
  for (const id of [liveAnnId, schedAnnId, expAnnId]) {
    const delAnnRes = await fetch(`${BASE}/api/admin/announcements/?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Cookie: cookieHeader },
    });
    assert.equal(delAnnRes.status, 200, `Expected cleanup DELETE of announcement ${id} to succeed`);
  }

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
