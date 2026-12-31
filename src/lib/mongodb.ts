import { MongoClient, type Db } from "mongodb";
import { getDb } from "@/lib/db";

declare global {
  var __karvionMongoClientPromise: Promise<MongoClient> | undefined;
  var __karvionMongoHydrated: boolean | undefined;
  var __karvionMongoLastSyncAt: number | undefined;
  var __karvionMongoHydrationPromise: Promise<void> | undefined;
  var __karvionPublicCmsLastSyncAt: number | undefined;
  var __karvionPublicCmsPromise: Promise<void> | undefined;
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
      mongoDb.collection("cms_site_config").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("cms_services").createIndex({ slug: 1 }, { unique: true }),
      mongoDb.collection("cms_products").createIndex({ slug: 1 }, { unique: true }),
      mongoDb.collection("cms_projects").createIndex({ slug: 1 }, { unique: true }),
      mongoDb.collection("cms_blog_posts").createIndex({ slug: 1 }, { unique: true }),
      mongoDb.collection("cms_faqs").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("cms_testimonials").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("cms_seo_keywords").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("cms_announcements").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("announcement_events").createIndex({ dedupe_key: 1 }, { unique: true }),
      mongoDb.collection("announcement_events").createIndex({ announcement_id: 1, created_at: -1 }),
      mongoDb.collection("portal_users").createIndex({ email: 1 }, { unique: true }),
      mongoDb.collection("portal_tokens").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("client_engagements").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("client_services").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("client_invoices").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("portal_notifications").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("project_messages").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("newsletter_subscribers").createIndex({ email: 1 }, { unique: true }),
      mongoDb.collection("newsletter_subscribers").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("newsletter_deliveries").createIndex({ event_key: 1 }, { unique: true }),
      mongoDb.collection("popup_campaigns").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("popup_media").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("popup_events").createIndex({ dedupe_key: 1 }, { unique: true }),
      mongoDb.collection("site_secrets").createIndex({ secret_key: 1 }, { unique: true }),
      mongoDb.collection("ai_usage_logs").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ai_concierge_config").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ai_knowledge_entries").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ai_knowledge_documents").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ai_conversations").createIndex({ id: 1 }, { unique: true }),
      mongoDb.collection("ai_messages").createIndex({ id: 1 }, { unique: true }),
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

function applyPublicCmsRecordsToSqlite(
  db: ReturnType<typeof getDb>,
  records: {
    cmsConfigs: Array<Record<string, unknown>>;
    cmsServices: Array<Record<string, unknown>>;
    cmsProducts: Array<Record<string, unknown>>;
    cmsProjects: Array<Record<string, unknown>>;
    cmsBlogPosts: Array<Record<string, unknown>>;
    cmsFaqs: Array<Record<string, unknown>>;
    cmsTestimonials: Array<Record<string, unknown>>;
    cmsAnnouncements: Array<Record<string, unknown>>;
    pruneDeletedAnnouncements: boolean;
  }
) {
  const {
    cmsConfigs,
    cmsServices,
    cmsProducts,
    cmsProjects,
    cmsBlogPosts,
    cmsFaqs,
    cmsTestimonials,
    cmsAnnouncements,
    pruneDeletedAnnouncements,
  } = records;

  const upCfg = db.prepare(
    `INSERT INTO site_config (id, config_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       config_json = excluded.config_json,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= site_config.updated_at`
  );
  for (const cfg of cmsConfigs) {
    upCfg.run(String(cfg.id || "default"), String(cfg.config_json), String(cfg.updated_at || ""));
  }

  const upSvc = db.prepare(
    `INSERT INTO services (slug, division_slug, title, is_published, is_featured, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       division_slug = excluded.division_slug,
       title = excluded.title,
       is_published = excluded.is_published,
       is_featured = excluded.is_featured,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= services.updated_at`
  );
  for (const s of cmsServices) {
    upSvc.run(
      String(s.slug),
      String(s.division_slug),
      String(s.title),
      Number(s.is_published ?? 1),
      Number(s.is_featured ?? 0),
      String(s.data_json),
      String(s.updated_at || "")
    );
  }

  const upProd = db.prepare(
    `INSERT INTO products (slug, name, status, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name,
       status = excluded.status,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= products.updated_at`
  );
  for (const p of cmsProducts) {
    upProd.run(
      String(p.slug),
      String(p.name),
      String(p.status),
      Number(p.is_published ?? 1),
      String(p.data_json),
      String(p.updated_at || "")
    );
  }

  const upProj = db.prepare(
    `INSERT INTO projects (slug, title, category, is_featured, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       category = excluded.category,
       is_featured = excluded.is_featured,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= projects.updated_at`
  );
  for (const pr of cmsProjects) {
    upProj.run(
      String(pr.slug),
      String(pr.title),
      String(pr.category),
      Number(pr.is_featured ?? 0),
      Number(pr.is_published ?? 1),
      String(pr.data_json),
      String(pr.updated_at || "")
    );
  }

  const upBlog = db.prepare(
    `INSERT INTO blog_posts (slug, title, category, status, is_featured, published_at, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       category = excluded.category,
       status = excluded.status,
       is_featured = excluded.is_featured,
       published_at = excluded.published_at,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= blog_posts.updated_at`
  );
  for (const b of cmsBlogPosts) {
    upBlog.run(
      String(b.slug),
      String(b.title),
      String(b.category),
      String(b.status || "Published"),
      Number(b.is_featured ?? 0),
      String(b.published_at),
      String(b.data_json),
      String(b.updated_at || "")
    );
  }

  const upFaq = db.prepare(
    `INSERT INTO faqs (id, category, question, answer, display_order, is_published, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       category = excluded.category,
       question = excluded.question,
       answer = excluded.answer,
       display_order = excluded.display_order,
       is_published = excluded.is_published,
       updated_at = excluded.updated_at
     WHERE excluded.updated_at >= faqs.updated_at`
  );
  for (const f of cmsFaqs) {
    upFaq.run(
      String(f.id),
      String(f.category),
      String(f.question),
      String(f.answer),
      Number(f.display_order ?? 0),
      Number(f.is_published ?? 1),
      String(f.updated_at || "")
    );
  }

  const upTest = db.prepare(
    `INSERT INTO testimonials (
      id, client_name, organization, role, feedback, project_category,
      avatar_url, external_review_url, published_at, approval_status, is_featured,
      has_permission, is_verified, is_published, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       client_name = excluded.client_name,
       organization = excluded.organization,
       role = excluded.role,
       feedback = excluded.feedback,
       project_category = excluded.project_category,
       avatar_url = excluded.avatar_url,
       external_review_url = excluded.external_review_url,
       published_at = excluded.published_at,
       approval_status = excluded.approval_status,
       is_featured = excluded.is_featured,
       has_permission = excluded.has_permission,
       is_verified = excluded.is_verified,
       is_published = excluded.is_published`
  );
  for (const t of cmsTestimonials) {
    upTest.run(
      String(t.id),
      String(t.client_name),
      String(t.organization || ""),
      String(t.role || ""),
      String(t.feedback),
      String(t.project_category || "Custom Software"),
      t.avatar_url ? String(t.avatar_url) : null,
      t.external_review_url ? String(t.external_review_url) : null,
      t.published_at ? String(t.published_at) : null,
      String(t.approval_status || "Approved"),
      Number(t.is_featured ?? 0),
      Number(t.has_permission ?? 0),
      Number(t.is_verified ?? 0),
      Number(t.is_published ?? 0),
      String(t.created_at || new Date().toISOString())
    );
  }

  const upAnn = db.prepare(
    `INSERT INTO announcements (
      id, title, message, category, icon, cta_text, cta_url, start_at, expires_at,
      priority, priority_level, countdown_enabled, countdown_label,
      display_duration_sec, scrolling_enabled, scroll_speed, is_active, dismissible,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      message = excluded.message,
      category = excluded.category,
      icon = excluded.icon,
      cta_text = excluded.cta_text,
      cta_url = excluded.cta_url,
      start_at = excluded.start_at,
      expires_at = excluded.expires_at,
      priority = excluded.priority,
      priority_level = excluded.priority_level,
      countdown_enabled = excluded.countdown_enabled,
      countdown_label = excluded.countdown_label,
      display_duration_sec = excluded.display_duration_sec,
      scrolling_enabled = excluded.scrolling_enabled,
      scroll_speed = excluded.scroll_speed,
      is_active = excluded.is_active,
      dismissible = excluded.dismissible,
      updated_at = excluded.updated_at
    WHERE excluded.updated_at >= announcements.updated_at`
  );
  for (const a of cmsAnnouncements) {
    upAnn.run(
      String(a.id),
      String(a.title),
      String(a.message),
      String(a.category || "General Update"),
      String(a.icon || "sparkles"),
      String(a.cta_text || ""),
      String(a.cta_url || ""),
      a.start_at ? String(a.start_at) : null,
      a.expires_at ? String(a.expires_at) : null,
      Number(a.priority ?? 50),
      String(a.priority_level || (Number(a.priority ?? 50) >= 95 ? "Critical" : Number(a.priority ?? 50) >= 70 ? "High" : "Normal")),
      Number(a.countdown_enabled ?? 0),
      String(a.countdown_label || "Ends in"),
      Number(a.display_duration_sec ?? 7),
      Number(a.scrolling_enabled ?? 0),
      String(a.scroll_speed || "normal"),
      Number(a.is_active ?? 1),
      Number(a.dismissible ?? 1),
      String(a.created_at || new Date().toISOString()),
      String(a.updated_at || new Date().toISOString())
    );
  }
  if (pruneDeletedAnnouncements) {
    const mongoAnnIds = new Set(cmsAnnouncements.map((a) => String(a.id)));
    const localAnnRows = db.prepare("SELECT id FROM announcements").all() as Array<{ id: string }>;
    for (const row of localAnnRows) {
      if (!mongoAnnIds.has(row.id)) {
        db.prepare("DELETE FROM announcements WHERE id = ?").run(row.id);
        db.prepare("DELETE FROM announcement_events WHERE announcement_id = ?").run(row.id);
      }
    }
  }
}

/**
 * Lightweight MongoDB hydration for public SSR/ISR pages (only public CMS collections, 60s TTL).
 * Avoids downloading CRM emails, portal records, base64 popup media, and 5k+ event logs on public routes.
 */
export async function ensurePublicCmsHydrated(): Promise<void> {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;

  const lastSync = Math.max(globalThis.__karvionPublicCmsLastSyncAt || 0, globalThis.__karvionMongoLastSyncAt || 0);
  if (lastSync > 0 && (!process.env.VERCEL || Date.now() - lastSync < 60_000)) return;

  if (!globalThis.__karvionPublicCmsPromise) {
    globalThis.__karvionPublicCmsPromise = (async () => {
      try {
        const mongoDb = await getMongoDb();
        if (!mongoDb) return;
        const [
          cmsConfigs,
          cmsServices,
          cmsProducts,
          cmsProjects,
          cmsBlogPosts,
          cmsFaqs,
          cmsTestimonials,
          cmsAnnouncements,
        ] = await Promise.all([
          mongoDb.collection("cms_site_config").find({}).toArray(),
          mongoDb.collection("cms_services").find({}).toArray(),
          mongoDb.collection("cms_products").find({}).toArray(),
          mongoDb.collection("cms_projects").find({}).toArray(),
          mongoDb.collection("cms_blog_posts").find({}).toArray(),
          mongoDb.collection("cms_faqs").find({}).toArray(),
          mongoDb.collection("cms_testimonials").find({}).toArray(),
          mongoDb.collection("cms_announcements").find({}).toArray(),
        ]);

        const db = getDb();
        db.exec("BEGIN;");
        try {
          applyPublicCmsRecordsToSqlite(db, {
            cmsConfigs,
            cmsServices,
            cmsProducts,
            cmsProjects,
            cmsBlogPosts,
            cmsFaqs,
            cmsTestimonials,
            cmsAnnouncements,
            pruneDeletedAnnouncements: lastSync > 0,
          });
          db.exec("COMMIT;");
        } catch (err) {
          db.exec("ROLLBACK;");
          throw err;
        }
        globalThis.__karvionPublicCmsLastSyncAt = Date.now();
      } catch (err) {
        globalThis.__karvionMongoRetryAfter = Date.now() + 30000;
        console.error("MongoDB public CMS hydration warning:", err instanceof Error ? err.message : "unknown error");
      } finally {
        globalThis.__karvionPublicCmsPromise = undefined;
      }
    })();
  }

  await globalThis.__karvionPublicCmsPromise;
}

export async function ensureMongoHydrated(options?: { forceRefresh?: boolean; hardRefresh?: boolean }): Promise<void> {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;

  const isInitial = !globalThis.__karvionMongoHydrated;
  const lastSyncAt = globalThis.__karvionMongoLastSyncAt || 0;
  const ageMs = Date.now() - lastSyncAt;
  const shouldRefresh =
    isInitial ||
    Boolean(options?.hardRefresh) ||
    (Boolean(options?.forceRefresh) && ageMs > 15_000) ||
    (Boolean(process.env.VERCEL) && ageMs > 20_000);

  if (!shouldRefresh) return;

  if (!globalThis.__karvionMongoHydrationPromise) {
    globalThis.__karvionMongoHydrationPromise = (async () => {
      try {
        const mongoDb = await getMongoDb();
        if (!mongoDb) return;

        const [
          customers,
          customerNotes,
          enquiries,
          enquiryNotes,
          tickets,
          ticketMsgs,
          emails,
          activities,
          emailLogs,
          cmsConfigs,
          cmsServices,
          cmsProducts,
          cmsProjects,
          cmsBlogPosts,
          cmsFaqs,
          cmsTestimonials,
          cmsKeywords,
          cmsAnnouncements,
          annEvents,
          portalUsers,
          portalTokens,
          clientEngagements,
          clientServices,
          clientInvoices,
          portalNotifications,
          projectMessages,
          newsletterSubscribers,
          newsletterDeliveries,
          popupCampaigns,
          popupMedia,
          popupEvents,
          siteSecrets,
          aiUsageLogs,
          aiConciergeConfigs,
          aiKnowledgeEntries,
          aiKnowledgeDocs,
          aiConversations,
          aiMessages,
        ] = await Promise.all([
          mongoDb.collection("customers").find({}).toArray(),
          mongoDb.collection("customer_notes").find({}).toArray(),
          mongoDb.collection("enquiries").find({}).toArray(),
          mongoDb.collection("enquiry_notes").find({}).toArray(),
          mongoDb.collection("support_tickets").find({}).toArray(),
          mongoDb.collection("ticket_messages").find({}).toArray(),
          mongoDb.collection("crm_emails").find({}).toArray(),
          mongoDb.collection("crm_activities").find({}).toArray(),
          mongoDb.collection("email_logs").find({}).sort({ created_at: -1 }).limit(200).toArray(),
          mongoDb.collection("cms_site_config").find({}).toArray(),
          mongoDb.collection("cms_services").find({}).toArray(),
          mongoDb.collection("cms_products").find({}).toArray(),
          mongoDb.collection("cms_projects").find({}).toArray(),
          mongoDb.collection("cms_blog_posts").find({}).toArray(),
          mongoDb.collection("cms_faqs").find({}).toArray(),
          mongoDb.collection("cms_testimonials").find({}).toArray(),
          mongoDb.collection("cms_seo_keywords").find({}).toArray(),
          mongoDb.collection("cms_announcements").find({}).toArray(),
          mongoDb.collection("announcement_events").find({}).sort({ created_at: -1 }).limit(5000).toArray(),
          mongoDb.collection("portal_users").find({}).toArray(),
          mongoDb.collection("portal_tokens").find({}).sort({ created_at: -1 }).limit(500).toArray(),
          mongoDb.collection("client_engagements").find({}).toArray(),
          mongoDb.collection("client_services").find({}).toArray(),
          mongoDb.collection("client_invoices").find({}).toArray(),
          mongoDb.collection("portal_notifications").find({}).sort({ created_at: -1 }).limit(1000).toArray(),
          mongoDb.collection("project_messages").find({}).toArray(),
          mongoDb.collection("newsletter_subscribers").find({}).toArray(),
          mongoDb.collection("newsletter_deliveries").find({}).sort({ created_at: -1 }).limit(250).toArray(),
          mongoDb.collection("popup_campaigns").find({}).toArray(),
          mongoDb.collection("popup_media").find({}).sort({ created_at: -1 }).limit(80).toArray(),
          mongoDb.collection("popup_events").find({}).sort({ created_at: -1 }).limit(5000).toArray(),
          mongoDb.collection("site_secrets").find({}).toArray(),
          mongoDb.collection("ai_usage_logs").find({}).sort({ created_at: -1 }).limit(1000).toArray(),
          mongoDb.collection("ai_concierge_config").find({}).toArray(),
          mongoDb.collection("ai_knowledge_entries").find({}).toArray(),
          mongoDb.collection("ai_knowledge_documents").find({}).toArray(),
          mongoDb.collection("ai_conversations").find({}).sort({ updated_at: -1 }).limit(500).toArray(),
          mongoDb.collection("ai_messages").find({}).sort({ created_at: -1 }).limit(2500).toArray(),
        ]);

        const db = getDb();
        db.exec("BEGIN;");
        try {
          const delCustById = db.prepare("DELETE FROM customers WHERE id = ? AND email != ?");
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
            const custId = String(c.id);
            const custEmail = String(c.email).toLowerCase();
            delCustById.run(custId, custEmail);
            upCust.run(
              custId,
              custEmail,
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
              message_id, received_at, duplicate_of, additional_requirements_json, lead_score,
              lead_priority, lead_score_json, lead_priority_override, assigned_to,
              utm_source, utm_medium, utm_campaign, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              follow_up_at = excluded.follow_up_at,
              is_read = excluded.is_read,
              is_starred = excluded.is_starred,
              is_important = excluded.is_important,
              is_archived = excluded.is_archived,
              category = excluded.category,
              lead_score = excluded.lead_score,
              lead_priority = excluded.lead_priority,
              lead_score_json = excluded.lead_score_json,
              lead_priority_override = excluded.lead_priority_override,
              assigned_to = excluded.assigned_to,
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
              e.additional_requirements_json ? String(e.additional_requirements_json) : null,
              Number(e.lead_score ?? 40),
              String(e.lead_priority || "Medium Priority"),
              e.lead_score_json ? String(e.lead_score_json) : null,
              Number(e.lead_priority_override || 0),
              e.assigned_to ? String(e.assigned_to) : null,
              e.utm_source ? String(e.utm_source) : null,
              e.utm_medium ? String(e.utm_medium) : null,
              e.utm_campaign ? String(e.utm_campaign) : null,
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
            `INSERT OR IGNORE INTO email_logs (
              id, template_key, recipient_email, subject, status, detail,
              reference_code, trigger_event, attempt_count, failure_category, message_id, idempotency_key, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          );
          for (const l of emailLogs) {
            upLog.run(
              String(l.id),
              String(l.template_key),
              String(l.recipient_email),
              String(l.subject),
              String(l.status),
              l.detail ? String(l.detail) : null,
              l.reference_code ? String(l.reference_code) : null,
              l.trigger_event ? String(l.trigger_event) : null,
              typeof l.attempt_count === "number" ? l.attempt_count : 1,
              l.failure_category ? String(l.failure_category) : null,
              l.message_id ? String(l.message_id) : null,
              l.idempotency_key ? String(l.idempotency_key) : null,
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

          // Hydrate CMS collections (MongoDB wins when updated_at >= SQLite)
          applyPublicCmsRecordsToSqlite(db, {
            cmsConfigs,
            cmsServices,
            cmsProducts,
            cmsProjects,
            cmsBlogPosts,
            cmsFaqs,
            cmsTestimonials,
            cmsAnnouncements,
            pruneDeletedAnnouncements: !isInitial,
          });

          const upKw = db.prepare(
            `INSERT INTO seo_keywords (id, keyword, intent, service_category, target_url, market, priority, data_json, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               keyword = excluded.keyword,
               intent = excluded.intent,
               service_category = excluded.service_category,
               target_url = excluded.target_url,
               market = excluded.market,
               priority = excluded.priority,
               data_json = excluded.data_json,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= seo_keywords.updated_at`
          );
          for (const kw of cmsKeywords) {
            upKw.run(
              String(kw.id),
              String(kw.keyword),
              String(kw.intent),
              String(kw.service_category),
              String(kw.target_url),
              String(kw.market || "Global"),
              String(kw.priority || "Medium"),
              String(kw.data_json),
              String(kw.updated_at || "")
            );
          }

          const upAnnEv = db.prepare(
            `INSERT OR IGNORE INTO announcement_events (
              id, announcement_id, event_type, visitor_hash, device_category, dedupe_key, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          for (const ev of annEvents) {
            upAnnEv.run(
              String(ev.id),
              String(ev.announcement_id),
              String(ev.event_type),
              String(ev.visitor_hash),
              String(ev.device_category || "Desktop"),
              String(ev.dedupe_key),
              String(ev.created_at)
            );
          }

          const delSubById = db.prepare("DELETE FROM newsletter_subscribers WHERE id = ? AND email != ?");
          const upSub = db.prepare(
            `INSERT INTO newsletter_subscribers (
              id, email, status, topics, subscriber_name, confirm_token_hash, unsubscribe_token_hash, consented_at, confirmed_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET
              status = excluded.status,
              topics = excluded.topics,
              subscriber_name = excluded.subscriber_name,
              confirm_token_hash = excluded.confirm_token_hash,
              unsubscribe_token_hash = excluded.unsubscribe_token_hash,
              consented_at = excluded.consented_at,
              confirmed_at = excluded.confirmed_at,
              updated_at = excluded.updated_at
            WHERE COALESCE(excluded.updated_at, '') >= COALESCE(newsletter_subscribers.updated_at, '')`
          );
          for (const sub of newsletterSubscribers) {
            const subId = String(sub.id);
            const subEmail = String(sub.email).toLowerCase();
            delSubById.run(subId, subEmail);
            upSub.run(
              subId,
              subEmail,
              String(sub.status || "Pending"),
              String(sub.topics || "all"),
              String(sub.subscriber_name || ""),
              sub.confirm_token_hash ? String(sub.confirm_token_hash) : null,
              sub.unsubscribe_token_hash ? String(sub.unsubscribe_token_hash) : null,
              String(sub.consented_at || new Date().toISOString()),
              sub.confirmed_at ? String(sub.confirmed_at) : null,
              String(sub.updated_at || sub.confirmed_at || sub.consented_at || "")
            );
          }
          if (!isInitial) {
            const mongoSubIds = new Set(newsletterSubscribers.map((sub) => String(sub.id)));
            const localSubRows = db.prepare("SELECT id FROM newsletter_subscribers").all() as Array<{ id: string }>;
            for (const row of localSubRows) {
              if (!mongoSubIds.has(row.id)) {
                db.prepare("DELETE FROM newsletter_subscribers WHERE id = ?").run(row.id);
              }
            }
          }

          const delDelivById = db.prepare("DELETE FROM newsletter_deliveries WHERE id = ? AND event_key != ?");
          const upDeliv = db.prepare(
            `INSERT INTO newsletter_deliveries (
              id, event_key, event_type, title, target_url, recipient_count, sent_count, failed_count, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(event_key) DO UPDATE SET
              recipient_count = excluded.recipient_count,
              sent_count = excluded.sent_count,
              failed_count = excluded.failed_count,
              status = excluded.status,
              created_at = excluded.created_at
            WHERE excluded.created_at >= newsletter_deliveries.created_at`
          );
          for (const d of newsletterDeliveries) {
            const delivId = String(d.id);
            const delivKey = String(d.event_key);
            delDelivById.run(delivId, delivKey);
            upDeliv.run(
              delivId,
              delivKey,
              String(d.event_type),
              String(d.title),
              String(d.target_url),
              Number(d.recipient_count || 0),
              Number(d.sent_count || 0),
              Number(d.failed_count || 0),
              String(d.status || "SENT"),
              String(d.created_at || new Date().toISOString())
            );
          }
          if (!isInitial && newsletterDeliveries.length < 250) {
            const mongoDelivIds = new Set(newsletterDeliveries.map((d) => String(d.id)));
            const localDelivRows = db.prepare("SELECT id FROM newsletter_deliveries").all() as Array<{ id: string }>;
            for (const row of localDelivRows) {
              if (!mongoDelivIds.has(row.id)) {
                db.prepare("DELETE FROM newsletter_deliveries WHERE id = ?").run(row.id);
              }
            }
          }

          const delUserById = db.prepare("DELETE FROM users WHERE id = ? AND email != ?");
          const upPortalUser = db.prepare(
            `INSERT INTO users (
              id, email, password_hash, full_name, role, is_active, email_verified,
              company_name, phone, failed_attempts, locked_until, last_login_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, 'CLIENT', ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET
              password_hash = excluded.password_hash,
              full_name = excluded.full_name,
              is_active = excluded.is_active,
              email_verified = excluded.email_verified,
              company_name = excluded.company_name,
              phone = excluded.phone,
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= users.updated_at`
          );
          for (const pu of portalUsers) {
            const puId = String(pu.id);
            const puEmail = String(pu.email).toLowerCase();
            delUserById.run(puId, puEmail);
            upPortalUser.run(
              puId,
              puEmail,
              String(pu.password_hash),
              String(pu.full_name),
              Number(pu.is_active ?? 1),
              Number(pu.email_verified ?? 1),
              pu.company_name ? String(pu.company_name) : null,
              pu.phone ? String(pu.phone) : null,
              Number(pu.failed_attempts ?? 0),
              pu.locked_until ? String(pu.locked_until) : null,
              pu.last_login_at ? String(pu.last_login_at) : null,
              String(pu.created_at),
              String(pu.updated_at || pu.created_at)
            );
          }

          const delPTokenByHash = db.prepare("DELETE FROM portal_tokens WHERE token_hash = ? AND id != ?");
          const upPToken = db.prepare(
            `INSERT INTO portal_tokens (id, user_id, email, token_type, token_hash, expires_at, used_at, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET used_at = excluded.used_at`
          );
          for (const pt of portalTokens) {
            const ptId = String(pt.id);
            const ptHash = String(pt.token_hash);
            delPTokenByHash.run(ptHash, ptId);
            upPToken.run(
              ptId,
              String(pt.user_id),
              String(pt.email),
              String(pt.token_type),
              ptHash,
              String(pt.expires_at),
              pt.used_at ? String(pt.used_at) : null,
              String(pt.created_at)
            );
          }

          const delEngByCode = db.prepare("DELETE FROM client_engagements WHERE project_code = ? AND id != ?");
          const upEng = db.prepare(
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
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= client_engagements.updated_at`
          );
          for (const ce of clientEngagements) {
            const ceId = String(ce.id);
            const ceCode = String(ce.project_code);
            delEngByCode.run(ceCode, ceId);
            upEng.run(
              ceId,
              String(ce.client_email).toLowerCase(),
              ceCode,
              String(ce.title),
              String(ce.division),
              String(ce.status),
              Number(ce.progress_pct ?? 0),
              ce.deadline_at ? String(ce.deadline_at) : null,
              ce.enquiry_id ? String(ce.enquiry_id) : null,
              String(ce.data_json),
              String(ce.updated_at)
            );
          }

          const upCSvc = db.prepare(
            `INSERT INTO client_services (
              id, client_email, service_name, plan_tier, billing_cycle, status,
              started_at, expires_at, renewal_requested, renewal_note, notes, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              expires_at = excluded.expires_at,
              renewal_requested = excluded.renewal_requested,
              renewal_note = excluded.renewal_note,
              notes = excluded.notes,
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= client_services.updated_at`
          );
          for (const cs of clientServices) {
            upCSvc.run(
              String(cs.id),
              String(cs.client_email).toLowerCase(),
              String(cs.service_name),
              String(cs.plan_tier || "Standard"),
              String(cs.billing_cycle || "Quarterly"),
              String(cs.status || "Active"),
              String(cs.started_at),
              cs.expires_at ? String(cs.expires_at) : null,
              Number(cs.renewal_requested ?? 0),
              String(cs.renewal_note || ""),
              String(cs.notes || ""),
              String(cs.created_at),
              String(cs.updated_at || cs.created_at)
            );
          }

          const delInvByNum = db.prepare("DELETE FROM client_invoices WHERE invoice_number = ? AND id != ?");
          const upCInv = db.prepare(
            `INSERT INTO client_invoices (
              id, client_email, project_code, invoice_number, title, description, amount_display, currency,
              status, due_date, paid_at, receipt_ref, document_id, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              paid_at = excluded.paid_at,
              receipt_ref = excluded.receipt_ref,
              document_id = excluded.document_id,
              updated_at = excluded.updated_at
            WHERE excluded.updated_at >= client_invoices.updated_at`
          );
          for (const ci of clientInvoices) {
            const ciId = String(ci.id);
            const ciNum = String(ci.invoice_number);
            delInvByNum.run(ciNum, ciId);
            upCInv.run(
              ciId,
              String(ci.client_email).toLowerCase(),
              String(ci.project_code || ""),
              ciNum,
              String(ci.title),
              String(ci.description || ""),
              String(ci.amount_display),
              String(ci.currency || "USD"),
              String(ci.status || "Unpaid"),
              ci.due_date ? String(ci.due_date) : null,
              ci.paid_at ? String(ci.paid_at) : null,
              String(ci.receipt_ref || ""),
              ci.document_id ? String(ci.document_id) : null,
              String(ci.created_at),
              String(ci.updated_at || ci.created_at)
            );
          }

          const upPNotif = db.prepare(
            `INSERT INTO portal_notifications (id, client_email, category, title, message, href, is_read, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET is_read = excluded.is_read`
          );
          for (const pn of portalNotifications) {
            upPNotif.run(
              String(pn.id),
              String(pn.client_email).toLowerCase(),
              String(pn.category || "project_update"),
              String(pn.title),
              String(pn.message),
              String(pn.href || "/portal/"),
              Number(pn.is_read ?? 0),
              String(pn.created_at)
            );
          }

          const upPMsg = db.prepare(
            `INSERT OR IGNORE INTO project_messages (id, engagement_id, sender_type, sender_name, sender_email, message_text, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          for (const pm of projectMessages) {
            upPMsg.run(
              String(pm.id),
              String(pm.engagement_id),
              String(pm.sender_type),
              String(pm.sender_name),
              String(pm.sender_email),
              String(pm.message_text),
              String(pm.created_at)
            );
          }

          const upPopup = db.prepare(
            `INSERT INTO popup_campaigns (id, name, status, priority, start_at, expires_at, data_json, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               name = excluded.name,
               status = excluded.status,
               priority = excluded.priority,
               start_at = excluded.start_at,
               expires_at = excluded.expires_at,
               data_json = excluded.data_json,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= popup_campaigns.updated_at`
          );
          for (const pc of popupCampaigns) {
            upPopup.run(
              String(pc.id),
              String(pc.name),
              String(pc.status || "Draft"),
              Number(pc.priority ?? 50),
              pc.start_at ? String(pc.start_at) : null,
              pc.expires_at ? String(pc.expires_at) : null,
              String(pc.data_json),
              String(pc.created_at || new Date().toISOString()),
              String(pc.updated_at || new Date().toISOString())
            );
          }
          if (!isInitial) {
            const mongoPopupIds = new Set(popupCampaigns.map((pc) => String(pc.id)));
            const localPopupRows = db.prepare("SELECT id FROM popup_campaigns").all() as Array<{ id: string }>;
            for (const row of localPopupRows) {
              if (!mongoPopupIds.has(row.id)) {
                db.prepare("DELETE FROM popup_campaigns WHERE id = ?").run(row.id);
                db.prepare("DELETE FROM popup_events WHERE popup_id = ?").run(row.id);
              }
            }
          }

          const upPMedia = db.prepare(
            `INSERT OR IGNORE INTO popup_media (id, file_name, mime_type, size_bytes, width, height, sha256, data_base64, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          );
          for (const pmAsset of popupMedia) {
            upPMedia.run(
              String(pmAsset.id),
              String(pmAsset.file_name),
              String(pmAsset.mime_type),
              Number(pmAsset.size_bytes || 0),
              Number(pmAsset.width || 0),
              Number(pmAsset.height || 0),
              String(pmAsset.sha256 || ""),
              String(pmAsset.data_base64 || ""),
              String(pmAsset.created_at || new Date().toISOString())
            );
          }
          if (!isInitial) {
            const mongoMediaIds = new Set(popupMedia.map((m) => String(m.id)));
            const localMediaRows = db.prepare("SELECT id FROM popup_media").all() as Array<{ id: string }>;
            for (const row of localMediaRows) {
              if (!mongoMediaIds.has(row.id)) {
                db.prepare("DELETE FROM popup_media WHERE id = ?").run(row.id);
              }
            }
          }

          const upPEvent = db.prepare(
            `INSERT OR IGNORE INTO popup_events (id, popup_id, event_type, visitor_hash, device_category, page_path, dedupe_key, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          );
          for (const pev of popupEvents) {
            upPEvent.run(
              String(pev.id),
              String(pev.popup_id),
              String(pev.event_type),
              String(pev.visitor_hash),
              String(pev.device_category || "Desktop"),
              String(pev.page_path || "/"),
              String(pev.dedupe_key),
              String(pev.created_at)
            );
          }

          const upSecret = db.prepare(
            `INSERT INTO site_secrets (secret_key, encrypted_value, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(secret_key) DO UPDATE SET
               encrypted_value = excluded.encrypted_value,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= site_secrets.updated_at`
          );
          for (const sec of siteSecrets) {
            upSecret.run(
              String(sec.secret_key),
              String(sec.encrypted_value),
              String(sec.updated_at || new Date().toISOString())
            );
          }

          const upAiLog = db.prepare(
            `INSERT OR IGNORE INTO ai_usage_logs (id, feature, provider, status, tokens_total, latency_ms, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          for (const a of aiUsageLogs) {
            upAiLog.run(
              String(a.id),
              String(a.feature),
              String(a.provider),
              String(a.status),
              Number(a.tokens_total || 0),
              Number(a.latency_ms || 0),
              String(a.created_at)
            );
          }

          const upAiCfg = db.prepare(
            `INSERT INTO ai_concierge_config (id, data_json, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
             WHERE excluded.updated_at >= ai_concierge_config.updated_at`
          );
          for (const ac of aiConciergeConfigs) {
            upAiCfg.run(String(ac.id), String(ac.data_json), String(ac.updated_at || new Date().toISOString()));
          }

          const upAiKb = db.prepare(
            `INSERT INTO ai_knowledge_entries (id, category, title, content, source, source_url, doc_id, status, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               category = excluded.category,
               title = excluded.title,
               content = excluded.content,
               source = excluded.source,
               source_url = excluded.source_url,
               doc_id = excluded.doc_id,
               status = excluded.status,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= ai_knowledge_entries.updated_at`
          );
          for (const kb of aiKnowledgeEntries) {
            upAiKb.run(
              String(kb.id),
              String(kb.category),
              String(kb.title),
              String(kb.content),
              String(kb.source || "Admin Entry"),
              String(kb.source_url || "/"),
              kb.doc_id ? String(kb.doc_id) : null,
              String(kb.status || "Active"),
              String(kb.created_at || new Date().toISOString()),
              String(kb.updated_at || new Date().toISOString())
            );
          }
          if (!isInitial) {
            const mongoKbIds = new Set(aiKnowledgeEntries.map((k) => String(k.id)));
            const localKbRows = db.prepare("SELECT id FROM ai_knowledge_entries").all() as Array<{ id: string }>;
            for (const row of localKbRows) {
              if (!mongoKbIds.has(row.id)) {
                db.prepare("DELETE FROM ai_knowledge_entries WHERE id = ?").run(row.id);
              }
            }
          }

          const upAiDoc = db.prepare(
            `INSERT INTO ai_knowledge_documents (id, file_name, mime_type, size_bytes, extracted_text, status, entry_id, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               extracted_text = excluded.extracted_text,
               status = excluded.status,
               entry_id = excluded.entry_id,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= ai_knowledge_documents.updated_at`
          );
          for (const doc of aiKnowledgeDocs) {
            upAiDoc.run(
              String(doc.id),
              String(doc.file_name),
              String(doc.mime_type),
              Number(doc.size_bytes || 0),
              String(doc.extracted_text || ""),
              String(doc.status || "PendingReview"),
              doc.entry_id ? String(doc.entry_id) : null,
              String(doc.created_at || new Date().toISOString()),
              String(doc.updated_at || new Date().toISOString())
            );
          }

          const upAiConv = db.prepare(
            `INSERT INTO ai_conversations (id, session_key, page_path, intent, lead_status, lead_ref, message_count, summary, expires_at, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               intent = excluded.intent,
               lead_status = excluded.lead_status,
               lead_ref = excluded.lead_ref,
               message_count = excluded.message_count,
               summary = excluded.summary,
               updated_at = excluded.updated_at
             WHERE excluded.updated_at >= ai_conversations.updated_at`
          );
          for (const cv of aiConversations) {
            upAiConv.run(
              String(cv.id),
              String(cv.session_key),
              String(cv.page_path || "/"),
              String(cv.intent || "general"),
              String(cv.lead_status || "None"),
              String(cv.lead_ref || ""),
              Number(cv.message_count || 0),
              String(cv.summary || ""),
              String(cv.expires_at),
              String(cv.created_at),
              String(cv.updated_at)
            );
          }

          const upAiMsg = db.prepare(
            `INSERT INTO ai_messages (id, conversation_id, role, content, intent, sources_json, links_json, latency_ms, provider_used, is_unanswered, feedback, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET feedback = excluded.feedback`
          );
          for (const msg of aiMessages) {
            upAiMsg.run(
              String(msg.id),
              String(msg.conversation_id),
              String(msg.role),
              String(msg.content),
              String(msg.intent || ""),
              String(msg.sources_json || "[]"),
              String(msg.links_json || "[]"),
              Number(msg.latency_ms || 0),
              String(msg.provider_used || ""),
              Number(msg.is_unanswered || 0),
              Number(msg.feedback || 0),
              String(msg.created_at)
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
          await syncAllSqliteCmsDefaultsToMongo(mongoDb);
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

async function insertMissingCollectionRows(
  mongoDb: Db,
  collectionName: string,
  rows: Array<Record<string, unknown>>,
  keyField: string
) {
  if (rows.length === 0) return;
  const ops = rows.map((r) => ({
    updateOne: {
      filter: { [keyField]: r[keyField] },
      update: { $setOnInsert: r },
      upsert: true,
    },
  }));
  await mongoDb.collection(collectionName).bulkWrite(ops, { ordered: false });
}

async function syncAllSqliteCmsDefaultsToMongo(mongoDb: Db) {
  const db = getDb();
  await Promise.all([
    insertMissingCollectionRows(mongoDb, "cms_site_config", db.prepare("SELECT * FROM site_config").all() as Array<Record<string, unknown>>, "id"),
    insertMissingCollectionRows(mongoDb, "cms_services", db.prepare("SELECT * FROM services").all() as Array<Record<string, unknown>>, "slug"),
    insertMissingCollectionRows(mongoDb, "cms_products", db.prepare("SELECT * FROM products").all() as Array<Record<string, unknown>>, "slug"),
    insertMissingCollectionRows(mongoDb, "cms_projects", db.prepare("SELECT * FROM projects").all() as Array<Record<string, unknown>>, "slug"),
    insertMissingCollectionRows(mongoDb, "cms_blog_posts", db.prepare("SELECT * FROM blog_posts").all() as Array<Record<string, unknown>>, "slug"),
    insertMissingCollectionRows(mongoDb, "cms_faqs", db.prepare("SELECT * FROM faqs").all() as Array<Record<string, unknown>>, "id"),
    insertMissingCollectionRows(mongoDb, "cms_testimonials", db.prepare("SELECT * FROM testimonials").all() as Array<Record<string, unknown>>, "id"),
    insertMissingCollectionRows(mongoDb, "cms_seo_keywords", db.prepare("SELECT * FROM seo_keywords").all() as Array<Record<string, unknown>>, "id"),
    insertMissingCollectionRows(mongoDb, "cms_announcements", db.prepare("SELECT * FROM announcements").all() as Array<Record<string, unknown>>, "id"),
  ]);
}

export async function syncCmsToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    await Promise.all([
      syncCollectionRows(mongoDb, "cms_site_config", db.prepare("SELECT * FROM site_config").all() as Array<Record<string, unknown>>, "id"),
      syncCollectionRows(mongoDb, "cms_services", db.prepare("SELECT * FROM services").all() as Array<Record<string, unknown>>, "slug"),
      syncCollectionRows(mongoDb, "cms_products", db.prepare("SELECT * FROM products").all() as Array<Record<string, unknown>>, "slug"),
      syncCollectionRows(mongoDb, "cms_projects", db.prepare("SELECT * FROM projects").all() as Array<Record<string, unknown>>, "slug"),
      syncCollectionRows(mongoDb, "cms_blog_posts", db.prepare("SELECT * FROM blog_posts").all() as Array<Record<string, unknown>>, "slug"),
      syncCollectionRows(mongoDb, "cms_faqs", db.prepare("SELECT * FROM faqs").all() as Array<Record<string, unknown>>, "id"),
      syncCollectionRows(mongoDb, "cms_testimonials", db.prepare("SELECT * FROM testimonials").all() as Array<Record<string, unknown>>, "id"),
      syncCollectionRows(mongoDb, "cms_seo_keywords", db.prepare("SELECT * FROM seo_keywords").all() as Array<Record<string, unknown>>, "id"),
      syncCollectionRows(mongoDb, "cms_announcements", db.prepare("SELECT * FROM announcements").all() as Array<Record<string, unknown>>, "id"),
    ]);
    globalThis.__karvionMongoLastSyncAt = Date.now();
  } catch (err) {
    console.error("MongoDB CMS sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteCmsDocFromMongo(
  collectionName: "cms_faqs" | "cms_testimonials" | "cms_seo_keywords" | "cms_announcements",
  id: string
): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection(collectionName).deleteOne({ id });
    if (collectionName === "cms_announcements") {
      await mongoDb.collection("announcement_events").deleteMany({ announcement_id: id });
    }
  } catch (err) {
    console.error("MongoDB CMS delete sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncAnnouncementEventToMongo(dedupeKey: string): Promise<void> {
  if (!isMongoConfigured() || !dedupeKey) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const rows = getDb()
      .prepare("SELECT * FROM announcement_events WHERE dedupe_key = ?")
      .all(dedupeKey) as Array<Record<string, unknown>>;
    await syncCollectionRows(mongoDb, "announcement_events", rows, "dedupe_key");
  } catch (err) {
    console.error("MongoDB announcement event sync warning:", err instanceof Error ? err.message : "unknown error");
  }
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
  const portalUsers = db.prepare("SELECT * FROM users WHERE role = 'CLIENT'").all() as Array<Record<string, unknown>>;
  const portalTokens = db.prepare("SELECT * FROM portal_tokens ORDER BY created_at DESC LIMIT 500").all() as Array<Record<string, unknown>>;
  const clientEngagements = db.prepare("SELECT * FROM client_engagements").all() as Array<Record<string, unknown>>;
  const clientServices = db.prepare("SELECT * FROM client_services").all() as Array<Record<string, unknown>>;
  const clientInvoices = db.prepare("SELECT * FROM client_invoices").all() as Array<Record<string, unknown>>;
  const portalNotifications = db.prepare("SELECT * FROM portal_notifications ORDER BY created_at DESC LIMIT 1000").all() as Array<Record<string, unknown>>;
  const projectMessages = db.prepare("SELECT * FROM project_messages").all() as Array<Record<string, unknown>>;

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
    syncCollectionRows(mongoDb, "portal_users", portalUsers, "email"),
    syncCollectionRows(mongoDb, "portal_tokens", portalTokens, "id"),
    syncCollectionRows(mongoDb, "client_engagements", clientEngagements, "id"),
    syncCollectionRows(mongoDb, "client_services", clientServices, "id"),
    syncCollectionRows(mongoDb, "client_invoices", clientInvoices, "id"),
    syncCollectionRows(mongoDb, "portal_notifications", portalNotifications, "id"),
    syncCollectionRows(mongoDb, "project_messages", projectMessages, "id"),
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

export async function syncNewsletterToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const subs = db.prepare("SELECT * FROM newsletter_subscribers").all() as Array<Record<string, unknown>>;
    const deliveries = db.prepare("SELECT * FROM newsletter_deliveries ORDER BY created_at DESC LIMIT 250").all() as Array<
      Record<string, unknown>
    >;
    const logs = db.prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 200").all() as Array<
      Record<string, unknown>
    >;
    await Promise.all([
      syncCollectionRows(mongoDb, "newsletter_subscribers", subs, "email"),
      syncCollectionRows(mongoDb, "newsletter_deliveries", deliveries, "event_key"),
      syncCollectionRows(mongoDb, "email_logs", logs, "id"),
    ]);
    globalThis.__karvionMongoLastSyncAt = Date.now();
  } catch (err) {
    console.error("MongoDB newsletter sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteNewsletterSubscriberFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("newsletter_subscribers").deleteOne({ id });
  } catch (err) {
    console.error("MongoDB subscriber delete sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteNewsletterDeliveryFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("newsletter_deliveries").deleteOne({ id });
  } catch (err) {
    console.error("MongoDB delivery delete sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function clearFailedNewsletterDeliveriesFromMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("newsletter_deliveries").deleteMany({ status: "FAILED" });
  } catch (err) {
    console.error("MongoDB failed delivery clear sync warning:", err instanceof Error ? err.message : "unknown error");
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

export async function syncPopupsToMongo(includeEvents = true): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const campaigns = db.prepare("SELECT * FROM popup_campaigns").all() as Array<Record<string, unknown>>;
    const tasks: Promise<unknown>[] = [syncCollectionRows(mongoDb, "popup_campaigns", campaigns, "id")];
    if (includeEvents) {
      const events = db
        .prepare("SELECT * FROM popup_events ORDER BY created_at DESC LIMIT 5000")
        .all() as Array<Record<string, unknown>>;
      tasks.push(syncCollectionRows(mongoDb, "popup_events", events, "dedupe_key"));
    }
    await Promise.all(tasks);
    globalThis.__karvionMongoLastSyncAt = Date.now();
  } catch (err) {
    console.error("MongoDB popup sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncPopupMediaToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (globalThis.__karvionMongoRetryAfter && Date.now() < globalThis.__karvionMongoRetryAfter) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const media = db
      .prepare("SELECT * FROM popup_media ORDER BY created_at DESC LIMIT 80")
      .all() as Array<Record<string, unknown>>;
    await syncCollectionRows(mongoDb, "popup_media", media, "id");
    globalThis.__karvionMongoLastSyncAt = Date.now();
  } catch (err) {
    console.error("MongoDB popup media sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deletePopupFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await Promise.all([
      mongoDb.collection("popup_campaigns").deleteOne({ id }),
      mongoDb.collection("popup_events").deleteMany({ popup_id: id }),
    ]);
  } catch (err) {
    console.error("MongoDB popup delete warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deletePopupMediaFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("popup_media").deleteOne({ id });
  } catch (err) {
    console.error("MongoDB popup media delete warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncSiteSecretsToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const rows = getDb().prepare("SELECT * FROM site_secrets").all() as Array<Record<string, unknown>>;
    await syncCollectionRows(mongoDb, "site_secrets", rows, "secret_key");
  } catch (err) {
    console.error("MongoDB site_secrets sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteSiteSecretFromMongo(secretKey: string): Promise<void> {
  if (!isMongoConfigured() || !secretKey) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("site_secrets").deleteOne({ secret_key: secretKey });
  } catch (err) {
    console.error("MongoDB site_secret delete warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncAiUsageToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const rows = getDb()
      .prepare("SELECT * FROM ai_usage_logs ORDER BY created_at DESC LIMIT 500")
      .all() as Array<Record<string, unknown>>;
    await syncCollectionRows(mongoDb, "ai_usage_logs", rows, "id");
  } catch (err) {
    console.error("MongoDB ai_usage_logs sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function syncAiConciergeToMongo(): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    const db = getDb();
    const cfgs = db.prepare("SELECT * FROM ai_concierge_config").all() as Array<Record<string, unknown>>;
    const kb = db.prepare("SELECT * FROM ai_knowledge_entries").all() as Array<Record<string, unknown>>;
    const docs = db.prepare("SELECT * FROM ai_knowledge_documents").all() as Array<Record<string, unknown>>;
    const convs = db.prepare("SELECT * FROM ai_conversations ORDER BY updated_at DESC LIMIT 400").all() as Array<Record<string, unknown>>;
    const msgs = db.prepare("SELECT * FROM ai_messages ORDER BY created_at DESC LIMIT 1500").all() as Array<Record<string, unknown>>;
    await Promise.all([
      syncCollectionRows(mongoDb, "ai_concierge_config", cfgs, "id"),
      syncCollectionRows(mongoDb, "ai_knowledge_entries", kb, "id"),
      syncCollectionRows(mongoDb, "ai_knowledge_documents", docs, "id"),
      syncCollectionRows(mongoDb, "ai_conversations", convs, "id"),
      syncCollectionRows(mongoDb, "ai_messages", msgs, "id"),
    ]);
  } catch (err) {
    console.error("MongoDB ai_concierge sync warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteAiKnowledgeFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await mongoDb.collection("ai_knowledge_entries").deleteOne({ id });
  } catch (err) {
    console.error("MongoDB ai_knowledge delete warning:", err instanceof Error ? err.message : "unknown error");
  }
}

export async function deleteAiConversationFromMongo(id: string): Promise<void> {
  if (!isMongoConfigured() || !id) return;
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;
    await Promise.all([
      mongoDb.collection("ai_conversations").deleteOne({ id }),
      mongoDb.collection("ai_messages").deleteMany({ conversation_id: id }),
    ]);
  } catch (err) {
    console.error("MongoDB ai_conversation delete warning:", err instanceof Error ? err.message : "unknown error");
  }
}
