import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { getDb, getSiteConfig } from "@/lib/db";

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
}

export async function sendTemplatedEmail(
  templateKey: string,
  recipientEmail: string,
  variables: Record<string, string>
) {
  const db = getDb();
  const tpl = db
    .prepare("SELECT subject, body FROM email_templates WHERE template_key = ?")
    .get(templateKey) as { subject: string; body: string } | undefined;

  const subject = tpl ? interpolate(tpl.subject, variables) : `Notification — Karvion Technologies`;
  const text = tpl ? interpolate(tpl.body, variables) : JSON.stringify(variables, null, 2);
  const cfg = getSiteConfig();
  const from = process.env.EMAIL_FROM || `${cfg.companyName} <${cfg.officialEmail}>`;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    // SMTP not yet configured in environment: record safely in email_logs without crashing
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'LOGGED_NO_SMTP', ?, ?)"
    ).run(
      crypto.randomUUID(),
      templateKey,
      recipientEmail,
      subject,
      "SMTP_HOST/USER/PASS not configured; message logged for inspection.",
      new Date().toISOString()
    );
    return { sent: false, logged: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
    });
    const info = await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      text,
    });
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'SENT', ?, ?)"
    ).run(crypto.randomUUID(), templateKey, recipientEmail, subject, info.messageId, new Date().toISOString());
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "SMTP error";
    db.prepare(
      "INSERT INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, 'FAILED', ?, ?)"
    ).run(crypto.randomUUID(), templateKey, recipientEmail, subject, msg, new Date().toISOString());
    return { sent: false, error: msg };
  }
}
