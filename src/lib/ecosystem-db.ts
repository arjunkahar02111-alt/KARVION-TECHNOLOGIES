import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { upsertCustomerFromInteraction, recordCrmActivity } from "@/lib/crm-db";
import { getDb } from "@/lib/db";
import type {
  ClientEngagementItem,
  ClientInvoiceItem,
  ClientInvoiceStatus,
  ClientServiceItem,
  ClientServiceStatus,
  PortalNotificationCategory,
  PortalNotificationItem,
  ProjectMessageItem,
} from "@/lib/types";

export const CLIENT_PROJECT_STATUSES = [
  "Inquiry Received",
  "Under Review",
  "Planning",
  "In Development",
  "Testing",
  "Completed",
  "On Hold",
] as const;

export type PortalTokenType = "VERIFY_EMAIL" | "RESET_PASSWORD" | "PORTAL_INVITE";

export function createPortalToken(
  userId: string,
  email: string,
  tokenType: PortalTokenType,
  ttlMinutes = 60
): { rawToken: string; expiresAt: string } {
  const db = getDb();
  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000).toISOString();

  db.prepare(
    "UPDATE portal_tokens SET used_at = ? WHERE lower(email) = lower(?) AND token_type = ? AND used_at IS NULL"
  ).run(now.toISOString(), email, tokenType);

  db.prepare(
    `INSERT INTO portal_tokens (id, user_id, email, token_type, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, email.toLowerCase(), tokenType, tokenHash, expiresAt, now.toISOString());

  return { rawToken, expiresAt };
}

export function consumePortalToken(
  rawToken: string,
  allowedTypes: PortalTokenType[]
):
  | { ok: true; userId: string; email: string; tokenType: PortalTokenType }
  | { ok: false; reason: string } {
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length < 16) {
    return { ok: false, reason: "Invalid or malformed verification token." };
  }
  const db = getDb();
  const tokenHash = crypto.createHash("sha256").update(trimmed).digest("hex");
  const row = db
    .prepare("SELECT * FROM portal_tokens WHERE token_hash = ?")
    .get(tokenHash) as
    | {
        id: string;
        user_id: string;
        email: string;
        token_type: PortalTokenType;
        expires_at: string;
        used_at: string | null;
      }
    | undefined;

  if (!row || !allowedTypes.includes(row.token_type)) {
    return { ok: false, reason: "Token is invalid or unrecognized." };
  }
  if (row.used_at) {
    return { ok: false, reason: "This token has already been used." };
  }
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    return { ok: false, reason: "This link has expired. Please request a new one." };
  }

  db.prepare("UPDATE portal_tokens SET used_at = ? WHERE id = ?").run(new Date().toISOString(), row.id);
  return { ok: true, userId: row.user_id, email: row.email, tokenType: row.token_type };
}

export function registerPortalCustomer(input: {
  email: string;
  fullName: string;
  password: string;
  companyName?: string;
  phone?: string;
}):
  | { ok: true; userId: string; email: string; rawToken: string; alreadyVerified: false }
  | { ok: false; alreadyExists: boolean; reason: string; userId?: string } {
  const db = getDb();
  const normalized = input.email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id, role, email_verified FROM users WHERE lower(email) = ?")
    .get(normalized) as { id: string; role: string; email_verified: number } | undefined;

  if (existing) {
    if (existing.role !== "CLIENT") {
      return {
        ok: false,
        alreadyExists: true,
        reason: "Account already exists.",
      };
    }
    if (existing.email_verified === 1) {
      return {
        ok: false,
        alreadyExists: true,
        reason: "An account with this email already exists. Please sign in or reset your password.",
      };
    }
    // Unverified existing client account: refresh password and re-issue verification token
    const hash = bcrypt.hashSync(input.password, 10);
    const now = new Date().toISOString();
    db.prepare(
      "UPDATE users SET full_name = ?, password_hash = ?, company_name = ?, phone = ?, updated_at = ? WHERE id = ?"
    ).run(input.fullName.trim(), hash, input.companyName?.trim() || null, input.phone?.trim() || null, now, existing.id);
    const { rawToken } = createPortalToken(existing.id, normalized, "VERIFY_EMAIL", 24 * 60);
    return { ok: true, userId: existing.id, email: normalized, rawToken, alreadyVerified: false };
  }

  const userId = crypto.randomUUID();
  const now = new Date().toISOString();
  const hash = bcrypt.hashSync(input.password, 10);

  db.prepare(
    `INSERT INTO users (
      id, email, password_hash, full_name, role, is_active, email_verified,
      company_name, phone, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 'CLIENT', 1, 0, ?, ?, ?, ?)`
  ).run(
    userId,
    normalized,
    hash,
    input.fullName.trim(),
    input.companyName?.trim() || null,
    input.phone?.trim() || null,
    now,
    now
  );

  // Connect cleanly to CRM customer record without duplicates
  upsertCustomerFromInteraction({
    email: normalized,
    fullName: input.fullName.trim(),
    phone: input.phone?.trim() || undefined,
    companyName: input.companyName?.trim() || undefined,
    subject: "Client Portal Self-Registration",
    details: "Customer registered for Karvion Client Portal access.",
    interactionAt: now,
  });

  const { rawToken } = createPortalToken(userId, normalized, "VERIFY_EMAIL", 24 * 60);
  return { ok: true, userId, email: normalized, rawToken, alreadyVerified: false };
}

export function provisionPortalClientAccount(input: {
  email: string;
  fullName: string;
  companyName?: string;
  phone?: string;
}): {
  ok: true;
  userId: string;
  email: string;
  fullName: string;
  createdNew: boolean;
  rawInviteToken: string;
} | { ok: false; reason: string } {
  const db = getDb();
  const normalized = input.email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id, full_name, role FROM users WHERE lower(email) = ?")
    .get(normalized) as { id: string; full_name: string; role: string } | undefined;

  if (existing && existing.role !== "CLIENT") {
    return { ok: false, reason: "This email belongs to an administrator/team account." };
  }

  const now = new Date().toISOString();
  let userId = existing?.id || "";
  let createdNew = false;

  if (!existing) {
    userId = crypto.randomUUID();
    createdNew = true;
    const tempRandomPass = crypto.randomBytes(24).toString("hex");
    const hash = bcrypt.hashSync(tempRandomPass, 10);
    db.prepare(
      `INSERT INTO users (
        id, email, password_hash, full_name, role, is_active, email_verified,
        company_name, phone, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'CLIENT', 1, 1, ?, ?, ?, ?)`
    ).run(
      userId,
      normalized,
      hash,
      input.fullName.trim(),
      input.companyName?.trim() || null,
      input.phone?.trim() || null,
      now,
      now
    );
  } else {
    db.prepare("UPDATE users SET email_verified = 1, is_active = 1, updated_at = ? WHERE id = ?").run(
      now,
      userId
    );
  }

  const custId = upsertCustomerFromInteraction({
    email: normalized,
    fullName: input.fullName.trim() || existing?.full_name || normalized,
    phone: input.phone?.trim() || undefined,
    companyName: input.companyName?.trim() || undefined,
    interactionAt: now,
  });

  recordCrmActivity({
    customerId: custId,
    actorEmail: normalized,
    activityType: "PORTAL_INVITED",
    title: createdNew ? "Client Portal account provisioned & invited" : "Client Portal invitation refreshed",
    detail: normalized,
    createdAt: now,
  });

  createPortalNotification({
    clientEmail: normalized,
    category: "account",
    title: "Welcome to Karvion Client Portal",
    message: "Your private workspace is active. Track projects, deliverables, services, and invoices here.",
    href: "/portal/",
  });

  const { rawToken } = createPortalToken(userId, normalized, "PORTAL_INVITE", 72 * 60);
  return {
    ok: true,
    userId,
    email: normalized,
    fullName: input.fullName.trim() || existing?.full_name || normalized,
    createdNew,
    rawInviteToken: rawToken,
  };
}

export function getPortalAccountProfile(userId: string) {
  const row = getDb()
    .prepare(
      "SELECT id, email, full_name, role, is_active, email_verified, company_name, phone, last_login_at, created_at FROM users WHERE id = ?"
    )
    .get(userId) as
    | {
        id: string;
        email: string;
        full_name: string;
        role: string;
        is_active: number;
        email_verified: number;
        company_name: string | null;
        phone: string | null;
        last_login_at: string | null;
        created_at: string;
      }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    isActive: row.is_active === 1,
    emailVerified: row.email_verified === 1,
    companyName: row.company_name || "",
    phone: row.phone || "",
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  };
}

export function updatePortalAccountProfile(
  userId: string,
  input: { fullName: string; companyName?: string; phone?: string }
) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    "UPDATE users SET full_name = ?, company_name = ?, phone = ?, updated_at = ? WHERE id = ?"
  ).run(
    input.fullName.trim(),
    input.companyName?.trim() || null,
    input.phone?.trim() || null,
    now,
    userId
  );

  const user = getPortalAccountProfile(userId);
  if (user) {
    db.prepare(
      "UPDATE customers SET full_name = ?, company_name = COALESCE(?, company_name), phone = COALESCE(?, phone), updated_at = ? WHERE lower(email) = lower(?)"
    ).run(
      user.fullName,
      user.companyName || null,
      user.phone || null,
      now,
      user.email
    );
  }
  return user;
}

export async function changePortalUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const db = getDb();
  const row = db
    .prepare("SELECT password_hash FROM users WHERE id = ?")
    .get(userId) as { password_hash: string } | undefined;
  if (!row) return { ok: false, reason: "Account not found." };
  const valid = await bcrypt.compare(currentPassword, row.password_hash);
  if (!valid) return { ok: false, reason: "Current password is incorrect." };
  const nextHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
    nextHash,
    new Date().toISOString(),
    userId
  );
  return { ok: true };
}

export function listClientPortalEnquiries(email: string) {
  const rows = getDb()
    .prepare(
      "SELECT id, reference_code, kind, required_service, project_title, estimated_budget, expected_timeline, status, lead_priority, created_at, updated_at FROM enquiries WHERE lower(email) = lower(?) ORDER BY created_at DESC LIMIT 30"
    )
    .all(email) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    referenceCode: String(r.reference_code),
    kind: String(r.kind),
    requiredService: String(r.required_service),
    projectTitle: String(r.project_title),
    estimatedBudget: String(r.estimated_budget || ""),
    expectedTimeline: String(r.expected_timeline || ""),
    status: String(r.status),
    leadPriority: String(r.lead_priority || "Medium Priority"),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function getClientEngagementById(id: string): ClientEngagementItem | null {
  const r = getDb()
    .prepare("SELECT * FROM client_engagements WHERE id = ?")
    .get(id) as
    | {
        id: string;
        client_email: string;
        project_code: string;
        title: string;
        division: string;
        status: string;
        progress_pct: number;
        deadline_at?: string | null;
        enquiry_id?: string | null;
        data_json: string;
        updated_at: string;
      }
    | undefined;
  if (!r) return null;
  return {
    id: r.id,
    clientEmail: r.client_email,
    projectCode: r.project_code,
    title: r.title,
    division: r.division,
    status: r.status,
    progressPct: r.progress_pct,
    deadlineAt: r.deadline_at || null,
    enquiryId: r.enquiry_id || null,
    details: JSON.parse(r.data_json),
    updatedAt: r.updated_at,
  };
}

export function upsertClientEngagement(input: {
  id?: string;
  clientEmail: string;
  projectCode?: string;
  title: string;
  division: string;
  status: string;
  progressPct: number;
  deadlineAt?: string | null;
  enquiryId?: string | null;
  details: ClientEngagementItem["details"];
}): ClientEngagementItem {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = input.id ? getClientEngagementById(input.id) : null;
  const id = existing?.id || input.id || crypto.randomUUID();

  let projectCode = (input.projectCode || existing?.projectCode || "").trim();
  if (!projectCode) {
    const year = new Date().getFullYear();
    const countRow = db.prepare("SELECT COUNT(*) as c FROM client_engagements").get() as { c: number };
    projectCode = `KT-PRJ-${year}-${String((countRow?.c || 0) + 1).padStart(2, "0")}`;
    if (db.prepare("SELECT 1 FROM client_engagements WHERE project_code = ? AND id != ?").get(projectCode, id)) {
      projectCode = `${projectCode}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    }
  }

  const normalizedEmail = input.clientEmail.trim().toLowerCase();
  const clampedPct = Math.max(0, Math.min(100, Math.round(Number(input.progressPct) || 0)));

  db.prepare(
    `INSERT INTO client_engagements (
      id, client_email, project_code, title, division, status, progress_pct, deadline_at, enquiry_id, data_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      client_email = excluded.client_email,
      project_code = excluded.project_code,
      title = excluded.title,
      division = excluded.division,
      status = excluded.status,
      progress_pct = excluded.progress_pct,
      deadline_at = excluded.deadline_at,
      enquiry_id = excluded.enquiry_id,
      data_json = excluded.data_json,
      updated_at = excluded.updated_at`
  ).run(
    id,
    normalizedEmail,
    projectCode,
    input.title.trim(),
    input.division.trim(),
    input.status.trim(),
    clampedPct,
    input.deadlineAt || null,
    input.enquiryId || null,
    JSON.stringify(input.details),
    now
  );

  // Notify customer on project creation or status/progress updates
  if (!existing) {
    createPortalNotification({
      clientEmail: normalizedEmail,
      category: "project_update",
      title: `New Project Created: ${input.title.trim()}`,
      message: `Project ${projectCode} is now active in your portal (${input.status} · ${clampedPct}%).`,
      href: "/portal/",
    });
  } else if (existing.status !== input.status || existing.progressPct !== clampedPct) {
    createPortalNotification({
      clientEmail: normalizedEmail,
      category: "milestone",
      title: `Project Update: ${input.title.trim()}`,
      message: `Status updated to "${input.status}" (${clampedPct}% complete).`,
      href: "/portal/",
    });
  }

  return getClientEngagementById(id)!;
}

export function deleteClientEngagement(id: string): boolean {
  const res = getDb().prepare("DELETE FROM client_engagements WHERE id = ?").run(id);
  return Number(res.changes ?? 0) > 0;
}

export function listProjectMessages(engagementId: string): ProjectMessageItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM project_messages WHERE engagement_id = ? ORDER BY created_at ASC")
    .all(engagementId) as Array<{
    id: string;
    engagement_id: string;
    sender_type: "CLIENT" | "ADMIN";
    sender_name: string;
    sender_email: string;
    message_text: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    engagementId: r.engagement_id,
    senderType: r.sender_type,
    senderName: r.sender_name,
    senderEmail: r.sender_email,
    messageText: r.message_text,
    createdAt: r.created_at,
  }));
}

export function addProjectMessage(input: {
  engagementId: string;
  senderType: "CLIENT" | "ADMIN";
  senderName: string;
  senderEmail: string;
  messageText: string;
}): ProjectMessageItem {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO project_messages (id, engagement_id, sender_type, sender_name, sender_email, message_text, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.engagementId,
    input.senderType,
    input.senderName.trim(),
    input.senderEmail.trim().toLowerCase(),
    input.messageText.trim(),
    now
  );

  const eng = getClientEngagementById(input.engagementId);
  if (eng) {
    if (input.senderType === "ADMIN") {
      createPortalNotification({
        clientEmail: eng.clientEmail,
        category: "project_update",
        title: `New Message on ${eng.projectCode}`,
        message: `${input.senderName}: ${input.messageText.trim().slice(0, 140)}`,
        href: "/portal/",
      });
    } else {
      const custId = upsertCustomerFromInteraction({
        email: eng.clientEmail,
        fullName: input.senderName,
        interactionAt: now,
      });
      recordCrmActivity({
        customerId: custId,
        actorEmail: input.senderEmail,
        activityType: "PORTAL_PROJECT_MESSAGE",
        title: `Client message on project ${eng.projectCode}`,
        detail: input.messageText.trim().slice(0, 200),
        createdAt: now,
      });
    }
  }

  return {
    id,
    engagementId: input.engagementId,
    senderType: input.senderType,
    senderName: input.senderName.trim(),
    senderEmail: input.senderEmail.trim().toLowerCase(),
    messageText: input.messageText.trim(),
    createdAt: now,
  };
}

// --- Client Services ---
type ServiceRow = {
  id: string;
  client_email: string;
  service_name: string;
  plan_tier: string;
  billing_cycle: string;
  status: string;
  started_at: string;
  expires_at: string | null;
  renewal_requested: number;
  renewal_note: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

function mapClientServiceRow(r: ServiceRow): ClientServiceItem {
  return {
    id: r.id,
    clientEmail: r.client_email,
    serviceName: r.service_name,
    planTier: r.plan_tier,
    billingCycle: r.billing_cycle,
    status: r.status as ClientServiceStatus,
    startedAt: r.started_at,
    expiresAt: r.expires_at,
    renewalRequested: r.renewal_requested === 1,
    renewalNote: r.renewal_note || "",
    notes: r.notes || "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function listClientServices(clientEmail: string, includeAll = false): ClientServiceItem[] {
  const rows = (
    includeAll
      ? getDb().prepare("SELECT * FROM client_services ORDER BY updated_at DESC").all()
      : getDb()
          .prepare("SELECT * FROM client_services WHERE lower(client_email) = lower(?) ORDER BY updated_at DESC")
          .all(clientEmail)
  ) as ServiceRow[];
  return rows.map(mapClientServiceRow);
}

export function getClientServiceById(id: string): ClientServiceItem | null {
  const row = getDb().prepare("SELECT * FROM client_services WHERE id = ?").get(id) as ServiceRow | undefined;
  return row ? mapClientServiceRow(row) : null;
}

export function upsertClientService(input: {
  id?: string;
  clientEmail: string;
  serviceName: string;
  planTier: string;
  billingCycle: string;
  status: ClientServiceStatus;
  startedAt?: string;
  expiresAt?: string | null;
  renewalRequested?: boolean;
  renewalNote?: string;
  notes?: string;
}): ClientServiceItem {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = input.id ? getClientServiceById(input.id) : null;
  const id = existing?.id || input.id || crypto.randomUUID();
  const email = input.clientEmail.trim().toLowerCase();

  db.prepare(
    `INSERT INTO client_services (
      id, client_email, service_name, plan_tier, billing_cycle, status,
      started_at, expires_at, renewal_requested, renewal_note, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      client_email = excluded.client_email,
      service_name = excluded.service_name,
      plan_tier = excluded.plan_tier,
      billing_cycle = excluded.billing_cycle,
      status = excluded.status,
      started_at = excluded.started_at,
      expires_at = excluded.expires_at,
      renewal_requested = excluded.renewal_requested,
      renewal_note = excluded.renewal_note,
      notes = excluded.notes,
      updated_at = excluded.updated_at`
  ).run(
    id,
    email,
    input.serviceName.trim(),
    input.planTier.trim() || "Standard",
    input.billingCycle.trim() || "Quarterly",
    input.status,
    input.startedAt || existing?.startedAt || now,
    input.expiresAt || null,
    input.renewalRequested ? 1 : 0,
    input.renewalNote || "",
    input.notes || "",
    existing?.createdAt || now,
    now
  );

  if (!existing || existing.status !== input.status) {
    createPortalNotification({
      clientEmail: email,
      category: input.status === "Expiring Soon" || input.status === "Expired" ? "service_expiry" : "account",
      title: `Service Status: ${input.serviceName.trim()}`,
      message: `Your service "${input.serviceName.trim()}" (${input.planTier}) is currently marked ${input.status}.`,
      href: "/portal/",
    });
  }

  return getClientServiceById(id)!;
}

export function requestServiceRenewal(
  serviceId: string,
  clientEmail: string,
  note: string
): { ok: true; service: ClientServiceItem } | { ok: false; status: number; reason: string } {
  const existing = getClientServiceById(serviceId);
  if (!existing) return { ok: false, status: 404, reason: "Service not found." };
  if (existing.clientEmail.toLowerCase() !== clientEmail.toLowerCase()) {
    return { ok: false, status: 403, reason: "Access denied for this service record." };
  }

  const now = new Date().toISOString();
  getDb()
    .prepare(
      "UPDATE client_services SET renewal_requested = 1, renewal_note = ?, status = 'Pending Renewal', updated_at = ? WHERE id = ?"
    )
    .run(note.trim().slice(0, 500), now, serviceId);

  const custId = upsertCustomerFromInteraction({
    email: existing.clientEmail,
    fullName: existing.clientEmail,
    interactionAt: now,
  });
  recordCrmActivity({
    customerId: custId,
    actorEmail: clientEmail,
    activityType: "SERVICE_RENEWAL_REQUESTED",
    title: `Renewal requested: ${existing.serviceName}`,
    detail: note.trim() || "Client requested renewal authorization",
    createdAt: now,
  });

  return { ok: true, service: getClientServiceById(serviceId)! };
}

export function deleteClientService(id: string): boolean {
  const res = getDb().prepare("DELETE FROM client_services WHERE id = ?").run(id);
  return Number(res.changes ?? 0) > 0;
}

// --- Client Invoices ---
type InvoiceRow = {
  id: string;
  client_email: string;
  project_code: string;
  invoice_number: string;
  title: string;
  description: string;
  amount_display: string;
  currency: string;
  status: string;
  due_date: string | null;
  paid_at: string | null;
  receipt_ref: string;
  document_id: string | null;
  created_at: string;
  updated_at: string;
};

function mapClientInvoiceRow(r: InvoiceRow): ClientInvoiceItem {
  return {
    id: r.id,
    clientEmail: r.client_email,
    projectCode: r.project_code || "",
    invoiceNumber: r.invoice_number,
    title: r.title,
    description: r.description || "",
    amountDisplay: r.amount_display,
    currency: r.currency || "USD",
    status: r.status as ClientInvoiceStatus,
    dueDate: r.due_date || null,
    paidAt: r.paid_at || null,
    receiptRef: r.receipt_ref || "",
    documentId: r.document_id || null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function listClientInvoices(clientEmail: string, includeAll = false): ClientInvoiceItem[] {
  const rows = (
    includeAll
      ? getDb().prepare("SELECT * FROM client_invoices ORDER BY created_at DESC").all()
      : getDb()
          .prepare("SELECT * FROM client_invoices WHERE lower(client_email) = lower(?) ORDER BY created_at DESC")
          .all(clientEmail)
  ) as InvoiceRow[];
  return rows.map(mapClientInvoiceRow);
}

export function getClientInvoiceById(id: string): ClientInvoiceItem | null {
  const row = getDb().prepare("SELECT * FROM client_invoices WHERE id = ?").get(id) as InvoiceRow | undefined;
  return row ? mapClientInvoiceRow(row) : null;
}

export function upsertClientInvoice(input: {
  id?: string;
  clientEmail: string;
  projectCode?: string;
  invoiceNumber?: string;
  title: string;
  description?: string;
  amountDisplay: string;
  currency?: string;
  status: ClientInvoiceStatus;
  dueDate?: string | null;
  paidAt?: string | null;
  receiptRef?: string;
  documentId?: string | null;
}): ClientInvoiceItem {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = input.id ? getClientInvoiceById(input.id) : null;
  const id = existing?.id || input.id || crypto.randomUUID();
  const email = input.clientEmail.trim().toLowerCase();

  let invNum = (input.invoiceNumber || existing?.invoiceNumber || "").trim();
  if (!invNum) {
    const year = new Date().getFullYear();
    const countRow = db.prepare("SELECT COUNT(*) as c FROM client_invoices").get() as { c: number };
    invNum = `KT-INV-${year}-${String((countRow?.c || 0) + 101).padStart(4, "0")}`;
    if (db.prepare("SELECT 1 FROM client_invoices WHERE invoice_number = ? AND id != ?").get(invNum, id)) {
      invNum = `${invNum}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    }
  }

  const paidAt =
    input.status === "Paid" ? input.paidAt || existing?.paidAt || now.slice(0, 10) : input.paidAt || null;
  const receiptRef =
    input.status === "Paid"
      ? (input.receiptRef || existing?.receiptRef || `KT-RCPT-${invNum.replace(/^KT-INV-/, "")}`).trim()
      : (input.receiptRef || "").trim();

  db.prepare(
    `INSERT INTO client_invoices (
      id, client_email, project_code, invoice_number, title, description, amount_display, currency,
      status, due_date, paid_at, receipt_ref, document_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      client_email = excluded.client_email,
      project_code = excluded.project_code,
      invoice_number = excluded.invoice_number,
      title = excluded.title,
      description = excluded.description,
      amount_display = excluded.amount_display,
      currency = excluded.currency,
      status = excluded.status,
      due_date = excluded.due_date,
      paid_at = excluded.paid_at,
      receipt_ref = excluded.receipt_ref,
      document_id = excluded.document_id,
      updated_at = excluded.updated_at`
  ).run(
    id,
    email,
    input.projectCode?.trim() || "",
    invNum,
    input.title.trim(),
    input.description?.trim() || "",
    input.amountDisplay.trim(),
    input.currency?.trim() || "USD",
    input.status,
    input.dueDate || null,
    paidAt,
    receiptRef,
    input.documentId || null,
    existing?.createdAt || now,
    now
  );

  if (!existing || existing.status !== input.status) {
    createPortalNotification({
      clientEmail: email,
      category: "invoice",
      title: `Invoice ${invNum}: ${input.status}`,
      message: `${input.title.trim()} (${input.amountDisplay.trim()}) is marked ${input.status}.`,
      href: "/portal/",
    });
  }

  return getClientInvoiceById(id)!;
}

export function deleteClientInvoice(id: string): boolean {
  const res = getDb().prepare("DELETE FROM client_invoices WHERE id = ?").run(id);
  return Number(res.changes ?? 0) > 0;
}

// --- Portal Notifications ---
export function listPortalNotifications(clientEmail: string, includeAll = false): PortalNotificationItem[] {
  const rows = (
    includeAll
      ? getDb().prepare("SELECT * FROM portal_notifications ORDER BY created_at DESC LIMIT 100").all()
      : getDb()
          .prepare(
            "SELECT * FROM portal_notifications WHERE lower(client_email) = lower(?) ORDER BY created_at DESC LIMIT 60"
          )
          .all(clientEmail)
  ) as Array<{
    id: string;
    client_email: string;
    category: string;
    title: string;
    message: string;
    href: string;
    is_read: number;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    clientEmail: r.client_email,
    category: r.category as PortalNotificationCategory,
    title: r.title,
    message: r.message,
    href: r.href || "/portal/",
    isRead: r.is_read === 1,
    createdAt: r.created_at,
  }));
}

export function createPortalNotification(input: {
  clientEmail: string;
  category: PortalNotificationCategory;
  title: string;
  message: string;
  href?: string;
}): PortalNotificationItem {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const email = input.clientEmail.trim().toLowerCase();
  getDb()
    .prepare(
      `INSERT INTO portal_notifications (id, client_email, category, title, message, href, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .run(id, email, input.category, input.title.trim(), input.message.trim(), input.href || "/portal/", now);

  return {
    id,
    clientEmail: email,
    category: input.category,
    title: input.title.trim(),
    message: input.message.trim(),
    href: input.href || "/portal/",
    isRead: false,
    createdAt: now,
  };
}

export function markPortalNotificationsRead(clientEmail: string, notificationId?: string) {
  const db = getDb();
  if (notificationId) {
    db.prepare(
      "UPDATE portal_notifications SET is_read = 1 WHERE id = ? AND lower(client_email) = lower(?)"
    ).run(notificationId, clientEmail);
  } else {
    db.prepare("UPDATE portal_notifications SET is_read = 1 WHERE lower(client_email) = lower(?)").run(
      clientEmail
    );
  }
}

// --- Lead Conversion Funnel Analytics ---
export function getLeadConversionFunnelAnalytics() {
  const db = getDb();
  const counts = db
    .prepare(
      `SELECT event_type, COUNT(*) as c FROM analytics_events
       WHERE event_type IN ('ENQUIRY_STARTED', 'ENQUIRY_STEP_2', 'ENQUIRY_ABANDONED', 'ENQUIRY_SUBMIT')
       GROUP BY event_type`
    )
    .all() as Array<{ event_type: string; c: number }>;

  const map = new Map(counts.map((r) => [r.event_type, Number(r.c)]));
  const started = map.get("ENQUIRY_STARTED") || 0;
  const step2 = map.get("ENQUIRY_STEP_2") || 0;
  const abandoned = map.get("ENQUIRY_ABANDONED") || 0;
  const submitted =
    (db.prepare("SELECT COUNT(*) as c FROM enquiries").get() as { c: number } | undefined)?.c || 0;

  const utmSources = db
    .prepare(
      `SELECT COALESCE(NULLIF(utm_source, ''), COALESCE(NULLIF(source_path, ''), '/contact/')) as source, COUNT(*) as count
       FROM enquiries GROUP BY source ORDER BY count DESC LIMIT 8`
    )
    .all() as Array<{ source: string; count: number }>;

  const priorityMix = db
    .prepare(
      `SELECT COALESCE(NULLIF(lead_priority, ''), 'Medium Priority') as priority, COUNT(*) as count
       FROM enquiries GROUP BY priority ORDER BY count DESC`
    )
    .all() as Array<{ priority: string; count: number }>;

  return {
    started,
    step2,
    abandoned,
    submitted,
    completionRatePct:
      started > 0 ? Math.min(100, Math.round((submitted / started) * 1000) / 10) : submitted > 0 ? 100 : 0,
    utmSources,
    priorityMix,
  };
}
