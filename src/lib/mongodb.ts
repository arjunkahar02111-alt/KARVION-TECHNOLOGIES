import { MongoClient, type Db } from "mongodb";
import { getDb } from "@/lib/db";

declare global {
  var __karvionMongoClientPromise: Promise<MongoClient> | undefined;
  var __karvionMongoHydrated: boolean | undefined;
  var __karvionMongoLastSyncAt: number | undefined;
  var __karvionMongoHydrationPromise: Promise<void> | undefined;
  var __karvionMongoIndexesReady: boolean | undefined;
  var __karvionMongoRetryAfter: number | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean((process.env.MONGODB_URI || "").trim());
}

function getMongoDbName(): string {
  return (process.env.MONGODB_DB_NAME || "karvion_crm").trim() || "karvion_crm";
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri) return null;

  if (!globalThis.__karvionMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000,
    });
    globalThis.__karvionMongoClientPromise = client.connect().catch((err) => {
      globalThis.__karvionMongoClientPromise = undefined;
      throw err;
    });
  }

  const client = await globalThis.__karvionMongoClientPromise;
  const mongoDb = client.db(getMongoDbName());

  if (!globalThis.__karvionMongoIndexesReady) {
    globalThis.__karvionMongoIndexesReady = true;
    await Promise.all([
      mongoDb.collection("enquiries").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("enquiries").createIndex({ reference_code: 1 }),
      mongoDb.collection("enquiries").createIndex({ created_at: -1 }),
      mongoDb.collection("enquiry_notes").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("enquiry_notes").createIndex({ enquiry_id: 1 }),
      mongoDb.collection("customers").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("customers").createIndex({ email: 1 }, { unique: true }),
      mongoDb.collection("customer_notes").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("customer_notes").createIndex({ customer_id: 1 }),
      mongoDb.collection("crm_emails").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("crm_emails").createIndex({ source: 1, external_id: 1 }, { unique: true }),
      mongoDb.collection("crm_emails").createIndex({ received_at: -1 }),
      mongoDb.collection("crm_activities").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("crm_activities").createIndex({ customer_id: 1, created_at: -1 }),
      mongoDb.collection("support_tickets").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("support_tickets").createIndex({ ticket_number: 1 }),
      mongoDb.collection("ticket_messages").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ticket_messages").createIndex({ ticket_id: 1, created_at: 1 }),
      mongoDb.collection("email_logs").createIndex({ id: 1 }, { unique: true }),
    ]).catch(() => {
      globalThis.__karvionMongoIndexesReady = false;
    });
  }

  return mongoDb;
}

export async function getMongoHealthStatus(): Promise<{
  configured: boolean;
  connected: boolean;
  dbName: string;
  error?: string;
}> {
  const configured = isMongoConfigured();
  const dbName = getMongoDbName();
  if (!configured) {
    return { configured: false, connected: false, dbName };
  }
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return { configured: false, connected: false, dbName };
    await mongoDb.command({ ping: 1 });
    return { configured: true, connected: true, dbName };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      dbName,
      error: err instanceof Error ? err.message : "MongoDB connection failed",
    };
  }
}

export async function ensureMongoHydrated(options?: { forceRefresh?: boolean }): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;

  const isInitial = !globalThis.__karvionMongoHydrated;
  const lastSyncAt = globalThis.__karvionMongoLastSyncAt || 0;
  const ageMs = Date.now() - lastSyncAt;
  const shouldRefresh =
    isInitial ||
    (Boolean(options?.forceRefresh) && ageMs > 2500) ||
    (Boolean(process.env.VERCEL) && ageMs > 4000);

  if (!shouldRefresh) return;

  if (!globalThis.__karvionMongoHydrationPromise) {
    globalThis.__karvionMongoHydrationPromise = (async () => {
      try {
        const mongoDb = await getMongoDb();
        if (!mongoDb) return;

        const [customers, customerNotes, enquiries, enquiryNotes, tickets, ticketMsgs, emails, activities, emailLogs] =
          await Promise.all([
            mongoDb.collection("customers").find({}).toArray(),
            mongoDb.collection("customer_notes").find({}).toArray(),
            mongoDb.collection("enquiries").find({}).toArray(),
            mongoDb.collection("enquiry_notes").find({}).toArray(),
            mongoDb.collection("support_tickets").find({}).toArray(),
            mongoDb.collection("ticket_messages").find({}).toArray(),
            mongoDb.collection("crm_emails").find({}).toArray(),
            mongoDb.collection("crm_activities").find({}).toArray(),
            mongoDb.collection("email_logs").find({}).sort({ created_at: -1 }).limit(200).toArray(),
          ]);

        const db = getDb();
        db.exec("BEGIN;");
        try {
          const upCust = db.prepare(
            `INSERT INTO customers (
              id, email, full_name, phone, company_name, country, client_type,
              latest_subject, latest_details, status, first_contact_at, last_interaction_at,
              total_messages, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET
              full_name = excluded.full_name,
              phone = excluded.phone,
              company_name = excluded.company_name,
              country = excluded.country,
              client_type = excluded.client_type,
              latest_subject = excluded.latest_subject,
              latest_details = excluded.latest_details,
              status = excluded.status,
              first_contact_at = excluded.first_contact_at,
              last_interaction_at = excluded.last_interaction_at,
              total_messages = excluded.total_messages,
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= customers.updated_at`
          );
          for (const c of customers) {
            upCust.run(
              String(c.id),
              String(c.email).toLowerCase(),
              String(c.full_name || ""),
              c.phone ? String(c.phone) : null,
              c.company_name ? String(c.company_name) : null,
              c.country ? String(c.country) : null,
              c.client_type ? String(c.client_type) : null,
              c.latest_subject ? String(c.latest_subject) : null,
              c.latest_details ? String(c.latest_details) : null,
              String(c.status || "New"),
              String(c.first_contact_at || c.created_at),
              String(c.last_interaction_at || c.created_at),
              Number(c.total_messages || 1),
              String(c.created_at),
              String(c.updated_at || c.created_at)
            );
          }

          const findEnqByRef = db.prepare("SELECT id FROM enquiries WHERE reference_code = ? AND id != ?");
          const upEnq = db.prepare(
            `INSERT INTO enquiries (
              id, reference_code, kind, full_name, organization_name, email, phone_country_code, phone_number,
              country, client_type, required_service, project_title, project_description, estimated_budget,
              expected_timeline, preferred_channel, attachment_id, privacy_consent, status, follow_up_at,
              source_path, ip_hash, is_read, is_starred, is_important, is_archived, category,
              message_id, received_at, duplicate_of, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              follow_up_at = excluded.follow_up_at,
              is_read = excluded.is_read,
              is_starred = excluded.is_starred,
              is_important = excluded.is_important,
              is_archived = excluded.is_archived,
              category = excluded.category,
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= enquiries.updated_at`
          );
          for (const e of enquiries) {
            const enqId = String(e.id);
            let refCode = String(e.reference_code);
            if (findEnqByRef.get(refCode, enqId)) {
              refCode = `${refCode}-${enqId.slice(0, 4).toUpperCase()}`;
            }
            upEnq.run(
              enqId,
              refCode,
              String(e.kind || "Project"),
              String(e.full_name),
              e.organization_name ? String(e.organization_name) : null,
              String(e.email).toLowerCase(),
              e.phone_country_code ? String(e.phone_country_code) : null,
              e.phone_number ? String(e.phone_number) : null,
              e.country ? String(e.country) : null,
              String(e.client_type || "Client"),
              String(e.required_service || "General"),
              String(e.project_title),
              String(e.project_description),
              e.estimated_budget ? String(e.estimated_budget) : null,
              e.expected_timeline ? String(e.expected_timeline) : null,
              String(e.preferred_channel || "Email"),
              e.attachment_id ? String(e.attachment_id) : null,
              Number(e.privacy_consent ?? 1),
              String(e.status || "New"),
              e.follow_up_at ? String(e.follow_up_at) : null,
              e.source_path ? String(e.source_path) : "/contact/",
              e.ip_hash ? String(e.ip_hash) : null,
              Number(e.is_read || 0),
              Number(e.is_starred || 0),
              Number(e.is_important || 0),
              Number(e.is_archived || 0),
              String(e.category || "Inquiry"),
              e.message_id ? String(e.message_id) : null,
              String(e.received_at || e.created_at),
              e.duplicate_of ? String(e.duplicate_of) : null,
              String(e.created_at),
              String(e.updated_at || e.created_at)
            );
          }

          const upEnqNote = db.prepare(
            "INSERT OR IGNORE INTO enquiry_notes (id, enquiry_id, author_email, note_text, created_at) VALUES (?, ?, ?, ?, ?)"
          );
          for (const n of enquiryNotes) {
            upEnqNote.run(String(n.id), String(n.enquiry_id), String(n.author_email), String(n.note_text), String(n.created_at));
          }

          const upCustNote = db.prepare(
            "INSERT OR IGNORE INTO customer_notes (id, customer_id, author_email, note_text, created_at) VALUES (?, ?, ?, ?, ?)"
          );
          for (const n of customerNotes) {
            upCustNote.run(String(n.id), String(n.customer_id), String(n.author_email), String(n.note_text), String(n.created_at));
          }

          const findMailById = db.prepare("SELECT id, source, external_id FROM crm_emails WHERE id = ?");
          const upMail = db.prepare(
            `INSERT INTO crm_emails (
              id, source, external_id, imap_uid, message_id, sender_name, sender_email, reply_to_email,
              recipient_email, subject, preview, body_text, body_html_safe, category, priority,
              is_read, is_starred, is_important, is_archived, is_deleted,
              has_attachment, attachment_names_json, attachment_id, reference_code, enquiry_id, customer_id,
              is_duplicate, received_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(source, external_id) DO UPDATE SET
              is_read = excluded.is_read,
              is_starred = excluded.is_starred,
              is_important = excluded.is_important,
              is_archived = excluded.is_archived,
              is_deleted = excluded.is_deleted,
              category = excluded.category,
              priority = excluded.priority,
              body_text = CASE WHEN length(excluded.body_text) > length(crm_emails.body_text) THEN excluded.body_text ELSE crm_emails.body_text END,
              body_html_safe = COALESCE(crm_emails.body_html_safe, excluded.body_html_safe),
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= crm_emails.updated_at`
          );
          for (const m of emails) {
            const mailId = String(m.id);
            const mailSrc = String(m.source);
            const mailExt = String(m.external_id);
            const existingIdRow = findMailById.get(mailId) as { id: string; source: string; external_id: string } | undefined;
            const safeMailId =
              existingIdRow && (existingIdRow.source !== mailSrc || existingIdRow.external_id !== mailExt)
                ? `${mailId}-${mailExt.slice(0, 6)}`
                : mailId;
            upMail.run(
              safeMailId,
              mailSrc,
              mailExt,
              m.imap_uid !== null && m.imap_uid !== undefined ? Number(m.imap_uid) : null,
              String(m.message_id || ""),
              String(m.sender_name || ""),
              String(m.sender_email || ""),
              String(m.reply_to_email || ""),
              String(m.recipient_email || "admin@karviontechnologies.in"),
              String(m.subject || ""),
              String(m.preview || ""),
              String(m.body_text || ""),
              m.body_html_safe ? String(m.body_html_safe) : null,
              String(m.category || "Inquiry"),
              String(m.priority || "Normal"),
              Number(m.is_read || 0),
              Number(m.is_starred || 0),
              Number(m.is_important || 0),
              Number(m.is_archived || 0),
              Number(m.is_deleted || 0),
              Number(m.has_attachment || 0),
              String(m.attachment_names_json || "[]"),
              m.attachment_id ? String(m.attachment_id) : null,
              m.reference_code ? String(m.reference_code) : null,
              m.enquiry_id ? String(m.enquiry_id) : null,
              m.customer_id ? String(m.customer_id) : null,
              Number(m.is_duplicate || 0),
              String(m.received_at || m.created_at),
              String(m.created_at),
              String(m.updated_at || m.created_at)
            );
          }

          const upAct = db.prepare(
            `INSERT OR IGNORE INTO crm_activities (id, customer_id, enquiry_id, email_id, actor_email, activity_type, title, detail, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          );
          for (const a of activities) {
            upAct.run(
              String(a.id),
              a.customer_id ? String(a.customer_id) : null,
              a.enquiry_id ? String(a.enquiry_id) : null,
              a.email_id ? String(a.email_id) : null,
              a.actor_email ? String(a.actor_email) : null,
              String(a.activity_type),
              String(a.title),
              a.detail ? String(a.detail) : null,
              String(a.created_at)
            );
          }

          const upLog = db.prepare(
            "INSERT OR IGNORE INTO email_logs (id, template_key, recipient_email, subject, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
          );
          for (const l of emailLogs) {
            upLog.run(
              String(l.id),
              String(l.template_key),
              String(l.recipient_email),
              String(l.subject),
              String(l.status),
              l.detail ? String(l.detail) : null,
              String(l.created_at)
            );
          }

          const findTktByNum = db.prepare("SELECT id FROM support_tickets WHERE ticket_number = ? AND id != ?");
          const upTkt = db.prepare(
            `INSERT INTO support_tickets (id, ticket_number, requester_name, requester_email, category, priority, status, subject, access_token_hash, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               status = excluded.status,
               priority = excluded.priority,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= support_tickets.updated_at`
          );
          for (const t of tickets) {
            const tktId = String(t.id);
            let tktNum = String(t.ticket_number);
            if (findTktByNum.get(tktNum, tktId)) {
              tktNum = `${tktNum}-${tktId.slice(0, 4).toUpperCase()}`;
            }
            upTkt.run(
              tktId,
              tktNum,
              String(t.requester_name),
              String(t.requester_email),
              String(t.category),
              String(t.priority || "Medium"),
              String(t.status || "Open"),
              String(t.subject),
              String(t.access_token_hash || ""),
              String(t.created_at),
              String(t.updated_at || t.created_at)
            );
          }

          const upTktMsg = db.prepare(
            `INSERT OR IGNORE INTO ticket_messages (id, ticket_id, sender_type, sender_name, message_text, attachment_id, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          for (const tm of ticketMsgs) {
            upTktMsg.run(
              String(tm.id),
              String(tm.ticket_id),
              String(tm.sender_type),
              String(tm.sender_name),
              String(tm.message_text),
              tm.attachment_id ? String(tm.attachment_id) : null,
              String(tm.created_at)
            );
          }

          db.exec("COMMIT;");
        } catch (err) {
          db.exec("ROLLBACK;");
          throw err;
        }

        // Push any local-only SQLite rows up to MongoDB on initial cold-start backfill only
        if (isInitial) {
          await syncAllSqliteCrmToMongo(mongoDb);
        }
        globalThis.__karvionMongoHydrated = true;
        globalThis.__karvionMongoLastSyncAt = Date.now();
      } catch (err) {
        globalThis.__karvionMongoRetryAfter = Date.now() + 30000;
        console.error("MongoDB CRM hydration warning:", err instanceof Error ? err.message : "unknown error");
      } finally {
        globalThis.__karvionMongoHydrationPromise = undefined;
      }
    })();
  }

  await globalThis.__karvionMongoHydrationPromise;
}

async function syncCollectionRows(
  mongoDb: Db,
  collectionName: string,
  rows: Array<Record<string, unknown>>,
  keyFields: string | string[] = "id"
) {
  if (rows.length === 0) return;
  const keys = Array.isArray(keyFields) ? keyFields : [keyFields];
  const ops = rows.map((r) => {
    const filter: Record<string, unknown> = {};
    for (const k of keys) filter[k] = r[k];
    const updateDoc =
      keys.includes("id")
        ? { $set: r }
        : {
            $set: Object.fromEntries(Object.entries(r).filter(([k]) => k !== "id")),
            $setOnInsert: { id: r.id },
          };
    return {
      updateOne: {
        filter,
        update: updateDoc,
        upsert: true,
      },
    };
  });
  await mongoDb.collection(collectionName).bulkWrite(ops, { ordered: false });
}

async function syncAllSqliteCrmToMongo(mongoDb: Db) {
  const db = getDb();
  const enquiries = db.prepare("SELECT * FROM enquiries").all() as Array<Record<string, unknown>>;
  const enquiryNotes = db.prepare("SELECT * FROM enquiry_notes").all() as Array<Record<string, unknown>>;
  const customers = db.prepare("SELECT * FROM customers").all() as Array<Record<string, unknown>>;
  const customerNotes = db.prepare("SELECT * FROM customer_notes").all() as Array<Record<string, unknown>>;
  const crmEmails = db.prepare("SELECT * FROM crm_emails").all() as Array<Record<string, unknown>>;
  const crmActivities = db.prepare("SELECT * FROM crm_activities").all() as Array<Record<string, unknown>>;
  const supportTickets = db.prepare("SELECT * FROM support_tickets").all() as Array<Record<string, unknown>>;
  const ticketMessages = db.prepare("SELECT * FROM ticket_messages").all() as Array<Record<string, unknown>>;
  const emailLogs = db.prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 200").all() as Array<
    Record<string, unknown>
  >;

  await Promise.all([
    syncCollectionRows(mongoDb, "enquiries", enquiries, "id"),
    syncCollectionRows(mongoDb, "enquiry_notes", enquiryNotes),
    syncCollectionRows(mongoDb, "customers", customers, "email"),
    syncCollectionRows(mongoDb, "customer_notes", customerNotes),
    syncCollectionRows(mongoDb, "crm_emails", crmEmails, ["source", "external_id"]),
    syncCollectionRows(mongoDb, "crm_activities", crmActivities),
    syncCollectionRows(mongoDb, "support_tickets", supportTickets, "id"),
    syncCollectionRows(mongoDb, "ticket_messages", ticketMessages),
    syncCollectionRows(mongoDb, "email_logs", emailLogs),
  ]);
}

export async function syncEmailIdsToMongo(emailIds: string[]): Promise<void> {
  if (!isMongoConfigured() || emailIds.length === 0) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const placeholders = emailIds.map(() => "?").join(",");
    const emailRows = db
      .prepare(`SELECT * FROM crm_emails WHERE id IN (${placeholders})`)
      .all(...emailIds) as Array<Record<string, unknown>>;
    const enqIds = emailRows.map((r) => r.enquiry_id).filter(Boolean) as string[];
    const enqRows =
      enqIds.length > 0
        ? (db
            .prepare(`SELECT * FROM enquiries WHERE id IN (${enqIds.map(() => "?").join(",")})`)
            .all(...enqIds) as Array<Record<string, unknown>>)
        : [];
    const actRows = db
      .prepare(`SELECT * FROM crm_activities WHERE email_id IN (${placeholders}) ORDER BY created_at DESC LIMIT 25`)
      .all(...emailIds) as Array<Record<string, unknown>>;

    await Promise.all([
      syncCollectionRows(mongoDb, "crm_emails", emailRows, ["source", "external_id"]),
      syncCollectionRows(mongoDb, "enquiries", enqRows, "id"),
      syncCollectionRows(mongoDb, "crm_activities", actRows),
    ]);
  } catch (err) {
    console.error("MongoDB targeted email sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncSupportTicketToMongo(ticketId: string): Promise<void> {
  if (!isMongoConfigured() || !ticketId) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const ticketRows = db
      .prepare("SELECT * FROM support_tickets WHERE id = ?")
      .all(ticketId) as Array<Record<string, unknown>>;
    const msgRows = db
      .prepare("SELECT * FROM ticket_messages WHERE ticket_id = ?")
      .all(ticketId) as Array<Record<string, unknown>>;
    const logRows = db
      .prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 25")
      .all() as Array<Record<string, unknown>>;

    await Promise.all([
      syncCollectionRows(mongoDb, "support_tickets", ticketRows, "id"),
      syncCollectionRows(mongoDb, "ticket_messages", msgRows),
      syncCollectionRows(mongoDb, "email_logs", logRows),
    ]);
    globalThis.__karvionMongoLastSyncAt = Date.now();
  } catch (err) {
    console.error("MongoDB support ticket sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncCrmSnapshotToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await syncAllSqliteCrmToMongo(mongoDb);
  } catch (err) {
    console.error("MongoDB CRM sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteSupportTicketFromMongo(ticketId: string): Promise<void> {
  if (!isMongoConfigured() || !ticketId) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await Promise.all([
      mongoDb.collection("support_tickets").deleteOne({ id: ticketId }),
      mongoDb.collection("ticket_messages").deleteMany({ ticket_id: ticketId }),
    ]);
  } catch (err) {
    console.error("MongoDB ticket delete sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteEnquiriesFromMongo(enquiryIds: string[]): Promise<void> {
  if (!isMongoConfigured() || enquiryIds.length === 0) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await Promise.all([
      mongoDb.collection("enquiries").deleteMany({ id: { $in: enquiryIds } }),
      mongoDb.collection("enquiry_notes").deleteMany({ enquiry_id: { $in: enquiryIds } }),
      mongoDb
        .collection("crm_emails")
        .updateMany({ enquiry_id: { $in: enquiryIds } }, { $set: { is_deleted: 1, is_archived: 1, updated_at: new Date().toISOString() } }),
    ]);
  } catch (err) {
    console.error("MongoDB delete sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}
