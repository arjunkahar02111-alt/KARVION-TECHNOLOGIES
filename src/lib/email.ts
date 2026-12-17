import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { getDb, getSiteConfig } from "@/lib/db";

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildCoolHtmlEmail(opts: {
  templateKey: string;
  subject: string;
  textBody: string;
  vars: Record<string, string>;
  companyName: string;
  officialEmail: string;
  domain: string;
}): string {
  const { templateKey, subject, textBody, vars, companyName, officialEmail, domain } = opts;

  const badge = vars.referenceCode || vars.ticketNumber || "";
  const isAdminAlert = templateKey.endsWith("_admin_alert");
  const isClientAck =
    templateKey === "enquiry_acknowledgement" ||
    templateKey === "quote_acknowledgement" ||
    templateKey === "consultation_acknowledgement" ||
    templateKey === "ticket_confirmation";
  const eyebrow = isAdminAlert
    ? "INTERNAL OPERATIONS ALERT"
    : isClientAck
      ? "SUBMISSION CONFIRMED · MESSAGE DELIVERED"
      : "CLIENT COMMUNICATIONS";

  let ctaLabel = "Explore Karvion Technologies";
  let ctaUrl = domain;
  if (templateKey === "newsletter_confirmation" && vars.confirmUrl) {
    ctaLabel = "Confirm Subscription";
    ctaUrl = vars.confirmUrl;
  } else if (isAdminAlert && vars.adminUrl) {
    ctaLabel = "Review in Admin Console";
    ctaUrl = vars.adminUrl;
  } else if (templateKey.startsWith("ticket_")) {
    ctaLabel = "Open Support Center";
    ctaUrl = `${domain.replace(/\/$/, "")}/support/`;
  } else if (templateKey === "account_verification" && vars.verifyUrl) {
    ctaLabel = "Verify Portal Account";
    ctaUrl = vars.verifyUrl;
  } else if (templateKey === "password_reset" && vars.resetUrl) {
    ctaLabel = "Reset Password";
    ctaUrl = vars.resetUrl;
  } else if (templateKey === "portal_invitation" && vars.inviteUrl) {
    ctaLabel = "Activate Client Portal";
    ctaUrl = vars.inviteUrl;
  } else if (isClientAck) {
    ctaLabel = "Explore Our Services & Builds";
    ctaUrl = `${domain.replace(/\/$/, "")}/services/`;
  }

  const detailEntries: Array<[string, string]> = [];
  if (vars.referenceCode) detailEntries.push(["Reference ID", vars.referenceCode]);
  if (vars.ticketNumber) detailEntries.push(["Ticket Number", vars.ticketNumber]);
  if (vars.fullName) detailEntries.push(["Client Name", vars.fullName]);
  if (vars.requesterName) detailEntries.push(["Requester", vars.requesterName]);
  if (vars.organization) detailEntries.push(["Organization", vars.organization]);
  if (vars.clientType) detailEntries.push(["Client Type", vars.clientType]);
  if (vars.email) detailEntries.push(["Client Email", vars.email]);
  if (vars.phone) detailEntries.push(["Phone", vars.phone]);
  if (vars.requiredService) detailEntries.push(["Service Scope", vars.requiredService]);
  if (vars.projectTitle) detailEntries.push(["Project Title", vars.projectTitle]);
  if (vars.estimatedBudget) detailEntries.push(["Estimated Budget", vars.estimatedBudget]);
  if (vars.expectedTimeline) detailEntries.push(["Expected Timeline", vars.expectedTimeline]);
  if (vars.category) detailEntries.push(["Category", vars.category]);
  if (vars.status) detailEntries.push(["Status", vars.status]);
  if (vars.preferredChannel) detailEntries.push(["Preferred Channel", vars.preferredChannel]);

  const paragraphsHtml = textBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 15px 0;font-size:15px;line-height:1.72;color:#dce1ec;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  const detailsRowsHtml =
    detailEntries.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0;background:#0a0d14;border:1px solid #1f2738;border-radius:16px;overflow:hidden;">
          ${detailEntries
            .map(
              ([k, v]) => `<tr>
                <td style="padding:11px 16px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.08em;color:#89aacc;border-bottom:1px solid #171d2b;width:38%;">${escapeHtml(k)}</td>
                <td style="padding:11px 16px;font-size:13.5px;color:#f5f7fc;border-bottom:1px solid #171d2b;font-weight:500;">${escapeHtml(v)}</td>
              </tr>`
            )
            .join("")}
        </table>`
      : "";

  const nextStepsHtml = isClientAck
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 8px 0;background:linear-gradient(135deg,#0d1420,#0a0e16);border:1px solid #223249;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="padding:16px 18px 10px 18px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#89aacc;">
            What Happens Next
          </td>
        </tr>
        <tr>
          <td style="padding:4px 18px 16px 18px;font-size:13px;line-height:1.65;color:#cbd5e1;">
            <div style="margin-bottom:6px;"><strong style="color:#ffffff;">01 · Engineering Review:</strong> Our lead architects review your submission and reference ID.</div>
            <div style="margin-bottom:6px;"><strong style="color:#ffffff;">02 · Scope &amp; Architecture:</strong> We prepare technical recommendations, milestones, and timeline options.</div>
            <div><strong style="color:#ffffff;">03 · Direct Follow-Up:</strong> Expect a tailored response within 4–12 business hours (Mon–Sat · IST).</div>
          </td>
        </tr>
      </table>`
    : "";

  const statusPillHtml = isClientAck
    ? `<div style="display:inline-block;margin-bottom:16px;padding:6px 12px;border-radius:999px;background:#0f241d;border:1px solid #1e5b45;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.06em;color:#6ee7b7;font-weight:600;">
        &#10003; MESSAGE DELIVERED TO KARVION DESK
      </div>`
    : "";

  const unsubscribeFooter =
    templateKey === "newsletter_confirmation" && vars.unsubscribeUrl
      ? `<div style="margin-top:10px;"><a href="${escapeHtml(vars.unsubscribeUrl)}" style="color:#89aacc;text-decoration:underline;">Unsubscribe anytime</a></div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#06080c;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f5f7fb;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#06080c;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#0f131c;border:1px solid #222a3a;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.72);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#89aacc,#38bdf8,#6366f1);"></td>
          </tr>
          <tr>
            <td style="padding:28px 32px 22px 32px;border-bottom:1px solid #1a2130;background:linear-gradient(180deg,#131824,#0f131c);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.16em;text-transform:uppercase;color:#89aacc;margin-bottom:6px;">
                      // ${escapeHtml(eyebrow)}
                    </div>
                    <div style="font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">
                      ${escapeHtml(companyName)}
                    </div>
                  </td>
                  ${
                    badge
                      ? `<td align="right" valign="middle">
                          <span style="display:inline-block;padding:7px 14px;border-radius:999px;background:#142033;border:1px solid #2e4a70;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#b8d4f0;font-weight:600;">
                            ${escapeHtml(badge)}
                          </span>
                        </td>`
                      : ""
                  }
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 32px;">
              ${statusPillHtml}
              <h1 style="margin:0 0 18px 0;font-size:20px;line-height:1.35;color:#ffffff;font-weight:600;letter-spacing:-0.01em;">
                ${escapeHtml(subject)}
              </h1>
              ${paragraphsHtml}
              ${detailsRowsHtml}
              ${nextStepsHtml}
              <div style="padding-top:16px;">
                <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:linear-gradient(90deg,#89aacc,#38bdf8);color:#06080c;font-size:13.5px;font-weight:700;text-decoration:none;letter-spacing:0.01em;">
                  ${escapeHtml(ctaLabel)} &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 32px;background:#090c12;border-top:1px solid #1a2130;font-size:12px;line-height:1.65;color:#8a95aa;">
              <strong style="color:#e2e8f0;">${escapeHtml(companyName)}</strong> &middot; Software Engineering, Cybersecurity &amp; AI Systems<br/>
              <a href="${escapeHtml(domain)}" style="color:#89aacc;text-decoration:none;">${escapeHtml(domain)}</a> &middot;
              <a href="mailto:${escapeHtml(officialEmail)}" style="color:#89aacc;text-decoration:none;">${escapeHtml(officialEmail)}</a>
              ${unsubscribeFooter}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export interface RichBroadcastEmailPayload {
  eyebrow: string;
  badge?: string;
  title: string;
  subtitle?: string;
  summary: string;
  highlights?: string[];
  metaTags?: string[];
  imageUrl?: string;
  imageAlt?: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryLinks?: Array<{ label: string; url: string }>;
}

export function buildRichBroadcastHtmlEmail(opts: {
  payload: RichBroadcastEmailPayload;
  companyName: string;
  officialEmail: string;
  domain: string;
  recipientName?: string;
  unsubscribeUrl: string;
  preferencesUrl?: string;
}): { html: string; text: string } {
  const { payload, companyName, officialEmail, domain, recipientName, unsubscribeUrl, preferencesUrl } = opts;
  const cleanDomain = domain.replace(/\/$/, "");
  const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";

  const imageHtml = payload.imageUrl
    ? `<div style="margin:0 0 22px 0;border-radius:16px;overflow:hidden;border:1px solid #222c3f;background:#080b11;">
        <img src="${escapeHtml(payload.imageUrl)}" alt="${escapeHtml(payload.imageAlt || payload.title)}" width="556" style="display:block;width:100%;max-height:290px;object-fit:cover;border:0;" />
      </div>`
    : "";

  const metaTagsHtml =
    payload.metaTags && payload.metaTags.length > 0
      ? `<div style="margin:0 0 14px 0;">
          ${payload.metaTags
            .map(
              (tag) =>
                `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:#131b2b;border:1px solid #263856;font-size:10.5px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#9fc1e3;text-transform:uppercase;letter-spacing:0.06em;">${escapeHtml(tag)}</span>`
            )
            .join("")}
        </div>`
      : "";

  const highlightsHtml =
    payload.highlights && payload.highlights.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background:linear-gradient(135deg,#0d1421,#0a0e16);border:1px solid #213047;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:14px 18px 8px 18px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#89aacc;">
              Key Highlights
            </td>
          </tr>
          <tr>
            <td style="padding:2px 18px 16px 18px;font-size:13.5px;line-height:1.68;color:#d6deec;">
              ${payload.highlights
                .map(
                  (h) =>
                    `<div style="margin-bottom:7px;"><span style="color:#34d399;font-weight:700;margin-right:6px;">&#10003;</span>${escapeHtml(h)}</div>`
                )
                .join("")}
            </td>
          </tr>
        </table>`
      : "";

  const secondaryLinksHtml =
    payload.secondaryLinks && payload.secondaryLinks.length > 0
      ? `<div style="margin-top:18px;padding-top:14px;border-top:1px solid #1b2333;font-size:12px;color:#94a3b8;">
          Explore more:
          ${payload.secondaryLinks
            .map(
              (l) =>
                `<a href="${escapeHtml(l.url)}" style="color:#89aacc;text-decoration:none;margin-left:10px;">${escapeHtml(l.label)} &rarr;</a>`
            )
            .join("")}
        </div>`
      : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(payload.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#06080c;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f5f7fb;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#06080c;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#0f131c;border:1px solid #222a3a;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.75);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#89aacc,#38bdf8,#34d399);"></td>
          </tr>
          <tr>
            <td style="padding:26px 32px 20px 32px;border-bottom:1px solid #1a2130;background:linear-gradient(180deg,#131926,#0f131c);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.15em;text-transform:uppercase;color:#89aacc;margin-bottom:6px;">
                      // ${escapeHtml(payload.eyebrow)}
                    </div>
                    <div style="font-size:21px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">
                      ${escapeHtml(companyName)}
                    </div>
                  </td>
                  ${
                    payload.badge
                      ? `<td align="right" valign="middle">
                          <span style="display:inline-block;padding:6px 13px;border-radius:999px;background:#102520;border:1px solid #1e5b45;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:#6ee7b7;font-weight:600;text-transform:uppercase;">
                            ${escapeHtml(payload.badge)}
                          </span>
                        </td>`
                      : ""
                  }
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              ${imageHtml}
              ${metaTagsHtml}
              <h1 style="margin:0 0 10px 0;font-size:23px;line-height:1.3;color:#ffffff;font-weight:700;letter-spacing:-0.015em;">
                ${escapeHtml(payload.title)}
              </h1>
              ${
                payload.subtitle
                  ? `<p style="margin:0 0 16px 0;font-size:14.5px;line-height:1.55;color:#a8c6e5;font-weight:500;">${escapeHtml(payload.subtitle)}</p>`
                  : ""
              }
              <p style="margin:0 0 14px 0;font-size:14.5px;line-height:1.7;color:#dce1ec;">${greeting}</p>
              <p style="margin:0 0 16px 0;font-size:15px;line-height:1.72;color:#dce1ec;">${escapeHtml(payload.summary)}</p>
              ${highlightsHtml}
              <div style="padding-top:10px;">
                <a href="${escapeHtml(payload.ctaUrl)}" style="display:inline-block;padding:13px 28px;border-radius:999px;background:linear-gradient(90deg,#89aacc,#38bdf8);color:#06080c;font-size:14px;font-weight:700;text-decoration:none;letter-spacing:0.01em;">
                  ${escapeHtml(payload.ctaLabel)} &rarr;
                </a>
              </div>
              ${secondaryLinksHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:22px 32px;background:#090c12;border-top:1px solid #1a2130;font-size:12px;line-height:1.7;color:#8a95aa;">
              <strong style="color:#e2e8f0;">${escapeHtml(companyName)}</strong> &middot; Instant Engineering &amp; Website Updates<br/>
              <a href="${escapeHtml(cleanDomain)}/" style="color:#89aacc;text-decoration:none;">${escapeHtml(cleanDomain)}/</a> &middot;
              <a href="mailto:${escapeHtml(officialEmail)}" style="color:#89aacc;text-decoration:none;">${escapeHtml(officialEmail)}</a>
              <div style="margin-top:8px;font-size:11.5px;color:#64748b;">
                You received this email because you subscribed to notifications at Karvion Technologies.
                ${
                  preferencesUrl
                    ? `<a href="${escapeHtml(preferencesUrl)}" style="color:#89aacc;text-decoration:underline;margin-left:6px;">Manage Preferences</a> &middot;`
                    : ""
                }
                <a href="${escapeHtml(unsubscribeUrl)}" style="color:#89aacc;text-decoration:underline;margin-left:6px;">Unsubscribe</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `${companyName} — ${payload.eyebrow}`,
    payload.title,
    payload.subtitle || "",
    "",
    payload.summary,
    ...(payload.highlights && payload.highlights.length > 0
      ? ["", "Key Highlights:", ...payload.highlights.map((h) => `- ${h}`)]
      : []),
    "",
    `${payload.ctaLabel}: ${payload.ctaUrl}`,
    "",
    preferencesUrl ? `Manage preferences: ${preferencesUrl}` : "",
    `Unsubscribe: ${unsubscribeUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { html, text };
}

export async function sendRichEmailBatch(
  templateKey: string,
  subject: string,
  recipients: Array<{
    email: string;
    name?: string;
    unsubscribeUrl: string;
    preferencesUrl?: string;
  }>,
  payload: RichBroadcastEmailPayload
): Promise<{
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  loggedOnly: boolean;
  errors: string[];
}> {
  const db = getDb();
  const cfg = getSiteConfig();
  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const from = (process.env.EMAIL_FROM || "").trim() || `${cfg.companyName} <${user || cfg.officialEmail}>`;
  const replyTo = cfg.officialEmail;

  if (recipients.length === 0) {
    return { recipientCount: 0, sentCount: 0, failedCount: 0, loggedOnly: false, errors: [] };
  }

  if (!host || !user || !pass) {
    const insertLog = db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'LOGGED_NO_SMTP', ?, ?)"
    );
    const now = new Date().toISOString();
    for (const r of recipients) {
      insertLog.run(
        crypto.randomUUID(),
        templateKey,
        r.email,
        subject,
        "SMTP_HOST/USER/PASS not configured; broadcast notification logged.",
        now
      );
    }
    return {
      recipientCount: recipients.length,
      sentCount: 0,
      failedCount: 0,
      loggedOnly: true,
      errors: [],
    };
  }

  const transporter = nodemailer.createTransport({
    pool: true,
    maxConnections: 3,
    maxMessages: 50,
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  let sentCount = 0;
  let failedCount = 0;
  const errors: string[] = [];
  const insertLog = db.prepare(
    "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );

  try {
    for (const r of recipients) {
      const { html, text } = buildRichBroadcastHtmlEmail({
        payload,
        companyName: cfg.companyName,
        officialEmail: cfg.officialEmail,
        domain: cfg.domain,
        recipientName: r.name,
        unsubscribeUrl: r.unsubscribeUrl,
        preferencesUrl: r.preferencesUrl,
      });

      try {
        const info = await transporter.sendMail({
          from,
          to: r.email,
          replyTo,
          subject,
          text,
          html,
          headers: {
            "List-Unsubscribe": `<${r.unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
        sentCount += 1;
        insertLog.run(
          crypto.randomUUID(),
          templateKey,
          r.email,
          subject,
          "SENT",
          info.messageId,
          new Date().toISOString()
        );
      } catch (err) {
        failedCount += 1;
        const msg = err instanceof Error ? err.message : "SMTP send failed";
        if (errors.length < 5) errors.push(`${r.email}: ${msg}`);
        insertLog.run(
          crypto.randomUUID(),
          templateKey,
          r.email,
          subject,
          "FAILED",
          msg,
          new Date().toISOString()
        );
      }
    }
  } finally {
    transporter.close();
  }

  return {
    recipientCount: recipients.length,
    sentCount,
    failedCount,
    loggedOnly: false,
    errors,
  };
}

export function getSmtpStatus() {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const cfg = getSiteConfig();
  const configured = Boolean(host && user && pass);
  const adminNotificationEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || cfg.officialEmail || user).trim();

  return {
    configured,
    host: host || null,
    port,
    secure,
    userMasked: user ? `${user.slice(0, 3)}***@${user.split("@")[1] || ""}` : null,
    from: process.env.EMAIL_FROM || `${cfg.companyName} <${user || cfg.officialEmail}>`,
    adminNotificationEmail,
  };
}

export async function sendTemplatedEmail(
  templateKey: string,
  recipientEmail: string,
  variables: Record<string, string>,
  options?: { replyTo?: string }
) {
  const db = getDb();
  const tpl = db
    .prepare("SELECT subject, body FROM email_templates WHERE template_key = ?")
    .get(templateKey) as { subject: string; body: string } | undefined;

  const cfg = getSiteConfig();
  const subject = tpl ? interpolate(tpl.subject, variables) : variables.subject || `Notification — ${cfg.companyName}`;
  let text = tpl ? interpolate(tpl.body, variables) : variables.message || JSON.stringify(variables, null, 2);
  if (
    templateKey === "enquiry_admin_alert" &&
    variables.projectDescription &&
    !text.includes(variables.projectDescription)
  ) {
    text = `${text}\n\nClient Message:\n${variables.projectDescription}`;
  }

  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  const isAdminAlert = templateKey.endsWith("_admin_alert");
  const targetEmail =
    isAdminAlert && process.env.ADMIN_NOTIFICATION_EMAIL?.trim()
      ? process.env.ADMIN_NOTIFICATION_EMAIL.trim()
      : recipientEmail;

  const from = (process.env.EMAIL_FROM || "").trim() || `${cfg.companyName} <${user || cfg.officialEmail}>`;
  const replyTo = options?.replyTo || cfg.officialEmail;

  const html = buildCoolHtmlEmail({
    templateKey,
    subject,
    textBody: text,
    vars: variables,
    companyName: cfg.companyName,
    officialEmail: cfg.officialEmail,
    domain: cfg.domain,
  });

  if (!host || !user || !pass) {
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'LOGGED_NO_SMTP', ?, ?)"
    ).run(
      crypto.randomUUID(),
      templateKey,
      targetEmail,
      subject,
      "SMTP_HOST/USER/PASS not configured in .env; message logged for inspection.",
      new Date().toISOString()
    );
    return { sent: false, logged: true, recipient: targetEmail };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    const info = await transporter.sendMail({
      from,
      to: targetEmail,
      replyTo,
      subject,
      text,
      html,
    });
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'SENT', ?, ?)"
    ).run(crypto.randomUUID(), templateKey, targetEmail, subject, info.messageId, new Date().toISOString());
    return { sent: true, messageId: info.messageId, recipient: targetEmail };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "SMTP error";
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'FAILED', ?, ?)"
    ).run(crypto.randomUUID(), templateKey, targetEmail, subject, msg, new Date().toISOString());
    return { sent: false, error: msg, recipient: targetEmail };
  }
}
