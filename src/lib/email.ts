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
  const eyebrow = isAdminAlert ? "INTERNAL OPERATIONS ALERT" : "CLIENT COMMUNICATIONS";

  let ctaLabel = "Visit Karvion Technologies";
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
        `<p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#d4d8e2;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  const detailsRowsHtml =
    detailEntries.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background:#0c0f15;border:1px solid #222836;border-radius:14px;overflow:hidden;">
          ${detailEntries
            .map(
              ([k, v]) => `<tr>
                <td style="padding:10px 16px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.08em;color:#89aacc;border-bottom:1px solid #181c26;width:38%;">${escapeHtml(k)}</td>
                <td style="padding:10px 16px;font-size:13px;color:#f4f6fb;border-bottom:1px solid #181c26;font-weight:500;">${escapeHtml(v)}</td>
              </tr>`
            )
            .join("")}
        </table>`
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
<body style="margin:0;padding:0;background-color:#07080b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif;color:#f5f7fb;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#07080b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#101218;border:1px solid #232836;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.65);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#8b5cf6,#06b6d4,#89aacc);"></td>
          </tr>
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #1c202c;">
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
                          <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#16202e;border:1px solid #2d4663;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#a9c9e8;font-weight:600;">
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
            <td style="padding:28px 32px;">
              <h1 style="margin:0 0 18px 0;font-size:19px;line-height:1.35;color:#ffffff;font-weight:600;">
                ${escapeHtml(subject)}
              </h1>
              ${paragraphsHtml}
              ${detailsRowsHtml}
              <div style="padding-top:12px;">
                <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:linear-gradient(90deg,#89aacc,#06b6d4);color:#06080c;font-size:13px;font-weight:700;text-decoration:none;">
                  ${escapeHtml(ctaLabel)} &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#0b0d12;border-top:1px solid #1c202c;font-size:11px;line-height:1.6;color:#8a93a6;">
              <strong style="color:#d4d8e2;">${escapeHtml(companyName)}</strong> &middot; Software Development, Cybersecurity &amp; AI Engineering<br/>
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
