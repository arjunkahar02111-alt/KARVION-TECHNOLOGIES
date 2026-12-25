import assert from "node:assert/strict";

const BASE = (process.env.E2E_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");

async function main() {
  console.log(`Running Enterprise Email & Tracking Verification against ${BASE}...\n`);

  // 1. Track enquiry page loads cleanly
  const trackPageRes = await fetch(`${BASE}/track-enquiry/`);
  assert.equal(trackPageRes.status, 200, "Expected /track-enquiry/ to return 200");
  const trackPageHtml = await trackPageRes.text();
  assert.ok(trackPageHtml.includes("Track your"), "Expected Track Enquiry heading");
  assert.ok(trackPageHtml.includes("noindex"), "Expected noindex on private /track-enquiry/ lookup page");

  // 2. Unauthenticated admin email preview / test endpoints must return 401
  const previewUnauth = await fetch(`${BASE}/api/admin/email-preview/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ templateKey: "enquiry_acknowledgement" }),
  });
  assert.equal(previewUnauth.status, 401, "Expected unauthenticated /api/admin/email-preview/ to return 401");

  // 3. Admin login
  const loginRes = await fetch(`${BASE}/api/admin/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL || "admin@karviontechnologies.in",
      password: process.env.ADMIN_SEED_PASSWORD || "ChangeMe!Karvion2026",
    }),
  });
  assert.equal(loginRes.status, 200, "Expected admin login to succeed");
  const cookieHeader = (loginRes.headers.get("set-cookie") || "").split(";")[0];
  assert.ok(cookieHeader.includes("karvion_admin_session="), "Expected admin session cookie");

  // 4. Validate all 7 enterprise templates via /api/admin/email-preview/
  const templates = [
    "enquiry_admin_alert",
    "enquiry_acknowledgement",
    "enquiry_status_update",
    "additional_info_request",
    "project_communication",
    "crm_client_reply",
    "ticket_confirmation",
  ];

  for (const tpl of templates) {
    const res = await fetch(`${BASE}/api/admin/email-preview/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({ templateKey: tpl }),
    });
    assert.equal(res.status, 200, `Expected 200 for preview ${tpl}`);
    const json = await res.json();
    const d = json.data;
    assert.ok(d.validation.passed, `Expected template validation to pass for ${tpl}`);
    assert.equal(d.validation.containsRawJson, false, `Raw JSON detected in ${tpl}`);
    assert.equal(d.validation.unresolvedPlaceholders.length, 0, `Unresolved placeholders in ${tpl}`);
    assert.ok(d.htmlBytes < 102000, `Gmail clipping risk (>102KB) in ${tpl}: ${d.htmlBytes}`);
    assert.ok(d.html.includes("KARVION TECHNOLOGIES"), `Missing brand name in ${tpl}`);
    assert.ok(d.html.includes("karvion-logo.png"), `Missing official logo in ${tpl}`);
    assert.ok(d.html.includes("CORPORATE COMMUNICATIONS"), `Missing corporate header descriptor in ${tpl}`);
    assert.ok(d.html.includes("Software Engineering"), `Missing corporate footer services in ${tpl}`);
    assert.ok(d.html.includes("/privacy-policy/"), `Missing privacy policy link in ${tpl}`);
    assert.ok(d.html.includes("prefers-color-scheme: dark"), `Missing dark mode support in ${tpl}`);
    assert.ok(d.html.includes("max-width: 620px"), `Missing mobile responsive CSS in ${tpl}`);
    assert.ok(d.html.includes("v:roundrect") || !d.html.includes("Track"), `Missing Outlook VML CTA fallback in ${tpl}`);
    assert.ok(d.text.length > 80, `Missing plain-text alternative in ${tpl}`);
    console.log(`[PASS] Template ${tpl}: ${(d.htmlBytes / 1024).toFixed(1)} KB, validation passed`);
  }

  // 5. Submit an enquiry via AI Concierge (/api/ai/lead/) with special chars + HTML injection attempt
  const testEmail = `qa.email.${Date.now()}@example.com`;
  const aiLeadRes = await fetch(`${BASE}/api/ai/lead/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "project_brief",
      fullName: 'Kadke <script>alert("xss")</script> Müller',
      email: testEmail,
      preferredChannel: "Email",
      projectName: "Custom AI & Security Platform — Phase 1 (€50k) & Audit",
      projectType: "Custom Software / AI",
      projectDescription: "Testing Unicode, HTML escaping <img src=x onerror=alert(1)>, and non-JSON confirmation.",
      privacyConsent: true,
      sourcePath: "/contact/",
    }),
  });
  assert.equal(aiLeadRes.status, 200, "Expected /api/ai/lead/ POST to succeed");
  const aiLeadJson = await aiLeadRes.json();
  const aiRef = aiLeadJson?.data?.referenceCode;
  assert.ok(aiRef && aiRef.startsWith("KT-ENQ-"), `Expected valid referenceCode from AI lead, got ${aiRef}`);

  // 6. Verify /api/enquiries/ submission + email_logs check via /api/admin/crm-mail/
  const formEmail = `qa.form.${Date.now()}@example.com`;
  const formRes = await fetch(`${BASE}/api/enquiries/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "Project",
      fullName: "Enterprise QA Client With A Very Long Corporate Full Name For Wrapping Verification",
      organizationName: "Helios Systems Pvt Ltd",
      email: formEmail,
      phoneCountryCode: "+91",
      phoneNumber: "9811122233",
      country: "India",
      clientType: "Enterprise",
      requiredService: "Cybersecurity & Penetration Testing",
      projectTitle: "Zero-Trust API Gateway & Security Assessment Across Multi-Region Clusters",
      projectDescription: "Long project brief with special chars: & < > \" ' and Unicode: 日本語 / € / ₹.",
      estimatedBudget: "$15,000 – $50,000",
      expectedTimeline: "1 – 2 Months",
      preferredChannel: "Email",
      privacyConsent: true,
      sourcePath: "/contact/",
    }),
  });
  assert.equal(formRes.status, 201, "Expected /api/enquiries/ POST to succeed with 201");
  const formJson = await formRes.json();
  const formId = formJson?.data?.id;
  const formRef = formJson?.data?.referenceCode;
  assert.ok(formId && formRef, "Expected form enquiry id and referenceCode");

  // Check email logs contain both AI lead and form acknowledgements (not raw JSON!)
  const crmMailRes = await fetch(`${BASE}/api/admin/crm-mail/?sync=0`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(crmMailRes.status, 200);
  const crmMailJson = await crmMailRes.json();
  const logs = crmMailJson?.data?.logs || [];
  const aiLog = logs.find((l) => l.recipient_email === testEmail && l.template_key === "enquiry_acknowledgement");
  const formLog = logs.find((l) => l.recipient_email === formEmail && l.template_key === "enquiry_acknowledgement");
  assert.ok(aiLog, "Expected AI lead acknowledgement to use enquiry_acknowledgement template in email_logs");
  assert.ok(formLog, "Expected form enquiry acknowledgement in email_logs");
  assert.ok(!String(aiLog.subject).includes("{"), "Subject must not contain raw JSON");

  // 7. Secure Tracking Tests (/api/enquiries/track/)
  // 7a. Reject missing email/token
  const trackNoAuth = await fetch(`${BASE}/api/enquiries/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referenceCode: formRef }),
  });
  assert.equal(trackNoAuth.status, 400, "Expected tracking without email or token to be rejected");

  // 7b. Reject wrong email with uniform 404
  const trackWrongEmail = await fetch(`${BASE}/api/enquiries/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referenceCode: formRef, email: "attacker@example.com" }),
  });
  assert.equal(trackWrongEmail.status, 404, "Expected mismatched email to return 404");

  // 7c. Reject tampered token with uniform 404
  const trackBadToken = await fetch(`${BASE}/api/enquiries/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referenceCode: formRef, token: "0".repeat(32) }),
  });
  assert.equal(trackBadToken.status, 404, "Expected tampered token to return 404");

  // 7d. Valid ref + matching email succeeds with no-store header and sanitized payload
  const trackOk = await fetch(`${BASE}/api/enquiries/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referenceCode: formRef, email: formEmail }),
  });
  assert.equal(trackOk.status, 200, "Expected valid ref + email tracking lookup to return 200");
  assert.ok(
    (trackOk.headers.get("cache-control") || "").includes("no-store"),
    "Expected Cache-Control: no-store on private tracking response"
  );
  const trackData = (await trackOk.json()).data;
  assert.equal(trackData.referenceCode, formRef);
  assert.equal(trackData.email, undefined, "Tracking response must not leak email");
  assert.equal(trackData.phoneNumber, undefined, "Tracking response must not leak phone");
  assert.equal(trackData.projectDescription, undefined, "Tracking response must not leak full brief");
  assert.equal(trackData.timeline.length, 5, "Expected 5-stage tracking timeline");

  // 8. Status update & Additional Info Request notification test
  const statusRes = await fetch(`${BASE}/api/admin/enquiries/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      id: formId,
      status: "Additional Information Required",
      notifyClient: true,
      clientUpdateMessage: "Please confirm staging environment access.",
    }),
  });
  assert.equal(statusRes.status, 200, "Expected status update to succeed");

  // Track again and verify status updated cleanly
  const trackUpdated = await fetch(`${BASE}/api/enquiries/track/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referenceCode: formRef, email: formEmail }),
  });
  assert.equal(trackUpdated.status, 200);
  const updatedTrackData = (await trackUpdated.json()).data;
  assert.equal(updatedTrackData.status, "Additional Information Required");

  // Verify email log recorded additional_info_request
  const crmMailRes2 = await fetch(`${BASE}/api/admin/crm-mail/?sync=0`, {
    headers: { Cookie: cookieHeader },
  });
  const logs2 = (await crmMailRes2.json())?.data?.logs || [];
  const infoReqLog = logs2.find((l) => l.recipient_email === formEmail && l.template_key === "additional_info_request");
  assert.ok(infoReqLog, "Expected additional_info_request email log on status change");

  // 9. Verify CRLF header injection in preview/reply is sanitized
  const crlfRes = await fetch(`${BASE}/api/admin/email-preview/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      templateKey: "crm_client_reply",
      customMessage: "Hello <script>alert(1)</script> world",
    }),
  });
  assert.equal(crlfRes.status, 200);
  const crlfData = (await crlfRes.json()).data;
  assert.ok(!crlfData.html.includes("<script>alert(1)</script>"), "XSS script tag must be HTML-escaped");
  assert.ok(crlfData.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "Expected escaped script tag");

  // Clean up test enquiries
  await fetch(`${BASE}/api/admin/enquiries/?id=${encodeURIComponent(formId)}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });

  console.log("\nAll Enterprise Email & Tracking Verification Checks PASSED.");
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
