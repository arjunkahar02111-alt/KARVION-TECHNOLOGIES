import crypto from "node:crypto";
import dns from "node:dns/promises";
import nodemailer from "nodemailer";
import { getDb, getSiteConfig } from "@/lib/db";
import {
  buildEnterpriseEmailHtml,
  buildEnterpriseEmailText,
  isReservedTestEmailDomain,
  isValidEmailAddress,
  safeString,
  sanitizeHeaderValue,
  sanitizeUrl,
} from "@/lib/email-design";
import { renderEnterpriseTemplate } from "@/lib/email-templates";

export type EmailFailureCategory =
  | "TEMPLATE_RENDER_ERROR"
  | "INVALID_RECIPIENT"
  | "AUTH_ERROR"
  | "SMTP_CONNECTION_ERROR"
  | "PROVIDER_REJECTION"
  | "TRANSIENT_FAILURE";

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

function classifySmtpFailure(err: unknown): {
  category: EmailFailureCategory;
  retryable: boolean;
  safeMessage: string;
} {
  const msg = err instanceof Error ? err.message : String(err || "SMTP error");
  const code =
    typeof err === "object" && err !== null && "code" in err ? String((err as { code?: unknown }).code || "") : "";
  const respCode =
    typeof err === "object" && err !== null && "responseCode" in err
      ? Number((err as { responseCode?: unknown }).responseCode || 0)
      : 0;

  const lower = msg.toLowerCase();
  if (respCode === 530 || respCode === 535 || lower.includes("auth") || lower.includes("invalid login") || lower.includes("credentials")) {
    return { category: "AUTH_ERROR", retryable: false, safeMessage: "SMTP authentication failed." };
  }
  if (respCode === 550 || respCode === 551 || respCode === 553 || lower.includes("recipient") || lower.includes("no recipients")) {
    return { category: "INVALID_RECIPIENT", retryable: false, safeMessage: "Recipient address rejected or invalid." };
  }
  if (respCode >= 500 && respCode < 600) {
    return { category: "PROVIDER_REJECTION", retryable: false, safeMessage: `Mail provider rejected message (${respCode}).` };
  }
  if (
    code === "ETIMEDOUT" ||
    code === "ECONNRESET" ||
    code === "ECONNREFUSED" ||
    code === "EAI_AGAIN" ||
    code === "ESOCKET" ||
    lower.includes("timeout") ||
    lower.includes("socket")
  ) {
    return { category: "SMTP_CONNECTION_ERROR", retryable: true, safeMessage: `SMTP connection error (${code || "network"}).` };
  }
  if (respCode >= 400 && respCode < 500) {
    return { category: "TRANSIENT_FAILURE", retryable: true, safeMessage: `Temporary SMTP failure (${respCode}).` };
  }
  return { category: "TRANSIENT_FAILURE", retryable: true, safeMessage: sanitizeHeaderValue(msg, 180) || "SMTP delivery failed." };
}

function recordEmailLog(entry: {
  id?: string;
  templateKey: string;
  recipientEmail: string;
  subject: string;
  status: "SENT" | "FAILED" | "LOGGED_NO_SMTP" | "DEDUPLICATED";
  detail: string;
  referenceCode?: string | null;
  triggerEvent?: string | null;
  attemptCount?: number;
  failureCategory?: EmailFailureCategory | null;
  messageId?: string | null;
  idempotencyKey?: string | null;
}) {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO email_logs (
        id, template_key, recipient_email, subject, status, detail,
        reference_code, trigger_event, attempt_count, failure_category, message_id, idempotency_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      entry.id || crypto.randomUUID(),
      sanitizeHeaderValue(entry.templateKey, 80),
      sanitizeHeaderValue(entry.recipientEmail, 160),
      sanitizeHeaderValue(entry.subject, 200),
      entry.status,
      sanitizeHeaderValue(entry.detail, 400),
      entry.referenceCode ? sanitizeHeaderValue(entry.referenceCode, 80) : null,
      entry.triggerEvent ? sanitizeHeaderValue(entry.triggerEvent, 80) : null,
      entry.attemptCount ?? 1,
      entry.failureCategory || null,
      entry.messageId ? sanitizeHeaderValue(entry.messageId, 160) : null,
      entry.idempotencyKey ? sanitizeHeaderValue(entry.idempotencyKey, 160) : null,
      new Date().toISOString()
    );
  } catch {
    // Logging must never crash outbound email dispatch
  }
}

function hasRecentIdempotentSend(idempotencyKey: string, windowMs = 10 * 60 * 1000): boolean {
  try {
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    const row = getDb()
      .prepare(
        "SELECT id FROM email_logs WHERE idempotency_key = ? AND status IN ('SENT', 'LOGGED_NO_SMTP') AND created_at >= ? LIMIT 1"
      )
      .get(idempotencyKey, cutoff) as { id: string } | undefined;
    return Boolean(row);
  } catch {
    return false;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveSmtpTransportConfig() {
  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const cfg = getSiteConfig();
  const senderAddress = isValidEmailAddress(user) ? user : cfg.officialEmail;
  const envFrom = sanitizeHeaderValue(process.env.EMAIL_FROM || "", 180);
  const from = envFrom || `${sanitizeHeaderValue(cfg.companyName, 80)} <${senderAddress}>`;
  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    secure,
    user,
    pass,
    from,
    cfg,
  };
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
  const cleanDomain = sanitizeUrl(domain, "https://www.karviontechnologies.in").replace(/\/+$/, "");
  const greeting = recipientName ? `Dear ${safeString(recipientName, 80)},` : "Hello,";

  const leadParagraphs = [
    greeting,
    ...(payload.subtitle ? [payload.subtitle] : []),
    payload.summary,
  ].filter(Boolean);

  const spec = {
    eyebrow: payload.eyebrow || "ENGINEERING UPDATE",
    heading: payload.title,
    subject: payload.title,
    preheader: payload.subtitle || payload.summary.slice(0, 140),
    leadParagraphs,
    statusBadge: payload.badge ? { label: payload.badge, tone: "info" as const } : undefined,
    bannerImageUrl: payload.imageUrl,
    bannerImageAlt: payload.imageAlt || payload.title,
    highlights: payload.highlights,
    primaryCta: {
      label: payload.ctaLabel || "Read Full Update",
      url: sanitizeUrl(payload.ctaUrl, cleanDomain),
    },
    secondaryLink:
      payload.secondaryLinks && payload.secondaryLinks[0]
        ? {
            label: payload.secondaryLinks[0].label,
            url: sanitizeUrl(payload.secondaryLinks[0].url, cleanDomain),
          }
        : undefined,
    unsubscribeUrl: sanitizeUrl(unsubscribeUrl, cleanDomain),
    preferencesUrl: preferencesUrl ? sanitizeUrl(preferencesUrl, cleanDomain) : undefined,
    companyName,
    officialEmail,
    domain: cleanDomain,
  };

  return {
    html: buildEnterpriseEmailHtml(spec),
    text: buildEnterpriseEmailText(spec),
  };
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
  const smtp = resolveSmtpTransportConfig();
  const safeSubject = sanitizeHeaderValue(subject, 200);
  const replyTo = isValidEmailAddress(smtp.cfg.officialEmail) ? smtp.cfg.officialEmail.trim() : smtp.user;

  if (recipients.length === 0) {
    return { recipientCount: 0, sentCount: 0, failedCount: 0, loggedOnly: false, errors: [] };
  }

  if (!smtp.configured) {
    for (const r of recipients) {
      recordEmailLog({
        templateKey,
        recipientEmail: r.email,
        subject: safeSubject,
        status: "LOGGED_NO_SMTP",
        detail: "SMTP_HOST/USER/PASS not configured; broadcast notification logged.",
        triggerEvent: "BROADCAST_BATCH",
      });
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
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: { minVersion: "TLSv1.2" },
  });

  let sentCount = 0;
  let failedCount = 0;
  const errors: string[] = [];

  try {
    for (const r of recipients) {
      if (!isValidEmailAddress(r.email)) {
        failedCount += 1;
        recordEmailLog({
          templateKey,
          recipientEmail: r.email,
          subject: safeSubject,
          status: "FAILED",
          detail: "Invalid recipient email address.",
          triggerEvent: "BROADCAST_BATCH",
          failureCategory: "INVALID_RECIPIENT",
        });
        continue;
      }

      if (isReservedTestEmailDomain(r.email)) {
        recordEmailLog({
          templateKey,
          recipientEmail: r.email,
          subject: safeSubject,
          status: "DEDUPLICATED",
          detail: "Skipped RFC 2606 reserved test/example domain to prevent SMTP bounce.",
          triggerEvent: "BROADCAST_BATCH",
        });
        continue;
      }

      const { html, text } = buildRichBroadcastHtmlEmail({
        payload,
        companyName: smtp.cfg.companyName,
        officialEmail: smtp.cfg.officialEmail,
        domain: smtp.cfg.domain,
        recipientName: r.name,
        unsubscribeUrl: r.unsubscribeUrl,
        preferencesUrl: r.preferencesUrl,
      });

      const msgId = `<${crypto.randomUUID()}@karviontechnologies.in>`;
      const unsubUrl = sanitizeUrl(r.unsubscribeUrl, smtp.cfg.domain);
      const isGoDaddyRelay = smtp.host.toLowerCase().includes("secureserver.net");
      const mailtoUnsub = isValidEmailAddress(smtp.cfg.officialEmail)
        ? `<mailto:${smtp.cfg.officialEmail.trim()}?subject=Unsubscribe>, `
        : "";
      const listHeaders: Record<string, string> = {
        "List-Unsubscribe": `${mailtoUnsub}<${unsubUrl}>`,
      };
      // GoDaddy's secureserver1 DKIM signer signs List-Unsubscribe but omits List-Unsubscribe-Post;
      // only emit RFC 8058 one-click header on relays configured to DKIM-sign it.
      if (!isGoDaddyRelay || process.env.EMAIL_ENABLE_ONE_CLICK_UNSUB === "true") {
        listHeaders["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
      }
      try {
        const info = await transporter.sendMail({
          from: smtp.from,
          to: r.email.trim(),
          replyTo,
          subject: safeSubject,
          text,
          html,
          messageId: msgId,
          headers: listHeaders,
        });
        sentCount += 1;
        recordEmailLog({
          templateKey,
          recipientEmail: r.email,
          subject: safeSubject,
          status: "SENT",
          detail: info.response || info.messageId || "Delivered",
          triggerEvent: "BROADCAST_BATCH",
          messageId: info.messageId || msgId,
        });
      } catch (err) {
        failedCount += 1;
        const classified = classifySmtpFailure(err);
        if (errors.length < 5) errors.push(`${r.email}: ${classified.safeMessage}`);
        recordEmailLog({
          templateKey,
          recipientEmail: r.email,
          subject: safeSubject,
          status: "FAILED",
          detail: classified.safeMessage,
          triggerEvent: "BROADCAST_BATCH",
          failureCategory: classified.category,
        });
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
  const smtp = resolveSmtpTransportConfig();
  const adminNotificationEmail = (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    smtp.cfg.officialEmail ||
    smtp.user
  ).trim();

  return {
    configured: smtp.configured,
    host: smtp.host || null,
    port: smtp.port,
    secure: smtp.secure,
    userMasked: smtp.user ? `${smtp.user.slice(0, 3)}***@${smtp.user.split("@")[1] || ""}` : null,
    from: smtp.from,
    adminNotificationEmail,
  };
}

export async function inspectEmailDeliverabilityDns(domainInput = "karviontechnologies.in") {
  const cleanDomain = domainInput
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];

  const dkimSelectors = [
    "secureserver1",
    "secureserver2",
    "default",
    "secureserver",
    "selector1",
    "selector2",
  ];

  const [mxRes, txtRes, dmarcRes, ...dkimResults] = await Promise.allSettled([
    dns.resolveMx(cleanDomain),
    dns.resolveTxt(cleanDomain),
    dns.resolveTxt(`_dmarc.${cleanDomain}`),
    ...dkimSelectors.map((sel) => dns.resolveTxt(`${sel}._domainkey.${cleanDomain}`)),
  ]);

  const mxRecords =
    mxRes.status === "fulfilled"
      ? mxRes.value.map((m) => `${m.exchange} (prio ${m.priority})`)
      : [];
  const txtRecords =
    txtRes.status === "fulfilled" ? txtRes.value.map((parts) => parts.join("")) : [];
  const spfRecord = txtRecords.find((t) => t.toLowerCase().startsWith("v=spf1")) || null;
  const dmarcRecords =
    dmarcRes.status === "fulfilled" ? dmarcRes.value.map((parts) => parts.join("")) : [];
  const dmarcRecord = dmarcRecords.find((t) => t.toLowerCase().startsWith("v=dmarc1")) || null;

  const dkimFound: string[] = [];
  dkimSelectors.forEach((sel, idx) => {
    const res = dkimResults[idx];
    if (res && res.status === "fulfilled" && res.value.length > 0) {
      const joined = res.value.map((parts) => parts.join("")).join(" ");
      if (/v\s*=\s*dkim1/i.test(joined) || joined.length > 20) {
        dkimFound.push(`${sel}._domainkey`);
      }
    }
  });

  const dnsReachable =
    mxRes.status === "fulfilled" || txtRes.status === "fulfilled" || dmarcRes.status === "fulfilled";

  return {
    domain: cleanDomain,
    dnsReachable,
    mxRecords,
    spf: {
      present: Boolean(spfRecord),
      record: spfRecord,
    },
    dmarc: {
      present: Boolean(dmarcRecord),
      record: dmarcRecord,
    },
    dkim: {
      checkedSelectors: dkimSelectors.map((sel) => `${sel}._domainkey`),
      detectedSelectors: dkimFound,
      note:
        dkimFound.length > 0
          ? `DKIM active (${dkimFound.join(", ")}).`
          : "Verify your provider-specific DKIM selector (e.g., secureserver1._domainkey) in DNS.",
    },
  };
}

export function previewEnterpriseEmail(opts: {
  templateKey: string;
  variables: Record<string, unknown>;
}) {
  const cfg = getSiteConfig();
  let dbOverride: { subject?: string; body?: string } | null = null;
  try {
    const row = getDb()
      .prepare("SELECT subject, body FROM email_templates WHERE template_key = ?")
      .get(opts.templateKey) as { subject: string; body: string } | undefined;
    if (row) dbOverride = row;
  } catch {
    // preview works even if DB unavailable
  }

  const rendered = renderEnterpriseTemplate({
    templateKey: opts.templateKey,
    variables: opts.variables,
    site: {
      companyName: cfg.companyName,
      officialEmail: cfg.officialEmail,
      domain: cfg.domain,
    },
    dbOverride,
  });

  const htmlBytes = Buffer.byteLength(rendered.html, "utf8");
  const containsRawJson = /\{\s*"[a-zA-Z0-9_]+"\s*:/.test(rendered.html) || /\{\s*"[a-zA-Z0-9_]+"\s*:/.test(rendered.text);
  const unresolvedPlaceholders = [...rendered.html.matchAll(/\{\{\w+\}\}/g)].map((m) => m[0]);

  return {
    ...rendered,
    htmlBytes,
    gmailClipRisk: htmlBytes > 102000,
    validation: {
      passed: !containsRawJson && unresolvedPlaceholders.length === 0 && htmlBytes <= 102000,
      containsRawJson,
      unresolvedPlaceholders,
      hasPlainTextAlternative: rendered.text.trim().length > 0,
      hasLogoAltText: rendered.html.includes('alt="KARVION TECHNOLOGIES"'),
      hasOutlookVmlFallback: rendered.html.includes("v:roundrect") || !rendered.html.includes("<a "),
    },
  };
}

export async function sendTemplatedEmail(
  templateKey: string,
  recipientEmail: string,
  variables: Record<string, unknown>,
  options?: {
    replyTo?: string;
    triggerEvent?: string;
    idempotencyKey?: string;
    referenceCode?: string;
  }
) {
  const smtp = resolveSmtpTransportConfig();
  const isAdminAlert = templateKey.endsWith("_admin_alert");
  const rawTarget =
    isAdminAlert && process.env.ADMIN_NOTIFICATION_EMAIL?.trim()
      ? process.env.ADMIN_NOTIFICATION_EMAIL.trim()
      : recipientEmail;

  const targetEmail = sanitizeHeaderValue(rawTarget, 160);
  const refCode = safeString(
    options?.referenceCode || variables.referenceCode || variables.ticketNumber,
    80
  );
  const triggerEvent = options?.triggerEvent || templateKey.toUpperCase();

  let dbOverride: { subject?: string; body?: string } | null = null;
  try {
    const row = getDb()
      .prepare("SELECT subject, body FROM email_templates WHERE template_key = ?")
      .get(templateKey) as { subject: string; body: string } | undefined;
    if (row) dbOverride = row;
  } catch {
    // non-fatal
  }

  let rendered: ReturnType<typeof renderEnterpriseTemplate>;
  try {
    rendered = renderEnterpriseTemplate({
      templateKey,
      variables,
      site: {
        companyName: smtp.cfg.companyName,
        officialEmail: smtp.cfg.officialEmail,
        domain: smtp.cfg.domain,
      },
      dbOverride,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Template render failure";
    recordEmailLog({
      templateKey,
      recipientEmail: targetEmail || "invalid",
      subject: `Notification — ${smtp.cfg.companyName}`,
      status: "FAILED",
      detail: msg,
      referenceCode: refCode || null,
      triggerEvent,
      failureCategory: "TEMPLATE_RENDER_ERROR",
    });
    return { sent: false, error: "Template render failed.", failureCategory: "TEMPLATE_RENDER_ERROR", recipient: targetEmail };
  }

  if (!isValidEmailAddress(targetEmail)) {
    recordEmailLog({
      templateKey,
      recipientEmail: targetEmail || "missing",
      subject: rendered.subject,
      status: "FAILED",
      detail: "Invalid recipient email address.",
      referenceCode: refCode || null,
      triggerEvent,
      failureCategory: "INVALID_RECIPIENT",
    });
    return { sent: false, error: "Invalid recipient email address.", failureCategory: "INVALID_RECIPIENT", recipient: targetEmail };
  }

  if (isReservedTestEmailDomain(targetEmail)) {
    recordEmailLog({
      templateKey,
      recipientEmail: targetEmail,
      subject: rendered.subject,
      status: "DEDUPLICATED",
      detail: "Skipped RFC 2606 reserved test/example domain to prevent SMTP bounce.",
      referenceCode: refCode || null,
      triggerEvent,
    });
    return { sent: false, skippedTestDomain: true, recipient: targetEmail };
  }

  const idempotencyKey =
    options?.idempotencyKey ||
    (refCode ? `${templateKey}:${targetEmail.toLowerCase()}:${refCode}:${safeString(variables.status, 40)}` : "");
  if (idempotencyKey && hasRecentIdempotentSend(idempotencyKey)) {
    recordEmailLog({
      templateKey,
      recipientEmail: targetEmail,
      subject: rendered.subject,
      status: "DEDUPLICATED",
      detail: "Skipped duplicate notification within idempotency window.",
      referenceCode: refCode || null,
      triggerEvent,
      idempotencyKey,
    });
    return { sent: true, deduplicated: true, recipient: targetEmail };
  }

  const replyToCandidate = options?.replyTo ? sanitizeHeaderValue(options.replyTo, 160) : smtp.cfg.officialEmail;
  const replyTo = isValidEmailAddress(replyToCandidate) ? replyToCandidate : smtp.cfg.officialEmail;

  if (!smtp.configured) {
    recordEmailLog({
      templateKey,
      recipientEmail: targetEmail,
      subject: rendered.subject,
      status: "LOGGED_NO_SMTP",
      detail: "SMTP_HOST/USER/PASS not configured in .env; enterprise message logged for inspection.",
      referenceCode: refCode || null,
      triggerEvent,
      idempotencyKey: idempotencyKey || null,
    });
    return { sent: false, logged: true, recipient: targetEmail };
  }

  const maxAttempts = 3;
  const messageId = `<${crypto.randomUUID()}@karviontechnologies.in>`;
  let lastError: ReturnType<typeof classifySmtpFailure> | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      tls: { minVersion: "TLSv1.2" },
    });

    try {
      const headers: Record<string, string> = {
        "X-Auto-Response-Suppress": "OOF, AutoReply",
      };
      if (refCode) {
        headers["X-Entity-Ref-ID"] = sanitizeHeaderValue(refCode, 80);
      }

      const info = await transporter.sendMail({
        from: smtp.from,
        to: targetEmail,
        replyTo,
        subject: rendered.subject,
        text: rendered.text,
        html: rendered.html,
        messageId,
        headers,
      });

      recordEmailLog({
        templateKey,
        recipientEmail: targetEmail,
        subject: rendered.subject,
        status: "SENT",
        detail: info.response || info.messageId || "Delivered",
        referenceCode: refCode || null,
        triggerEvent,
        attemptCount: attempt,
        messageId: info.messageId || messageId,
        idempotencyKey: idempotencyKey || null,
      });
      return { sent: true, messageId: info.messageId || messageId, attemptCount: attempt, recipient: targetEmail };
    } catch (err) {
      lastError = classifySmtpFailure(err);
      if (!lastError.retryable || attempt === maxAttempts) {
        recordEmailLog({
          templateKey,
          recipientEmail: targetEmail,
          subject: rendered.subject,
          status: "FAILED",
          detail: lastError.safeMessage,
          referenceCode: refCode || null,
          triggerEvent,
          attemptCount: attempt,
          failureCategory: lastError.category,
          messageId,
          idempotencyKey: idempotencyKey || null,
        });
        return {
          sent: false,
          error: lastError.safeMessage,
          failureCategory: lastError.category,
          attemptCount: attempt,
          recipient: targetEmail,
        };
      }
      await sleep(attempt * 450);
    } finally {
      transporter.close();
    }
  }

  return {
    sent: false,
    error: lastError?.safeMessage || "SMTP delivery failed.",
    failureCategory: lastError?.category || "TRANSIENT_FAILURE",
    recipient: targetEmail,
  };
}
