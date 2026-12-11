import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import type {
  CrmActivityRecord,
  CrmAnalyticsSummary,
  CrmCustomerRecord,
  CrmEmailRecord,
  EmailCategory,
  EmailPriority,
  EnquiryStatus,
} from "@/lib/types";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function toIstDateKey(isoOrDate: string | Date): string {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);
  const ist = new Date(d.getTime() + IST_OFFSET_MS);
  return ist.toISOString().slice(0, 10);
}

export function normalizeReceivedIso(rawDate?: string | null, fallbackIso?: string): string {
  if (rawDate && rawDate.trim()) {
    const parsed = new Date(rawDate.trim());
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  if (fallbackIso) {
    const fb = new Date(fallbackIso);
    if (!Number.isNaN(fb.getTime())) return fb.toISOString();
  }
  return new Date().toISOString();
}

export function getIstPeriodBounds(
  preset: string,
  dateFrom?: string,
  dateTo?: string
): { startIso: string | null; endIso: string | null } {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const todayKey = nowIst.toISOString().slice(0, 10);

  const istDayStartUtc = (dayKey: string) =>
    new Date(new Date(`${dayKey}T00:00:00.000Z`).getTime() - IST_OFFSET_MS).toISOString();
  const istDayEndUtc = (dayKey: string) =>
    new Date(new Date(`${dayKey}T23:59:59.999Z`).getTime() - IST_OFFSET_MS).toISOString();

  if (preset === "today") {
    return { startIso: istDayStartUtc(todayKey), endIso: istDayEndUtc(todayKey) };
  }
  if (preset === "week") {
    const weekAgoIst = new Date(nowIst.getTime() - 6 * 24 * 60 * 60 * 1000);
    return { startIso: istDayStartUtc(weekAgoIst.toISOString().slice(0, 10)), endIso: istDayEndUtc(todayKey) };
  }
  if (preset === "month") {
    const monthStartKey = `${todayKey.slice(0, 7)}-01`;
    return { startIso: istDayStartUtc(monthStartKey), endIso: istDayEndUtc(todayKey) };
  }
  if (preset === "custom" && (dateFrom || dateTo)) {
    return {
      startIso: dateFrom ? istDayStartUtc(dateFrom) : null,
      endIso: dateTo ? istDayEndUtc(dateTo) : null,
    };
  }
  return { startIso: null, endIso: null };
}

export function classifyEmailCategory(input: {
  kind?: string;
  subject?: string;
  body?: string;
  requiredService?: string;
  sourcePath?: string;
}): EmailCategory {
  const hay = `${input.kind || ""} ${input.subject || ""} ${input.body || ""} ${input.requiredService || ""} ${input.sourcePath || ""}`.toLowerCase();

  if (
    /\b(support|ticket|bug|error|broken|issue|outage|incident|helpdesk|fix|urgent issue|kt-tkt)\b/.test(hay) ||
    (input.kind || "").toLowerCase() === "support"
  ) {
    return "Support Request";
  }
  if (
    /\b(proposal|partnership|partner|rfp|quote|quotation|retainer|enterprise|collaboration|resell|vendor|contract|pricing|budget)\b/.test(
      hay
    ) ||
    (input.kind || "").toLowerCase() === "quote" ||
    (input.sourcePath || "").includes("partnerships")
  ) {
    return "Business Proposal";
  }
  if (
    /\b(enquiry|inquiry|project|consult|audit|pentest|development|build|app|website|bot|api|vps|ai|saas|kt-enq)\b/.test(
      hay
    ) ||
    (input.kind || "").toLowerCase() === "project" ||
    (input.kind || "").toLowerCase() === "consultation"
  ) {
    return "Inquiry";
  }
  return "General";
}

export function detectEmailPriority(input: {
  subject?: string;
  body?: string;
  clientType?: string;
  estimatedBudget?: string;
  headerPriority?: string;
}): EmailPriority {
  const hp = (input.headerPriority || "").toLowerCase();
  const hay = `${input.subject || ""} ${input.body || ""}`.toLowerCase();
  if (hp.includes("1") || hp.includes("high") || hp.includes("urgent") || /\b(urgent|asap|critical|outage|breach|emergency)\b/.test(hay)) {
    return "Urgent";
  }
  const ct = (input.clientType || "").toLowerCase();
  const budget = input.estimatedBudget || "";
  if (ct === "enterprise" || ct === "medium business" || budget.includes("50,000") || budget.includes("15,000")) {
    return "High";
  }
  return "Normal";
}

export function sanitizeEmailHtml(html?: string | null): string | null {
  if (!html || !html.trim()) return null;
  let clean = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[^>]*>/gi, "")
    .replace(/<link[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, ' $1="#"');
  clean = clean.trim();
  return clean || null;
}

export function recordCrmActivity(input: {
  customerId?: string | null;
  enquiryId?: string | null;
  emailId?: string | null;
  actorEmail?: string | null;
  activityType: string;
  title: string;
  detail?: string | null;
  createdAt?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const createdAt = input.createdAt || new Date().toISOString();
  db.prepare(
    `INSERT INTO crm_activities (id, customer_id, enquiry_id, email_id, actor_email, activity_type, title, detail, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.customerId || null,
    input.enquiryId || null,
    input.emailId || null,
    input.actorEmail || null,
    input.activityType,
    input.title.slice(0, 200),
    input.detail ? input.detail.slice(0, 2000) : null,
    createdAt
  );
  return { id, changed: true };
}

export function upsertCustomerFromInteraction(input: {
  email: string;
  fullName?: string;
  phone?: string;
  companyName?: string;
  country?: string;
  clientType?: string;
  subject?: string;
  details?: string;
  status?: EnquiryStatus;
  interactionAt?: string;
}): string {
  const db = getDb();
  const email = input.email.trim().toLowerCase();
  if (!email || !email.includes("@")) return "";

  const now = new Date().toISOString();
  const interactionAt = normalizeReceivedIso(input.interactionAt, now);
  const existing = db.prepare("SELECT * FROM customers WHERE email = ?").get(email) as
    | Record<string, string | number | null>
    | undefined;

  if (!existing) {
    const id = crypto.randomUUID();
    db.prepare(
      `INSERT INTO customers (
        id, email, full_name, phone, company_name, country, client_type,
        latest_subject, latest_details, status, first_contact_at, last_interaction_at,
        total_messages, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    ).run(
      id,
      email,
      (input.fullName || email.split("@")[0] || "Client").trim().slice(0, 140),
      (input.phone || "").trim().slice(0, 48) || null,
      (input.companyName || "").trim().slice(0, 140) || null,
      (input.country || "").trim().slice(0, 80) || null,
      (input.clientType || "Prospect").trim().slice(0, 60),
      (input.subject || "").trim().slice(0, 220) || null,
      (input.details || "").trim().slice(0, 2000) || null,
      input.status || "New",
      interactionAt,
      interactionAt,
      now,
      now
    );
    return id;
  }

  const firstAt =
    existing.first_contact_at && String(existing.first_contact_at) < interactionAt
      ? String(existing.first_contact_at)
      : interactionAt;
  const lastAt =
    existing.last_interaction_at && String(existing.last_interaction_at) > interactionAt
      ? String(existing.last_interaction_at)
      : interactionAt;

  const isMoreRecent = !existing.last_interaction_at || interactionAt >= String(existing.last_interaction_at);

  db.prepare(
    `UPDATE customers SET
      full_name = CASE WHEN ? != '' AND (? = full_name OR full_name = '' OR instr(full_name, '@') > 0) THEN ? ELSE COALESCE(NULLIF(full_name, ''), ?) END,
      phone = COALESCE(NULLIF(?, ''), phone),
      company_name = COALESCE(NULLIF(?, ''), company_name),
      country = COALESCE(NULLIF(?, ''), country),
      client_type = COALESCE(NULLIF(?, ''), client_type),
      latest_subject = CASE WHEN ? = 1 AND ? != '' THEN ? ELSE latest_subject END,
      latest_details = CASE WHEN ? = 1 AND ? != '' THEN ? ELSE latest_details END,
      first_contact_at = ?,
      last_interaction_at = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    (input.fullName || "").trim(),
    (input.fullName || "").trim(),
    (input.fullName || "").trim().slice(0, 140),
    (input.fullName || email).trim().slice(0, 140),
    (input.phone || "").trim().slice(0, 48),
    (input.companyName || "").trim().slice(0, 140),
    (input.country || "").trim().slice(0, 80),
    (input.clientType || "").trim().slice(0, 60),
    isMoreRecent ? 1 : 0,
    (input.subject || "").trim(),
    (input.subject || "").trim().slice(0, 220),
    isMoreRecent ? 1 : 0,
    (input.details || "").trim(),
    (input.details || "").trim().slice(0, 2000),
    firstAt,
    lastAt,
    now,
    String(existing.id)
  );

  recomputeCustomerMessageCount(String(existing.id), email);
  return String(existing.id);
}

export function recomputeCustomerMessageCount(customerId: string, email: string) {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const enqCount = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE lower(email) = ?").get(normalized) as { c: number }
  ).c;
  const emailCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM crm_emails WHERE is_deleted = 0 AND (lower(sender_email) = ? OR lower(recipient_email) = ?)")
      .get(normalized, normalized) as { c: number }
  ).c;
  const total = Math.max(enqCount, emailCount) || 1;
  db.prepare("UPDATE customers SET total_messages = ? WHERE id = ?").run(total, customerId);
}

export function syncEnquiryToCrmEmail(enquiryRow: {
  id: string;
  reference_code: string;
  kind?: string | null;
  full_name: string;
  organization_name?: string | null;
  email: string;
  phone_country_code?: string | null;
  phone_number?: string | null;
  country?: string | null;
  client_type?: string | null;
  required_service?: string | null;
  project_title: string;
  project_description: string;
  estimated_budget?: string | null;
  expected_timeline?: string | null;
  preferred_channel?: string | null;
  attachment_id?: string | null;
  status?: string | null;
  source_path?: string | null;
  created_at: string;
  is_read?: number | null;
  is_starred?: number | null;
  is_important?: number | null;
  is_archived?: number | null;
  category?: string | null;
}): { emailId: string; customerId: string; isDuplicate: boolean } {
  const db = getDb();
  const now = new Date().toISOString();
  const receivedAt = normalizeReceivedIso(enquiryRow.created_at, now);
  const senderEmail = enquiryRow.email.trim().toLowerCase();
  const phone = [enquiryRow.phone_country_code, enquiryRow.phone_number].filter(Boolean).join(" ").trim();

  const customerId = upsertCustomerFromInteraction({
    email: senderEmail,
    fullName: enquiryRow.full_name,
    phone,
    companyName: enquiryRow.organization_name || "",
    country: enquiryRow.country || "",
    clientType: enquiryRow.client_type || "Client",
    subject: enquiryRow.project_title,
    details: enquiryRow.project_description,
    status: (enquiryRow.status as EnquiryStatus) || "New",
    interactionAt: receivedAt,
  });

  const dupRow = db
    .prepare(
      `SELECT id FROM enquiries
       WHERE id != ? AND lower(email) = ? AND lower(project_title) = lower(?)
       ORDER BY created_at ASC LIMIT 1`
    )
    .get(enquiryRow.id, senderEmail, enquiryRow.project_title) as { id: string } | undefined;
  const isDuplicate = Boolean(dupRow);

  const category =
    (enquiryRow.category as EmailCategory | undefined) ||
    classifyEmailCategory({
      kind: enquiryRow.kind || "",
      subject: enquiryRow.project_title,
      body: enquiryRow.project_description,
      requiredService: enquiryRow.required_service || "",
      sourcePath: enquiryRow.source_path || "",
    });
  const priority = detectEmailPriority({
    subject: enquiryRow.project_title,
    body: enquiryRow.project_description,
    clientType: enquiryRow.client_type || "",
    estimatedBudget: enquiryRow.estimated_budget || "",
  });

  const existing = db
    .prepare("SELECT id FROM crm_emails WHERE source = 'website_form' AND external_id = ?")
    .get(enquiryRow.id) as { id: string } | undefined;

  const fullBody = [
    enquiryRow.project_description,
    "",
    "--- Submission Details ---",
    `Reference: ${enquiryRow.reference_code}`,
    `Type: ${enquiryRow.kind || "Project"} (${enquiryRow.client_type || "Client"})`,
    enquiryRow.organization_name ? `Company: ${enquiryRow.organization_name}` : null,
    phone ? `Phone: ${phone}` : null,
    enquiryRow.country ? `Country: ${enquiryRow.country}` : null,
    enquiryRow.required_service ? `Service: ${enquiryRow.required_service}` : null,
    enquiryRow.estimated_budget ? `Estimated Budget: ${enquiryRow.estimated_budget}` : null,
    enquiryRow.expected_timeline ? `Expected Timeline: ${enquiryRow.expected_timeline}` : null,
    enquiryRow.preferred_channel ? `Preferred Channel: ${enquiryRow.preferred_channel}` : null,
    enquiryRow.source_path ? `Source Page: ${enquiryRow.source_path}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const preview = enquiryRow.project_description.replace(/\s+/g, " ").trim().slice(0, 240);
  let attachmentNames: string[] = [];
  if (enquiryRow.attachment_id) {
    const fileRow = db
      .prepare("SELECT original_name FROM uploaded_files WHERE id = ?")
      .get(enquiryRow.attachment_id) as { original_name: string } | undefined;
    if (fileRow?.original_name) attachmentNames = [fileRow.original_name];
  }

  if (existing) {
    recomputeCustomerMessageCount(customerId, senderEmail);
    return { emailId: existing.id, customerId, isDuplicate };
  }

  const emailId = crypto.randomUUID();
  const messageId = `<${enquiryRow.reference_code.toLowerCase()}@karviontechnologies.in>`;

  db.prepare(
    `INSERT INTO crm_emails (
      id, source, external_id, imap_uid, message_id, sender_name, sender_email, reply_to_email,
      recipient_email, subject, preview, body_text, body_html_safe, category, priority,
      is_read, is_starred, is_important, is_archived, is_deleted,
      has_attachment, attachment_names_json, attachment_id, reference_code, enquiry_id, customer_id,
      is_duplicate, received_at, created_at, updated_at
    ) VALUES (?, 'website_form', ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    emailId,
    enquiryRow.id,
    messageId,
    enquiryRow.full_name,
    senderEmail,
    senderEmail,
    "admin@karviontechnologies.in",
    `[${enquiryRow.reference_code}] ${enquiryRow.project_title}`,
    preview,
    fullBody,
    category,
    priority,
    enquiryRow.is_read ? 1 : 0,
    enquiryRow.is_starred ? 1 : 0,
    enquiryRow.is_important || priority === "Urgent" ? 1 : 0,
    enquiryRow.is_archived ? 1 : 0,
    enquiryRow.attachment_id ? 1 : 0,
    JSON.stringify(attachmentNames),
    enquiryRow.attachment_id || null,
    enquiryRow.reference_code,
    enquiryRow.id,
    customerId || null,
    isDuplicate ? 1 : 0,
    receivedAt,
    now,
    now
  );

  if (isDuplicate && dupRow?.id) {
    db.prepare("UPDATE enquiries SET duplicate_of = ? WHERE id = ? AND duplicate_of IS NULL").run(dupRow.id, enquiryRow.id);
  }

  recomputeCustomerMessageCount(customerId, senderEmail);
  return { emailId, customerId, isDuplicate };
}

const CLIENT_INBOX_SCOPE = `is_deleted = 0
  AND source IN ('website_form', 'imap_inbox')
  AND NOT (
    source = 'imap_inbox' AND (
      lower(sender_email) IN ('admin@karviontechnologies.in', 'noreply@karviontechnologies.in', 'no-reply@karviontechnologies.in')
      OR lower(sender_email) LIKE 'mailer-daemon%'
      OR lower(sender_email) LIKE 'postmaster%'
      OR lower(sender_email) LIKE 'noreply%'
      OR lower(sender_email) LIKE 'no-reply%'
      OR lower(sender_email) LIKE 'donotreply%'
      OR lower(subject) LIKE 'enquiry received (%'
      OR lower(subject) LIKE 'quotation request received (%'
      OR lower(subject) LIKE 'consultation request received (%'
      OR lower(subject) LIKE 'support ticket opened (%'
      OR lower(subject) LIKE '[new enquiry %'
      OR lower(subject) LIKE '[new support ticket %'
      OR lower(subject) LIKE 'smtp html delivery verification%'
      OR lower(subject) LIKE 'undelivered mail%'
      OR lower(subject) LIKE 'delivery status notification%'
      OR lower(subject) LIKE 'automatic reply:%'
    )
  )`;

export function isAutomatedOrSystemEmail(msg: {
  fromEmail?: string | null;
  subject?: string | null;
  autoSubmitted?: string | null;
}): boolean {
  const from = (msg.fromEmail || "").trim().toLowerCase();
  const subj = (msg.subject || "").trim().toLowerCase();
  const autoSub = (msg.autoSubmitted || "").trim().toLowerCase();
  const ownAdmin = (process.env.ADMIN_NOTIFICATION_EMAIL || "admin@karviontechnologies.in").trim().toLowerCase();
  const smtpUser = (process.env.SMTP_USER || "").trim().toLowerCase();
  const imapUser = (process.env.IMAP_USER || "").trim().toLowerCase();

  if (autoSub && autoSub !== "no") return true;
  if (!from) return true;
  if (
    from === "admin@karviontechnologies.in" ||
    from === ownAdmin ||
    (smtpUser && from === smtpUser) ||
    (imapUser && from === imapUser)
  ) {
    return true;
  }
  if (/^(noreply|no-reply|donotreply|do-not-reply|mailer-daemon|postmaster|bounce|autoresponder|notifications?)@/.test(from)) {
    return true;
  }
  if (
    /^(enquiry received \(|quotation request received \(|consultation request received \(|support ticket opened \(|\[new enquiry |\[new support ticket |smtp html delivery verification|undelivered mail|delivery status notification|mail delivery failed|automatic reply:|auto:)/i.test(
      subj
    )
  ) {
    return true;
  }
  return false;
}

export function syncSupportTicketToCrmEmail(
  ticketRow: {
    id: string;
    ticket_number: string;
    requester_name: string;
    requester_email: string;
    category: string;
    priority: string;
    status: string;
    subject: string;
    created_at: string;
  },
  messageText: string
): { emailId: string; customerId: string } {
  const db = getDb();
  const now = new Date().toISOString();
  const receivedAt = normalizeReceivedIso(ticketRow.created_at, now);
  const senderEmail = ticketRow.requester_email.trim().toLowerCase();

  const customerId = upsertCustomerFromInteraction({
    email: senderEmail,
    fullName: ticketRow.requester_name,
    clientType: "Support Client",
    subject: `[${ticketRow.ticket_number}] ${ticketRow.subject}`,
    details: messageText,
    interactionAt: receivedAt,
  });

  const existing = db
    .prepare("SELECT id FROM crm_emails WHERE source = 'support_ticket' AND external_id = ?")
    .get(ticketRow.id) as { id: string } | undefined;
  if (existing) {
    return { emailId: existing.id, customerId };
  }

  const emailId = crypto.randomUUID();
  const messageId = `<${ticketRow.ticket_number.toLowerCase()}@karviontechnologies.in>`;
  const fullBody = [
    messageText,
    "",
    "--- Support Ticket Details ---",
    `Ticket Number: ${ticketRow.ticket_number}`,
    `Support Category: ${ticketRow.category}`,
    `Priority: ${ticketRow.priority}`,
    `Status: ${ticketRow.status}`,
    "Source Page: /support/",
  ].join("\n");
  const preview = messageText.replace(/\s+/g, " ").trim().slice(0, 240);
  const prio =
    ticketRow.priority === "Urgent"
      ? "Urgent"
      : ticketRow.priority === "High"
        ? "High"
        : "Normal";

  db.prepare(
    `INSERT INTO crm_emails (
      id, source, external_id, imap_uid, message_id, sender_name, sender_email, reply_to_email,
      recipient_email, subject, preview, body_text, body_html_safe, category, priority,
      is_read, is_starred, is_important, is_archived, is_deleted,
      has_attachment, attachment_names_json, attachment_id, reference_code, enquiry_id, customer_id,
      is_duplicate, received_at, created_at, updated_at
    ) VALUES (?, 'support_ticket', ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'Support Request', ?, 0, 0, ?, 0, 0, 0, '[]', NULL, ?, NULL, ?, 0, ?, ?, ?)`
  ).run(
    emailId,
    ticketRow.id,
    messageId,
    ticketRow.requester_name,
    senderEmail,
    senderEmail,
    "admin@karviontechnologies.in",
    `[${ticketRow.ticket_number}] ${ticketRow.subject}`,
    preview,
    fullBody,
    prio,
    prio === "Urgent" ? 1 : 0,
    ticketRow.ticket_number,
    customerId || null,
    receivedAt,
    now,
    now
  );

  recomputeCustomerMessageCount(customerId, senderEmail);
  return { emailId, customerId };
}

export function upsertImapMessageToCrmEmail(msg: {
  uid: number;
  messageId?: string | null;
  fromName: string;
  fromEmail: string;
  replyToEmail: string;
  toEmail?: string;
  subject: string;
  date: string;
  receivedAtIso?: string;
  preview: string;
  bodyText: string;
  bodyHtml?: string | null;
  seen: boolean;
  referenceCode: string | null;
  hasAttachment?: boolean;
  attachmentNames?: string[];
  headerPriority?: string;
  autoSubmitted?: string;
}): { id: string; changed: boolean; ticketId?: string } | null {
  if (isAutomatedOrSystemEmail({ fromEmail: msg.fromEmail, subject: msg.subject, autoSubmitted: msg.autoSubmitted })) {
    return null;
  }

  const db = getDb();
  const now = new Date().toISOString();
  const receivedAt = normalizeReceivedIso(msg.receivedAtIso || msg.date, now);
  const senderEmail = (msg.replyToEmail || msg.fromEmail || "").trim().toLowerCase();
  const cleanBody = (msg.bodyText || msg.preview || "").trim();

  // Route replies referencing an existing support ticket (KT-TKT-...) directly to Support Tickets
  if (msg.referenceCode && msg.referenceCode.toUpperCase().startsWith("KT-TKT-")) {
    const tkt = db
      .prepare("SELECT id, ticket_number, status FROM support_tickets WHERE upper(ticket_number) = upper(?) LIMIT 1")
      .get(msg.referenceCode) as { id: string; ticket_number: string; status: string } | undefined;
    if (tkt) {
      const msgRowId = `imap-tkt-${msg.uid}`;
      const alreadySynced = db.prepare("SELECT id FROM ticket_messages WHERE id = ?").get(msgRowId);
      if (!alreadySynced) {
        const replyText = cleanBody || msg.subject || "(Email reply)";
        db.prepare(
          "INSERT INTO ticket_messages (id, ticket_id, sender_type, sender_name, message_text, created_at) VALUES (?, ?, 'CLIENT', ?, ?, ?)"
        ).run(msgRowId, tkt.id, msg.fromName || senderEmail || "Client", replyText.slice(0, 5000), receivedAt);
        const nextStatus = tkt.status === "Waiting on Client" ? "In Progress" : tkt.status;
        db.prepare("UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?").run(nextStatus, now, tkt.id);
        return { id: msgRowId, changed: true, ticketId: tkt.id };
      }
      return { id: msgRowId, changed: false, ticketId: tkt.id };
    }
  }

  const externalId = `uid:${msg.uid}`;
  const messageId = (msg.messageId || `<imap-uid-${msg.uid}@karviontechnologies.in>`).trim().slice(0, 240);

  let linkedEnquiryId: string | null = null;
  if (msg.referenceCode) {
    const enq = db
      .prepare("SELECT id FROM enquiries WHERE reference_code = ? LIMIT 1")
      .get(msg.referenceCode) as { id: string } | undefined;
    if (enq) linkedEnquiryId = enq.id;
  }

  const customerId = senderEmail
    ? upsertCustomerFromInteraction({
        email: senderEmail,
        fullName: msg.fromName,
        subject: msg.subject,
        details: msg.bodyText || msg.preview,
        interactionAt: receivedAt,
      })
    : "";

  const category = classifyEmailCategory({
    subject: msg.subject,
    body: msg.bodyText || msg.preview,
  });
  const priority = detectEmailPriority({
    subject: msg.subject,
    body: msg.bodyText || msg.preview,
    headerPriority: msg.headerPriority,
  });

  const htmlSafe = sanitizeEmailHtml(msg.bodyHtml);
  const attachNames = msg.attachmentNames || [];
  const hasAttach = Boolean(msg.hasAttachment || attachNames.length > 0);
  const cleanPreview = (msg.preview || cleanBody.replace(/\s+/g, " ")).trim().slice(0, 260);

  const existing = db
    .prepare("SELECT id, body_text, body_html_safe, is_read FROM crm_emails WHERE source = 'imap_inbox' AND external_id = ?")
    .get(externalId) as
    | { id: string; body_text: string; body_html_safe: string | null; is_read: number }
    | undefined;

  if (existing) {
    // Only enrich body/attachments if we fetched richer content; NEVER overwrite received_at or admin read/star/archive states
    if (cleanBody.length > (existing.body_text || "").length || (!existing.body_html_safe && htmlSafe)) {
      db.prepare(
        `UPDATE crm_emails SET
          body_text = CASE WHEN length(?) > length(body_text) THEN ? ELSE body_text END,
          body_html_safe = COALESCE(body_html_safe, ?),
          preview = CASE WHEN length(?) > length(preview) THEN ? ELSE preview END,
          has_attachment = CASE WHEN ? = 1 THEN 1 ELSE has_attachment END,
          attachment_names_json = CASE WHEN length(?) > 2 THEN ? ELSE attachment_names_json END,
          enquiry_id = COALESCE(enquiry_id, ?),
          customer_id = COALESCE(customer_id, ?),
          updated_at = ?
         WHERE id = ?`
      ).run(
        cleanBody,
        cleanBody,
        htmlSafe,
        cleanPreview,
        cleanPreview,
        hasAttach ? 1 : 0,
        JSON.stringify(attachNames),
        JSON.stringify(attachNames),
        linkedEnquiryId,
        customerId || null,
        now,
        existing.id
      );
      return { id: existing.id, changed: true };
    }
    return { id: existing.id, changed: false };
  }

  // Check for duplicate inbound message from same sender & normalized subject
  const dup = senderEmail
    ? (db
        .prepare(
          `SELECT id FROM crm_emails WHERE lower(sender_email) = ? AND lower(subject) = lower(?) AND is_deleted = 0 LIMIT 1`
        )
        .get(senderEmail, msg.subject) as { id: string } | undefined)
    : undefined;

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO crm_emails (
      id, source, external_id, imap_uid, message_id, sender_name, sender_email, reply_to_email,
      recipient_email, subject, preview, body_text, body_html_safe, category, priority,
      is_read, is_starred, is_important, is_archived, is_deleted,
      has_attachment, attachment_names_json, attachment_id, reference_code, enquiry_id, customer_id,
      is_duplicate, received_at, created_at, updated_at
    ) VALUES (?, 'imap_inbox', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0, 0, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source, external_id) DO NOTHING`
  ).run(
    id,
    externalId,
    msg.uid,
    messageId,
    msg.fromName || senderEmail || "Unknown Sender",
    senderEmail,
    (msg.replyToEmail || senderEmail).toLowerCase(),
    (msg.toEmail || "admin@karviontechnologies.in").toLowerCase(),
    msg.subject || "(No Subject)",
    cleanPreview,
    cleanBody || "(Empty message body)",
    htmlSafe,
    category,
    priority,
    msg.seen ? 1 : 0,
    priority === "Urgent" ? 1 : 0,
    hasAttach ? 1 : 0,
    JSON.stringify(attachNames),
    msg.referenceCode,
    linkedEnquiryId,
    customerId || null,
    dup ? 1 : 0,
    receivedAt,
    now,
    now
  );

  if (customerId) {
    recomputeCustomerMessageCount(customerId, senderEmail);
    recordCrmActivity({
      customerId,
      enquiryId: linkedEnquiryId,
      emailId: id,
      actorEmail: senderEmail,
      activityType: "EMAIL_RECEIVED",
      title: `Inbound email received: ${msg.subject.slice(0, 90)}`,
      detail: cleanPreview,
      createdAt: receivedAt,
    });
  }

  return { id, changed: true };
}

export function mapCrmEmailRow(r: Record<string, unknown>): CrmEmailRecord {
  let attachmentNames: string[] = [];
  try {
    attachmentNames = JSON.parse(String(r.attachment_names_json || "[]"));
  } catch {
    attachmentNames = [];
  }
  return {
    id: String(r.id),
    source: (r.source as CrmEmailRecord["source"]) || "website_form",
    externalId: String(r.external_id || ""),
    imapUid: r.imap_uid !== null && r.imap_uid !== undefined ? Number(r.imap_uid) : null,
    messageId: String(r.message_id || ""),
    senderName: String(r.sender_name || "Unknown Sender"),
    senderEmail: String(r.sender_email || ""),
    replyToEmail: String(r.reply_to_email || r.sender_email || ""),
    recipientEmail: String(r.recipient_email || "admin@karviontechnologies.in"),
    subject: String(r.subject || "(No Subject)"),
    preview: String(r.preview || ""),
    bodyText: String(r.body_text || ""),
    bodyHtmlSafe: r.body_html_safe ? String(r.body_html_safe) : null,
    category: (r.category as EmailCategory) || "Inquiry",
    priority: (r.priority as EmailPriority) || "Normal",
    isRead: Number(r.is_read) === 1,
    isStarred: Number(r.is_starred) === 1,
    isImportant: Number(r.is_important) === 1,
    isArchived: Number(r.is_archived) === 1,
    isDeleted: Number(r.is_deleted) === 1,
    hasAttachment: Number(r.has_attachment) === 1,
    attachmentNames,
    attachmentId: r.attachment_id ? String(r.attachment_id) : null,
    referenceCode: r.reference_code ? String(r.reference_code) : null,
    enquiryId: r.enquiry_id ? String(r.enquiry_id) : null,
    customerId: r.customer_id ? String(r.customer_id) : null,
    isDuplicate: Number(r.is_duplicate) === 1,
    receivedAt: String(r.received_at || r.created_at),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function ensureCrmSynced() {
  const db = getDb();
  const missing = db
    .prepare(
      `SELECT * FROM enquiries
       WHERE id NOT IN (SELECT external_id FROM crm_emails WHERE source = 'website_form')
       ORDER BY created_at ASC`
    )
    .all() as Array<{
    id: string;
    reference_code: string;
    kind: string;
    full_name: string;
    organization_name: string | null;
    email: string;
    phone_country_code: string | null;
    phone_number: string | null;
    country: string | null;
    client_type: string;
    required_service: string;
    project_title: string;
    project_description: string;
    estimated_budget: string | null;
    expected_timeline: string | null;
    preferred_channel: string;
    attachment_id: string | null;
    status: string;
    source_path: string | null;
    created_at: string;
    is_read: number | null;
    is_starred: number | null;
    is_important: number | null;
    is_archived: number | null;
    category: string | null;
  }>;

  for (const row of missing) {
    syncEnquiryToCrmEmail(row);
  }
}

export function backfillExistingEnquiriesToCrm() {
  ensureCrmSynced();
}

export function recordOutboundEmailToCrm(input: {
  toEmail: string;
  recipientName?: string;
  subject: string;
  message: string;
  enquiryId?: string | null;
  referenceCode?: string | null;
  actorEmail: string;
  messageId?: string | null;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const toLower = input.toEmail.trim().toLowerCase();
  const customerId = upsertCustomerFromInteraction({
    email: toLower,
    fullName: input.recipientName || toLower,
    subject: input.subject,
    details: input.message,
    interactionAt: now,
  });
  const id = crypto.randomUUID();
  const msgId = (input.messageId || `<outbound-${id.slice(0, 8)}@karviontechnologies.in>`).slice(0, 240);
  db.prepare(
    `INSERT INTO crm_emails (
      id, source, external_id, imap_uid, message_id, sender_name, sender_email, reply_to_email,
      recipient_email, subject, preview, body_text, body_html_safe, category, priority,
      is_read, is_starred, is_important, is_archived, is_deleted,
      has_attachment, attachment_names_json, attachment_id, reference_code, enquiry_id, customer_id,
      is_duplicate, received_at, created_at, updated_at
    ) VALUES (?, 'outbound_reply', ?, NULL, ?, 'Karvion Technologies', ?, ?, ?, ?, ?, ?, NULL, 'Inquiry', 'Normal', 1, 0, 0, 0, 0, 0, '[]', NULL, ?, ?, ?, 0, ?, ?, ?)`
  ).run(
    id,
    id,
    msgId,
    input.actorEmail.toLowerCase(),
    "admin@karviontechnologies.in",
    toLower,
    input.subject,
    input.message.replace(/\s+/g, " ").trim().slice(0, 240),
    input.message,
    input.referenceCode || null,
    input.enquiryId || null,
    customerId || null,
    now,
    now,
    now
  );
  recomputeCustomerMessageCount(customerId, toLower);
  recordCrmActivity({
    customerId: customerId || null,
    enquiryId: input.enquiryId || null,
    emailId: id,
    actorEmail: input.actorEmail,
    activityType: "EMAIL_REPLIED",
    title: `Sent email reply to ${toLower}`,
    detail: `Subject: ${input.subject} — ${input.message.slice(0, 220)}`,
    createdAt: now,
  });
  return { id, changed: true };
}

export function listCrmEmails(params: {
  filter?: string;
  source?: string;
  category?: string;
  datePreset?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: "newest" | "oldest";
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  ensureCrmSynced();
  const db = getDb();
  const filter = params.filter || "all";
  const source = params.source || "all";
  const category = params.category || "All";
  const datePreset = params.datePreset || "all";
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Number(params.page || 1));
  const pageSize = Math.min(100, Math.max(10, Number(params.pageSize || 30)));

  const where: string[] = [];
  const args: Array<string | number> = [];

  if (source === "outbound_reply") {
    where.push("is_deleted = 0 AND source = 'outbound_reply'");
  } else {
    where.push(CLIENT_INBOX_SCOPE);
    if (source === "imap_inbox") where.push("source = 'imap_inbox'");
    else if (source === "website_form") where.push("source = 'website_form'");
  }

  if (filter === "archived") {
    where.push("is_archived = 1");
  } else {
    where.push("is_archived = 0");
    if (filter === "unread") where.push("is_read = 0");
    else if (filter === "read") where.push("is_read = 1");
    else if (filter === "starred") where.push("is_starred = 1");
    else if (filter === "important") where.push("(is_important = 1 OR priority IN ('High','Urgent'))");
  }

  if (category && category !== "All") {
    where.push("category = ?");
    args.push(category);
  }

  const effectivePreset =
    filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : datePreset;
  const bounds = getIstPeriodBounds(effectivePreset, params.dateFrom, params.dateTo);
  if (bounds.startIso) {
    where.push("datetime(received_at) >= datetime(?)");
    args.push(bounds.startIso);
  }
  if (bounds.endIso) {
    where.push("datetime(received_at) <= datetime(?)");
    args.push(bounds.endIso);
  }

  if (params.q && params.q.trim()) {
    const like = `%${params.q.trim().toLowerCase()}%`;
    where.push(
      "(lower(sender_name) LIKE ? OR lower(sender_email) LIKE ? OR lower(subject) LIKE ? OR lower(body_text) LIKE ? OR lower(COALESCE(reference_code,'')) LIKE ?)"
    );
    args.push(like, like, like, like, like);
  }

  const whereSql = where.join(" AND ");
  const totalRow = db.prepare(`SELECT COUNT(*) as c FROM crm_emails WHERE ${whereSql}`).get(...args) as { c: number };
  const total = totalRow.c;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;

  const orderDir = sort === "oldest" ? "ASC" : "DESC";
  const rows = db
    .prepare(
      `SELECT * FROM crm_emails WHERE ${whereSql} ORDER BY datetime(received_at) ${orderDir}, created_at ${orderDir} LIMIT ? OFFSET ?`
    )
    .all(...args, pageSize, offset) as Array<Record<string, unknown>>;

  const countRow = db
    .prepare(
      `SELECT
        SUM(CASE WHEN is_archived = 0 THEN 1 ELSE 0 END) as all_active,
        SUM(CASE WHEN is_archived = 0 AND is_read = 0 THEN 1 ELSE 0 END) as unread,
        SUM(CASE WHEN is_archived = 0 AND is_read = 1 THEN 1 ELSE 0 END) as read_count,
        SUM(CASE WHEN is_archived = 0 AND is_starred = 1 THEN 1 ELSE 0 END) as starred,
        SUM(CASE WHEN is_archived = 0 AND (is_important = 1 OR priority IN ('High','Urgent')) THEN 1 ELSE 0 END) as important,
        SUM(CASE WHEN is_archived = 1 THEN 1 ELSE 0 END) as archived
       FROM crm_emails WHERE ${CLIENT_INBOX_SCOPE}`
    )
    .get() as Record<string, number | null>;

  const catRows = db
    .prepare(
      `SELECT category, COUNT(*) as c FROM crm_emails WHERE ${CLIENT_INBOX_SCOPE} AND is_archived = 0 GROUP BY category`
    )
    .all() as Array<{ category: string; c: number }>;

  const byCategory: Record<string, number> = {
    Inquiry: 0,
    "Support Request": 0,
    "Business Proposal": 0,
    General: 0,
  };
  for (const cr of catRows) {
    byCategory[cr.category] = cr.c;
  }

  const sourceRow = db
    .prepare(
      `SELECT
        SUM(CASE WHEN source = 'imap_inbox' AND is_archived = 0 THEN 1 ELSE 0 END) as imap_inbox,
        SUM(CASE WHEN source = 'website_form' AND is_archived = 0 THEN 1 ELSE 0 END) as website_form
       FROM crm_emails WHERE ${CLIENT_INBOX_SCOPE}`
    )
    .get() as Record<string, number | null>;

  const sentRow = db
    .prepare("SELECT COUNT(*) as c FROM crm_emails WHERE is_deleted = 0 AND source = 'outbound_reply'")
    .get() as { c: number };

  return {
    items: rows.map(mapCrmEmailRow),
    total,
    page: safePage,
    pageSize,
    totalPages,
    counts: {
      all: Number(countRow?.all_active || 0),
      unread: Number(countRow?.unread || 0),
      read: Number(countRow?.read_count || 0),
      starred: Number(countRow?.starred || 0),
      important: Number(countRow?.important || 0),
      archived: Number(countRow?.archived || 0),
      byCategory,
      bySource: {
        all: Number(countRow?.all_active || 0),
        imap_inbox: Number(sourceRow?.imap_inbox || 0),
        website_form: Number(sourceRow?.website_form || 0),
        outbound_reply: Number(sentRow?.c || 0),
      },
    },
  };
}

export function getCrmEmailById(id: string): CrmEmailRecord | null {
  const row = getDb().prepare("SELECT * FROM crm_emails WHERE id = ? AND is_deleted = 0").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapCrmEmailRow(row) : null;
}

export function mutateCrmEmailAction(input: {
  ids: string[];
  action:
    | "markRead"
    | "markUnread"
    | "star"
    | "unstar"
    | "important"
    | "unimportant"
    | "archive"
    | "unarchive"
    | "delete"
    | "setCategory";
  category?: EmailCategory;
  actorEmail: string;
}) {
  const db = getDb();
  const ids = input.ids.filter(Boolean).slice(0, 100);
  if (ids.length === 0) return { updated: 0 };
  const now = new Date().toISOString();

  db.exec("BEGIN;");
  try {
    let updated = 0;
    for (const id of ids) {
      const row = db
        .prepare("SELECT id, enquiry_id, customer_id, subject, is_read FROM crm_emails WHERE id = ? AND is_deleted = 0")
        .get(id) as
        | { id: string; enquiry_id: string | null; customer_id: string | null; subject: string; is_read: number }
        | undefined;
      if (!row) continue;

      let actType = "";
      let actTitle = "";
      if (input.action === "markRead") {
        db.prepare("UPDATE crm_emails SET is_read = 1, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_read = 1 WHERE id = ?").run(row.enquiry_id);
        if (row.is_read === 0) {
          actType = "EMAIL_OPENED";
          actTitle = `Message opened by ${input.actorEmail}`;
        }
      } else if (input.action === "markUnread") {
        db.prepare("UPDATE crm_emails SET is_read = 0, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_read = 0 WHERE id = ?").run(row.enquiry_id);
      } else if (input.action === "star") {
        db.prepare("UPDATE crm_emails SET is_starred = 1, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_starred = 1 WHERE id = ?").run(row.enquiry_id);
        actType = "STARRED";
        actTitle = "Message starred";
      } else if (input.action === "unstar") {
        db.prepare("UPDATE crm_emails SET is_starred = 0, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_starred = 0 WHERE id = ?").run(row.enquiry_id);
      } else if (input.action === "important") {
        db.prepare("UPDATE crm_emails SET is_important = 1, priority = 'High', updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_important = 1 WHERE id = ?").run(row.enquiry_id);
        actType = "MARKED_IMPORTANT";
        actTitle = "Marked as important / high priority";
      } else if (input.action === "unimportant") {
        db.prepare("UPDATE crm_emails SET is_important = 0, priority = 'Normal', updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_important = 0 WHERE id = ?").run(row.enquiry_id);
      } else if (input.action === "archive") {
        db.prepare("UPDATE crm_emails SET is_archived = 1, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_archived = 1 WHERE id = ?").run(row.enquiry_id);
        actType = "ARCHIVED";
        actTitle = "Message archived";
      } else if (input.action === "unarchive") {
        db.prepare("UPDATE crm_emails SET is_archived = 0, updated_at = ? WHERE id = ?").run(now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET is_archived = 0 WHERE id = ?").run(row.enquiry_id);
        actType = "RESTORED";
        actTitle = "Restored from archive";
      } else if (input.action === "delete") {
        db.prepare("UPDATE crm_emails SET is_deleted = 1, is_archived = 1, updated_at = ? WHERE id = ?").run(now, id);
        actType = "DELETED";
        actTitle = "Message deleted from inbox";
      } else if (input.action === "setCategory" && input.category) {
        db.prepare("UPDATE crm_emails SET category = ?, updated_at = ? WHERE id = ?").run(input.category, now, id);
        if (row.enquiry_id) db.prepare("UPDATE enquiries SET category = ? WHERE id = ?").run(input.category, row.enquiry_id);
        actType = "CATEGORIZED";
        actTitle = `Categorized as ${input.category}`;
      }

      if (actType) {
        recordCrmActivity({
          customerId: row.customer_id,
          enquiryId: row.enquiry_id,
          emailId: id,
          actorEmail: input.actorEmail,
          activityType: actType,
          title: actTitle,
          detail: row.subject,
        });
      }
      updated += 1;
    }
    db.exec("COMMIT;");
    return { updated };
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

export function listEnquiriesFiltered(params: {
  status?: string;
  category?: string;
  archived?: "active" | "archived" | "all";
  datePreset?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: "newest" | "oldest";
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  ensureCrmSynced();
  const db = getDb();
  const where: string[] = ["1=1"];
  const args: Array<string | number> = [];

  if (params.archived === "archived") where.push("COALESCE(is_archived, 0) = 1");
  else if (params.archived !== "all") where.push("COALESCE(is_archived, 0) = 0");

  if (params.status && params.status !== "All") {
    where.push("status = ?");
    args.push(params.status);
  }
  if (params.category && params.category !== "All") {
    where.push("COALESCE(category, 'Inquiry') = ?");
    args.push(params.category);
  }

  const bounds = getIstPeriodBounds(params.datePreset || "all", params.dateFrom, params.dateTo);
  if (bounds.startIso) {
    where.push("datetime(COALESCE(received_at, created_at)) >= datetime(?)");
    args.push(bounds.startIso);
  }
  if (bounds.endIso) {
    where.push("datetime(COALESCE(received_at, created_at)) <= datetime(?)");
    args.push(bounds.endIso);
  }

  if (params.q && params.q.trim()) {
    const like = `%${params.q.trim().toLowerCase()}%`;
    where.push(
      "(lower(reference_code) LIKE ? OR lower(full_name) LIKE ? OR lower(email) LIKE ? OR lower(COALESCE(organization_name,'')) LIKE ? OR lower(required_service) LIKE ? OR lower(project_title) LIKE ? OR lower(project_description) LIKE ?)"
    );
    args.push(like, like, like, like, like, like, like);
  }

  const whereSql = where.join(" AND ");
  const total = (db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE ${whereSql}`).get(...args) as { c: number }).c;
  const pageSize = Math.min(100, Math.max(10, Number(params.pageSize || 25)));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Number(params.page || 1)), totalPages);
  const offset = (page - 1) * pageSize;
  const orderDir = params.sort === "oldest" ? "ASC" : "DESC";

  const rows = db
    .prepare(
      `SELECT * FROM enquiries WHERE ${whereSql} ORDER BY datetime(COALESCE(received_at, created_at)) ${orderDir} LIMIT ? OFFSET ?`
    )
    .all(...args, pageSize, offset) as Array<Record<string, unknown>>;

  const enriched = rows.map((r) => {
    const id = String(r.id);
    const notes = db.prepare("SELECT * FROM enquiry_notes WHERE enquiry_id = ? ORDER BY created_at DESC").all(id);
    const activities = db
      .prepare("SELECT * FROM crm_activities WHERE enquiry_id = ? ORDER BY created_at DESC LIMIT 20")
      .all(id);
    let attachmentName: string | null = null;
    if (r.attachment_id) {
      const f = db
        .prepare("SELECT original_name FROM uploaded_files WHERE id = ?")
        .get(String(r.attachment_id)) as { original_name: string } | undefined;
      attachmentName = f?.original_name || null;
    }
    const cust = db
      .prepare("SELECT id, total_messages FROM customers WHERE email = ? LIMIT 1")
      .get(String(r.email || "").toLowerCase()) as { id: string; total_messages: number } | undefined;
    return {
      ...r,
      notes,
      activities,
      attachmentName,
      customerId: cust?.id || null,
      customerTotalMessages: cust?.total_messages || 1,
    };
  });

  return { items: enriched, total, page, pageSize, totalPages };
}

export function listCustomersFiltered(params: { status?: string; q?: string; page?: number; pageSize?: number }) {
  ensureCrmSynced();
  const db = getDb();
  const where: string[] = ["1=1"];
  const args: Array<string | number> = [];

  if (params.status && params.status !== "All") {
    where.push("status = ?");
    args.push(params.status);
  }
  if (params.q && params.q.trim()) {
    const like = `%${params.q.trim().toLowerCase()}%`;
    where.push(
      "(lower(full_name) LIKE ? OR lower(email) LIKE ? OR lower(COALESCE(company_name,'')) LIKE ? OR lower(COALESCE(phone,'')) LIKE ? OR lower(COALESCE(latest_subject,'')) LIKE ?)"
    );
    args.push(like, like, like, like, like);
  }

  const whereSql = where.join(" AND ");
  const total = (db.prepare(`SELECT COUNT(*) as c FROM customers WHERE ${whereSql}`).get(...args) as { c: number }).c;
  const pageSize = Math.min(100, Math.max(10, Number(params.pageSize || 30)));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Number(params.page || 1)), totalPages);
  const offset = (page - 1) * pageSize;

  const rows = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM enquiries e WHERE lower(e.email) = lower(c.email)) as enquiry_count,
        (SELECT COUNT(*) FROM crm_emails m WHERE m.is_deleted = 0 AND lower(m.sender_email) = lower(c.email)) as email_count
       FROM customers c WHERE ${whereSql} ORDER BY datetime(c.last_interaction_at) DESC LIMIT ? OFFSET ?`
    )
    .all(...args, pageSize, offset) as Array<Record<string, unknown>>;

  const items: CrmCustomerRecord[] = rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    fullName: String(r.full_name),
    phone: String(r.phone || ""),
    companyName: String(r.company_name || ""),
    country: String(r.country || ""),
    clientType: String(r.client_type || "Prospect"),
    latestSubject: String(r.latest_subject || ""),
    latestDetails: String(r.latest_details || ""),
    status: (r.status as EnquiryStatus) || "New",
    firstContactAt: String(r.first_contact_at),
    lastInteractionAt: String(r.last_interaction_at),
    totalMessages: Number(r.total_messages || 1),
    enquiryCount: Number(r.enquiry_count || 0),
    emailCount: Number(r.email_count || 0),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));

  return { items, total, page, pageSize, totalPages };
}

export function getCustomer360Profile(idOrEmail: string) {
  ensureCrmSynced();
  const db = getDb();
  const key = idOrEmail.trim().toLowerCase();
  const cust = db
    .prepare("SELECT * FROM customers WHERE id = ? OR lower(email) = ? LIMIT 1")
    .get(idOrEmail, key) as Record<string, unknown> | undefined;
  if (!cust) return null;

  const email = String(cust.email).toLowerCase();
  const enquiries = db
    .prepare("SELECT * FROM enquiries WHERE lower(email) = ? ORDER BY datetime(COALESCE(received_at, created_at)) DESC")
    .all(email) as Array<Record<string, unknown>>;
  const emails = (
    db
      .prepare(
        "SELECT * FROM crm_emails WHERE is_deleted = 0 AND source != 'support_ticket' AND (lower(sender_email) = ? OR lower(recipient_email) = ?) ORDER BY datetime(received_at) DESC"
      )
      .all(email, email) as Array<Record<string, unknown>>
  ).map(mapCrmEmailRow);
  const tickets = db
    .prepare("SELECT id, ticket_number, category, priority, status, subject, created_at, updated_at FROM support_tickets WHERE lower(requester_email) = ? ORDER BY created_at DESC")
    .all(email) as Array<Record<string, unknown>>;
  const customerNotes = db
    .prepare("SELECT * FROM customer_notes WHERE customer_id = ? ORDER BY created_at DESC")
    .all(String(cust.id)) as Array<Record<string, unknown>>;
  const enquiryNotes = enquiries.flatMap((e) =>
    (db.prepare("SELECT * FROM enquiry_notes WHERE enquiry_id = ? ORDER BY created_at DESC").all(String(e.id)) as Array<Record<string, unknown>>).map(
      (n) => ({ ...n, reference_code: e.reference_code })
    )
  );
  const activities = (
    db
      .prepare(
        `SELECT * FROM crm_activities
         WHERE customer_id = ? OR enquiry_id IN (SELECT id FROM enquiries WHERE lower(email) = ?)
         ORDER BY datetime(created_at) DESC LIMIT 80`
      )
      .all(String(cust.id), email) as Array<Record<string, unknown>>
  ).map(
    (a): CrmActivityRecord => ({
      id: String(a.id),
      customerId: a.customer_id ? String(a.customer_id) : null,
      enquiryId: a.enquiry_id ? String(a.enquiry_id) : null,
      emailId: a.email_id ? String(a.email_id) : null,
      actorEmail: a.actor_email ? String(a.actor_email) : null,
      activityType: String(a.activity_type),
      title: String(a.title),
      detail: a.detail ? String(a.detail) : null,
      createdAt: String(a.created_at),
    })
  );

  return {
    customer: {
      id: String(cust.id),
      email: String(cust.email),
      fullName: String(cust.full_name),
      phone: String(cust.phone || ""),
      companyName: String(cust.company_name || ""),
      country: String(cust.country || ""),
      clientType: String(cust.client_type || "Prospect"),
      latestSubject: String(cust.latest_subject || ""),
      latestDetails: String(cust.latest_details || ""),
      status: (cust.status as EnquiryStatus) || "New",
      firstContactAt: String(cust.first_contact_at),
      lastInteractionAt: String(cust.last_interaction_at),
      totalMessages: Number(cust.total_messages || 1),
      enquiryCount: enquiries.length,
      emailCount: emails.length,
      createdAt: String(cust.created_at),
      updatedAt: String(cust.updated_at),
    } satisfies CrmCustomerRecord,
    enquiries,
    emails,
    tickets,
    customerNotes,
    enquiryNotes,
    activities,
  };
}

export function updateCustomerRecord(input: {
  customerId: string;
  status?: EnquiryStatus;
  phone?: string;
  companyName?: string;
  noteText?: string;
  actorEmail: string;
}) {
  const db = getDb();
  const cust = db.prepare("SELECT * FROM customers WHERE id = ?").get(input.customerId) as
    | Record<string, unknown>
    | undefined;
  if (!cust) return false;

  const now = new Date().toISOString();
  if (input.status) {
    db.prepare("UPDATE customers SET status = ?, updated_at = ? WHERE id = ?").run(input.status, now, input.customerId);
    // Keep latest active enquiry status aligned when appropriate
    db.prepare(
      `UPDATE enquiries SET status = ?, updated_at = ?
       WHERE id = (SELECT id FROM enquiries WHERE lower(email) = ? ORDER BY datetime(COALESCE(received_at, created_at)) DESC LIMIT 1)`
    ).run(input.status, now, String(cust.email).toLowerCase());
    recordCrmActivity({
      customerId: input.customerId,
      actorEmail: input.actorEmail,
      activityType: "STATUS_CHANGED",
      title: `Customer lead status changed to ${input.status}`,
      detail: `Previous status: ${String(cust.status || "New")}`,
    });
  }
  if (input.phone !== undefined || input.companyName !== undefined) {
    db.prepare(
      "UPDATE customers SET phone = COALESCE(?, phone), company_name = COALESCE(?, company_name), updated_at = ? WHERE id = ?"
    ).run(input.phone ?? null, input.companyName ?? null, now, input.customerId);
  }
  if (input.noteText && input.noteText.trim()) {
    db.prepare(
      "INSERT INTO customer_notes (id, customer_id, author_email, note_text, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(crypto.randomUUID(), input.customerId, input.actorEmail, input.noteText.trim(), now);
    recordCrmActivity({
      customerId: input.customerId,
      actorEmail: input.actorEmail,
      activityType: "NOTE_ADDED",
      title: "Internal customer note added",
      detail: input.noteText.trim(),
    });
  }
  return true;
}

export function getCrmAnalytics(): CrmAnalyticsSummary {
  ensureCrmSynced();
  const db = getDb();
  const todayBounds = getIstPeriodBounds("today");
  const weekBounds = getIstPeriodBounds("week");
  const monthBounds = getIstPeriodBounds("month");

  const totalInquiries = (db.prepare("SELECT COUNT(*) as c FROM enquiries").get() as { c: number }).c;
  const newInquiries = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New' AND COALESCE(is_archived,0) = 0").get() as { c: number }
  ).c;
  const activeLeads = (
    db
      .prepare(
        "SELECT COUNT(*) as c FROM enquiries WHERE COALESCE(is_archived,0) = 0 AND status IN ('New','Under Review','Contacted','In Discussion','Discussion','Qualified','Proposal Sent','Negotiation')"
      )
      .get() as { c: number }
  ).c;
  const convertedLeads = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status IN ('Converted','Approved','Completed')").get() as { c: number }
  ).c;
  const archivedInquiries = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE COALESCE(is_archived,0) = 1").get() as { c: number }
  ).c;

  const todaySubmissions = (
    db
      .prepare("SELECT COUNT(*) as c FROM enquiries WHERE datetime(COALESCE(received_at, created_at)) >= datetime(?)")
      .get(todayBounds.startIso!) as { c: number }
  ).c;
  const weeklySubmissions = (
    db
      .prepare("SELECT COUNT(*) as c FROM enquiries WHERE datetime(COALESCE(received_at, created_at)) >= datetime(?)")
      .get(weekBounds.startIso!) as { c: number }
  ).c;
  const monthlySubmissions = (
    db
      .prepare("SELECT COUNT(*) as c FROM enquiries WHERE datetime(COALESCE(received_at, created_at)) >= datetime(?)")
      .get(monthBounds.startIso!) as { c: number }
  ).c;

  const totalCustomers = (db.prepare("SELECT COUNT(*) as c FROM customers").get() as { c: number }).c;
  const emailStats = db
    .prepare(
      `SELECT
        COUNT(*) as total_emails,
        SUM(CASE WHEN is_read = 0 AND is_archived = 0 THEN 1 ELSE 0 END) as unread_messages,
        SUM(CASE WHEN is_starred = 1 AND is_archived = 0 THEN 1 ELSE 0 END) as starred_emails,
        SUM(CASE WHEN (is_important = 1 OR priority IN ('High','Urgent')) AND is_archived = 0 THEN 1 ELSE 0 END) as important_emails
       FROM crm_emails WHERE ${CLIENT_INBOX_SCOPE}`
    )
    .get() as Record<string, number | null>;

  // 14-day inquiry trend (IST)
  const allEnqDates = db
    .prepare("SELECT COALESCE(received_at, created_at) as dt, status, source_path, required_service FROM enquiries")
    .all() as Array<{ dt: string; status: string; source_path: string | null; required_service: string }>;

  const allEmailDates = db
    .prepare(`SELECT received_at, category, source FROM crm_emails WHERE ${CLIENT_INBOX_SCOPE}`)
    .all() as Array<{ received_at: string; category: string; source: string }>;

  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const trendMap = new Map<string, number>();
  const trendOrder: Array<{ date: string; label: string }> = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(nowIst.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = `${key.slice(8, 10)}/${key.slice(5, 7)}`;
    trendMap.set(key, 0);
    trendOrder.push({ date: key, label });
  }
  for (const row of allEnqDates) {
    const k = toIstDateKey(row.dt);
    if (trendMap.has(k)) trendMap.set(k, (trendMap.get(k) || 0) + 1);
  }
  const inquiryTrends = trendOrder.map((t) => ({ ...t, count: trendMap.get(t.date) || 0 }));

  // 6-month lead generation
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthMap = new Map<string, { label: string; leads: number; converted: number }>();
  for (let i = 5; i >= 0; i--) {
    const ref = new Date(Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth() - i, 1));
    const ym = `${ref.getUTCFullYear()}-${String(ref.getUTCMonth() + 1).padStart(2, "0")}`;
    monthMap.set(ym, { label: `${monthNames[ref.getUTCMonth()]} '${String(ref.getUTCFullYear()).slice(2)}`, leads: 0, converted: 0 });
  }
  for (const row of allEnqDates) {
    const ym = toIstDateKey(row.dt).slice(0, 7);
    const entry = monthMap.get(ym);
    if (entry) {
      entry.leads += 1;
      if (["Converted", "Approved", "Completed"].includes(row.status)) {
        entry.converted += 1;
      }
    }
  }
  const monthlyLeadGeneration = Array.from(monthMap.entries()).map(([month, v]) => ({ month, ...v }));

  const statusRows = db
    .prepare("SELECT status, COUNT(*) as count FROM enquiries GROUP BY status ORDER BY count DESC")
    .all() as Array<{ status: string; count: number }>;

  const sourceCounter = new Map<string, number>();
  const serviceCounter = new Map<string, number>();
  for (const row of allEnqDates) {
    const sp = (row.source_path || "/contact/").trim() || "/contact/";
    const label = sp.includes("inbox-sync")
      ? "Direct Email Sync"
      : sp.includes("consultation")
        ? "Consultation Form"
        : sp.includes("partnerships")
          ? "Partnerships"
          : sp.includes("services")
            ? "Service Page CTA"
            : "Website Contact Form";
    sourceCounter.set(label, (sourceCounter.get(label) || 0) + 1);

    const svc = (row.required_service || "General").trim();
    serviceCounter.set(svc, (serviceCounter.get(svc) || 0) + 1);
  }
  for (const em of allEmailDates) {
    if (em.source === "imap_inbox") {
      sourceCounter.set("Direct Email (IMAP)", (sourceCounter.get("Direct Email (IMAP)") || 0) + 1);
    }
  }

  const catCounter = new Map<string, number>();
  for (const em of allEmailDates) {
    catCounter.set(em.category || "Inquiry", (catCounter.get(em.category || "Inquiry") || 0) + 1);
  }

  return {
    totalInquiries,
    newInquiries,
    unreadMessages: Number(emailStats?.unread_messages || 0),
    activeLeads,
    convertedLeads,
    archivedInquiries,
    todaySubmissions,
    weeklySubmissions,
    monthlySubmissions,
    totalCustomers,
    totalEmails: Number(emailStats?.total_emails || 0),
    starredEmails: Number(emailStats?.starred_emails || 0),
    importantEmails: Number(emailStats?.important_emails || 0),
    inquiryTrends,
    monthlyLeadGeneration,
    statusDistribution: statusRows,
    inquirySources: Array.from(sourceCounter.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count),
    categoryBreakdown: Array.from(catCounter.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    topServices: Array.from(serviceCounter.entries())
      .map(([service, count]) => ({ service, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
  };
}
