import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  DEFAULT_SITE_CONFIG,
  INITIAL_BLOG_POSTS,
  INITIAL_EMAIL_TEMPLATES,
  INITIAL_FAQS,
  INITIAL_KEYWORDS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_TESTIMONIALS,
} from "@/data/company";
import { INITIAL_SERVICES } from "@/data/services";
import { computeLeadQualification } from "@/lib/lead-scoring";
import {
  derivePriorityLevel,
  getAnnouncementLifecycleStatus,
  isAnnouncementActiveAt,
  sortAnnouncementsForDisplay,
} from "@/lib/announcements";
import type {
  AiConciergeConfig,
  AiControlCenterOverview,
  AiConversationMessage,
  AiConversationRecord,
  AiKnowledgeCategory,
  AiKnowledgeDocument,
  AiKnowledgeEntry,
  AiSourceCitation,
  AnnouncementAnalyticsSummary,
  AnnouncementCampaignMetrics,
  AnnouncementDeviceBreakdown,
  AnnouncementDeviceCategory,
  AnnouncementEventType,
  AnnouncementItem,
  BlogPost,
  EnquiryStatus,
  FaqItem,
  KeywordEntry,
  PopupAnalyticsSummary,
  PopupCampaign,
  PopupCampaignMetrics,
  PopupEventType,
  PopupMediaAsset,
  ProductItem,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
  TicketStatus,
} from "@/lib/types";

let dbInstance: DatabaseSync | null = null;

function getDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH;
  const preferred = configured
    ? path.isAbsolute(configured)
      ? configured
      : path.join(process.cwd(), configured)
    : process.env.VERCEL
      ? path.join(os.tmpdir(), "karvion-data", "karvion.db")
      : path.join(process.cwd(), "data", "karvion.db");

  try {
    const dir = path.dirname(preferred);
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.join(os.tmpdir(), "karvion-data", "karvion.db");
    fs.mkdirSync(path.dirname(fallback), { recursive: true });
    return fallback;
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const db = new DatabaseSync(getDbPath());
  db.exec("PRAGMA busy_timeout = 15000;");
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const hasCoreTable = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='seo_audit_issues'")
        .get();
      if (!hasCoreTable) {
        db.exec("PRAGMA journal_mode = WAL;");
        db.exec("PRAGMA foreign_keys = ON;");
        initSchema(db);
        seedDefaults(db);
      } else {
        db.exec("PRAGMA foreign_keys = ON;");
        syncCatalogDefaults(db);
      }
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    }
  }
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'ADMIN',
      is_active INTEGER NOT NULL DEFAULT 1,
      email_verified INTEGER NOT NULL DEFAULT 1,
      company_name TEXT,
      phone TEXT,
      totp_secret TEXT,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      metadata_json TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_config (
      id TEXT PRIMARY KEY,
      config_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      slug TEXT PRIMARY KEY,
      division_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Published',
      is_featured INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      organization TEXT NOT NULL,
      role TEXT NOT NULL,
      feedback TEXT NOT NULL,
      project_category TEXT NOT NULL,
      avatar_url TEXT,
      external_review_url TEXT,
      published_at TEXT,
      approval_status TEXT NOT NULL DEFAULT 'Approved',
      is_featured INTEGER NOT NULL DEFAULT 0,
      has_permission INTEGER NOT NULL DEFAULT 0,
      is_verified INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id TEXT PRIMARY KEY,
      original_name TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      reference_code TEXT UNIQUE NOT NULL,
      kind TEXT NOT NULL DEFAULT 'Project',
      full_name TEXT NOT NULL,
      organization_name TEXT,
      email TEXT NOT NULL,
      phone_country_code TEXT,
      phone_number TEXT,
      country TEXT,
      client_type TEXT NOT NULL,
      required_service TEXT NOT NULL,
      project_title TEXT NOT NULL,
      project_description TEXT NOT NULL,
      estimated_budget TEXT,
      expected_timeline TEXT,
      preferred_channel TEXT NOT NULL,
      attachment_id TEXT REFERENCES uploaded_files(id),
      privacy_consent INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'New',
      follow_up_at TEXT,
      source_path TEXT,
      ip_hash TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      is_important INTEGER NOT NULL DEFAULT 0,
      is_archived INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'Inquiry',
      message_id TEXT,
      received_at TEXT,
      duplicate_of TEXT,
      additional_requirements_json TEXT,
      lead_score INTEGER NOT NULL DEFAULT 40,
      lead_priority TEXT NOT NULL DEFAULT 'Medium Priority',
      lead_score_json TEXT,
      lead_priority_override INTEGER NOT NULL DEFAULT 0,
      assigned_to TEXT,
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiry_notes (
      id TEXT PRIMARY KEY,
      enquiry_id TEXT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
      author_email TEXT NOT NULL,
      note_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      ticket_number TEXT UNIQUE NOT NULL,
      requester_name TEXT NOT NULL,
      requester_email TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      status TEXT NOT NULL DEFAULT 'Open',
      subject TEXT NOT NULL,
      access_token_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ticket_messages (
      id TEXT PRIMARY KEY,
      ticket_id TEXT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
      sender_type TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      message_text TEXT NOT NULL,
      attachment_id TEXT REFERENCES uploaded_files(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      topics TEXT NOT NULL DEFAULT 'all',
      subscriber_name TEXT NOT NULL DEFAULT '',
      confirm_token_hash TEXT,
      unsubscribe_token_hash TEXT,
      consented_at TEXT NOT NULL,
      confirmed_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS newsletter_deliveries (
      id TEXT PRIMARY KEY,
      event_key TEXT UNIQUE NOT NULL,
      event_type TEXT NOT NULL,
      title TEXT NOT NULL,
      target_url TEXT NOT NULL,
      recipient_count INTEGER NOT NULL DEFAULT 0,
      sent_count INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'SENT',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_engagements (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      project_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      division TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      progress_pct INTEGER NOT NULL DEFAULT 0,
      deadline_at TEXT,
      enquiry_id TEXT,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portal_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      token_type TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_services (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      service_name TEXT NOT NULL,
      plan_tier TEXT NOT NULL DEFAULT 'Standard',
      billing_cycle TEXT NOT NULL DEFAULT 'One-Time / Milestone',
      status TEXT NOT NULL DEFAULT 'Active',
      started_at TEXT NOT NULL,
      expires_at TEXT,
      renewal_requested INTEGER NOT NULL DEFAULT 0,
      renewal_note TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_invoices (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      project_code TEXT NOT NULL DEFAULT '',
      invoice_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      amount_display TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'Unpaid',
      due_date TEXT,
      paid_at TEXT,
      receipt_ref TEXT NOT NULL DEFAULT '',
      document_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portal_notifications (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'project_update',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      href TEXT NOT NULL DEFAULT '/portal/',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_messages (
      id TEXT PRIMARY KEY,
      engagement_id TEXT NOT NULL REFERENCES client_engagements(id) ON DELETE CASCADE,
      sender_type TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      message_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_templates (
      template_key TEXT PRIMARY KEY,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      template_key TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seo_keywords (
      id TEXT PRIMARY KEY,
      keyword TEXT NOT NULL,
      intent TEXT NOT NULL,
      service_category TEXT NOT NULL,
      target_url TEXT NOT NULL,
      market TEXT NOT NULL DEFAULT 'Global',
      priority TEXT NOT NULL DEFAULT 'Medium',
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seo_redirects (
      id TEXT PRIMARY KEY,
      source_path TEXT UNIQUE NOT NULL,
      destination_path TEXT NOT NULL,
      status_code INTEGER NOT NULL DEFAULT 308,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seo_audit_issues (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      severity TEXT NOT NULL,
      affected_url TEXT NOT NULL,
      issue_type TEXT NOT NULL,
      description TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      detected_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      path TEXT NOT NULL,
      referrer TEXT,
      device_category TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT,
      company_name TEXT,
      country TEXT,
      client_type TEXT,
      latest_subject TEXT,
      latest_details TEXT,
      status TEXT NOT NULL DEFAULT 'New',
      first_contact_at TEXT NOT NULL,
      last_interaction_at TEXT NOT NULL,
      total_messages INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customer_notes (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      author_email TEXT NOT NULL,
      note_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_emails (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      external_id TEXT NOT NULL,
      imap_uid INTEGER,
      message_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      reply_to_email TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      preview TEXT NOT NULL,
      body_text TEXT NOT NULL,
      body_html_safe TEXT,
      category TEXT NOT NULL DEFAULT 'Inquiry',
      priority TEXT NOT NULL DEFAULT 'Normal',
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      is_important INTEGER NOT NULL DEFAULT 0,
      is_archived INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      has_attachment INTEGER NOT NULL DEFAULT 0,
      attachment_names_json TEXT NOT NULL DEFAULT '[]',
      attachment_id TEXT,
      reference_code TEXT,
      enquiry_id TEXT,
      customer_id TEXT,
      is_duplicate INTEGER NOT NULL DEFAULT 0,
      received_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(source, external_id)
    );

    CREATE TABLE IF NOT EXISTS crm_activities (
      id TEXT PRIMARY KEY,
      customer_id TEXT,
      enquiry_id TEXT,
      email_id TEXT,
      actor_email TEXT,
      activity_type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_enquiries_email ON enquiries(lower(email));
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_crm_emails_received_at ON crm_emails(received_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_emails_sender ON crm_emails(lower(sender_email));
    CREATE INDEX IF NOT EXISTS idx_crm_emails_state ON crm_emails(is_deleted, is_archived, is_read, category);
    CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(lower(email));
    CREATE INDEX IF NOT EXISTS idx_customers_last_interaction ON customers(last_interaction_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_activities_customer ON crm_activities(customer_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_activities_enquiry ON crm_activities(enquiry_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'sparkles',
      cta_text TEXT NOT NULL DEFAULT '',
      cta_url TEXT NOT NULL DEFAULT '',
      start_at TEXT,
      expires_at TEXT,
      priority INTEGER NOT NULL DEFAULT 50,
      priority_level TEXT NOT NULL DEFAULT 'Normal',
      countdown_enabled INTEGER NOT NULL DEFAULT 0,
      countdown_label TEXT NOT NULL DEFAULT 'Ends in',
      display_duration_sec INTEGER NOT NULL DEFAULT 7,
      scrolling_enabled INTEGER NOT NULL DEFAULT 0,
      scroll_speed TEXT NOT NULL DEFAULT 'normal',
      is_active INTEGER NOT NULL DEFAULT 1,
      dismissible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_announcements_active_priority ON announcements(is_active, priority DESC, updated_at DESC);

    CREATE TABLE IF NOT EXISTS announcement_events (
      id TEXT PRIMARY KEY,
      announcement_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      device_category TEXT NOT NULL DEFAULT 'Desktop',
      dedupe_key TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ann_events_ann_type ON announcement_events(announcement_id, event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ann_events_created ON announcement_events(created_at DESC);

    CREATE TABLE IF NOT EXISTS popup_campaigns (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Draft',
      priority INTEGER NOT NULL DEFAULT 50,
      start_at TEXT,
      expires_at TEXT,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_status_priority ON popup_campaigns(status, priority DESC, updated_at DESC);

    CREATE TABLE IF NOT EXISTS popup_media (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      width INTEGER NOT NULL DEFAULT 0,
      height INTEGER NOT NULL DEFAULT 0,
      sha256 TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_media_created ON popup_media(created_at DESC);

    CREATE TABLE IF NOT EXISTS popup_events (
      id TEXT PRIMARY KEY,
      popup_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      device_category TEXT NOT NULL DEFAULT 'Desktop',
      page_path TEXT NOT NULL DEFAULT '/',
      dedupe_key TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_events_popup_type ON popup_events(popup_id, event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_popup_events_created ON popup_events(created_at DESC);

    CREATE TABLE IF NOT EXISTS site_secrets (
      secret_key TEXT PRIMARY KEY,
      encrypted_value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_usage_logs (
      id TEXT PRIMARY KEY,
      feature TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL,
      tokens_total INTEGER NOT NULL DEFAULT 0,
      latency_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_usage_created ON ai_usage_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS ai_concierge_config (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_knowledge_entries (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'Admin Entry',
      source_url TEXT NOT NULL DEFAULT '/',
      doc_id TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_kb_status_cat ON ai_knowledge_entries(status, category);

    CREATE TABLE IF NOT EXISTS ai_knowledge_documents (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      extracted_text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PendingReview',
      entry_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      session_key TEXT NOT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      intent TEXT NOT NULL DEFAULT 'general',
      lead_status TEXT NOT NULL DEFAULT 'None',
      lead_ref TEXT NOT NULL DEFAULT '',
      message_count INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL DEFAULT '',
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_conv_session ON ai_conversations(session_key, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_conv_expires ON ai_conversations(expires_at);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      intent TEXT NOT NULL DEFAULT '',
      sources_json TEXT NOT NULL DEFAULT '[]',
      links_json TEXT NOT NULL DEFAULT '[]',
      latency_ms INTEGER NOT NULL DEFAULT 0,
      provider_used TEXT NOT NULL DEFAULT '',
      is_unanswered INTEGER NOT NULL DEFAULT 0,
      feedback INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_msg_conv ON ai_messages(conversation_id, created_at ASC);
  `);
}

function syncCatalogDefaults(db: DatabaseSync) {
  const now = new Date().toISOString();

  // Safe incremental schema migration for existing SQLite databases
  const userCols = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  const colNames = new Set(userCols.map((c) => c.name));
  if (!colNames.has("totp_secret")) {
    db.exec("ALTER TABLE users ADD COLUMN totp_secret TEXT;");
  }
  if (!colNames.has("totp_enabled")) {
    db.exec("ALTER TABLE users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0;");
  }
  if (!colNames.has("email_verified")) {
    db.exec("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1;");
  }
  if (!colNames.has("company_name")) {
    db.exec("ALTER TABLE users ADD COLUMN company_name TEXT;");
  }
  if (!colNames.has("phone")) {
    db.exec("ALTER TABLE users ADD COLUMN phone TEXT;");
  }

  const testCols = new Set(
    (db.prepare("PRAGMA table_info(testimonials)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!testCols.has("avatar_url")) db.exec("ALTER TABLE testimonials ADD COLUMN avatar_url TEXT;");
  if (!testCols.has("external_review_url")) db.exec("ALTER TABLE testimonials ADD COLUMN external_review_url TEXT;");
  if (!testCols.has("published_at")) db.exec("ALTER TABLE testimonials ADD COLUMN published_at TEXT;");
  if (!testCols.has("approval_status")) {
    db.exec("ALTER TABLE testimonials ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'Approved';");
  }
  if (!testCols.has("is_featured")) {
    db.exec("ALTER TABLE testimonials ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0;");
  }

  const subCols = new Set(
    (db.prepare("PRAGMA table_info(newsletter_subscribers)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!subCols.has("unsubscribe_token_hash")) {
    db.exec("ALTER TABLE newsletter_subscribers ADD COLUMN unsubscribe_token_hash TEXT;");
  }
  if (!subCols.has("topics")) {
    db.exec("ALTER TABLE newsletter_subscribers ADD COLUMN topics TEXT NOT NULL DEFAULT 'all';");
  }
  if (!subCols.has("subscriber_name")) {
    db.exec("ALTER TABLE newsletter_subscribers ADD COLUMN subscriber_name TEXT NOT NULL DEFAULT '';");
  }
  if (!subCols.has("updated_at")) {
    db.exec("ALTER TABLE newsletter_subscribers ADD COLUMN updated_at TEXT;");
  }
  db.exec(`
    UPDATE newsletter_subscribers SET updated_at = COALESCE(confirmed_at, consented_at) WHERE updated_at IS NULL;
    CREATE TABLE IF NOT EXISTS newsletter_deliveries (
      id TEXT PRIMARY KEY,
      event_key TEXT UNIQUE NOT NULL,
      event_type TEXT NOT NULL,
      title TEXT NOT NULL,
      target_url TEXT NOT NULL,
      recipient_count INTEGER NOT NULL DEFAULT 0,
      sent_count INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'SENT',
      created_at TEXT NOT NULL
    );
  `);

  const emailLogCols = new Set(
    (db.prepare("PRAGMA table_info(email_logs)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!emailLogCols.has("reference_code")) db.exec("ALTER TABLE email_logs ADD COLUMN reference_code TEXT;");
  if (!emailLogCols.has("trigger_event")) db.exec("ALTER TABLE email_logs ADD COLUMN trigger_event TEXT;");
  if (!emailLogCols.has("attempt_count")) db.exec("ALTER TABLE email_logs ADD COLUMN attempt_count INTEGER NOT NULL DEFAULT 1;");
  if (!emailLogCols.has("failure_category")) db.exec("ALTER TABLE email_logs ADD COLUMN failure_category TEXT;");
  if (!emailLogCols.has("message_id")) db.exec("ALTER TABLE email_logs ADD COLUMN message_id TEXT;");
  if (!emailLogCols.has("idempotency_key")) db.exec("ALTER TABLE email_logs ADD COLUMN idempotency_key TEXT;");
  db.exec("CREATE INDEX IF NOT EXISTS idx_email_logs_idemp ON email_logs(idempotency_key, created_at DESC);");

  const enqCols = new Set(
    (db.prepare("PRAGMA table_info(enquiries)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!enqCols.has("is_read")) db.exec("ALTER TABLE enquiries ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0;");
  if (!enqCols.has("is_starred")) db.exec("ALTER TABLE enquiries ADD COLUMN is_starred INTEGER NOT NULL DEFAULT 0;");
  if (!enqCols.has("is_important")) db.exec("ALTER TABLE enquiries ADD COLUMN is_important INTEGER NOT NULL DEFAULT 0;");
  if (!enqCols.has("is_archived")) db.exec("ALTER TABLE enquiries ADD COLUMN is_archived INTEGER NOT NULL DEFAULT 0;");
  if (!enqCols.has("category")) db.exec("ALTER TABLE enquiries ADD COLUMN category TEXT NOT NULL DEFAULT 'Inquiry';");
  if (!enqCols.has("message_id")) db.exec("ALTER TABLE enquiries ADD COLUMN message_id TEXT;");
  if (!enqCols.has("received_at")) db.exec("ALTER TABLE enquiries ADD COLUMN received_at TEXT;");
  if (!enqCols.has("duplicate_of")) db.exec("ALTER TABLE enquiries ADD COLUMN duplicate_of TEXT;");
  if (!enqCols.has("additional_requirements_json")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN additional_requirements_json TEXT;");
  }
  if (!enqCols.has("lead_score")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN lead_score INTEGER NOT NULL DEFAULT 40;");
  }
  if (!enqCols.has("lead_priority")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN lead_priority TEXT NOT NULL DEFAULT 'Medium Priority';");
  }
  if (!enqCols.has("lead_score_json")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN lead_score_json TEXT;");
  }
  if (!enqCols.has("lead_priority_override")) {
    db.exec("ALTER TABLE enquiries ADD COLUMN lead_priority_override INTEGER NOT NULL DEFAULT 0;");
  }
  if (!enqCols.has("assigned_to")) db.exec("ALTER TABLE enquiries ADD COLUMN assigned_to TEXT;");
  if (!enqCols.has("utm_source")) db.exec("ALTER TABLE enquiries ADD COLUMN utm_source TEXT;");
  if (!enqCols.has("utm_medium")) db.exec("ALTER TABLE enquiries ADD COLUMN utm_medium TEXT;");
  if (!enqCols.has("utm_campaign")) db.exec("ALTER TABLE enquiries ADD COLUMN utm_campaign TEXT;");
  db.exec("UPDATE enquiries SET received_at = created_at WHERE received_at IS NULL;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT,
      company_name TEXT,
      country TEXT,
      client_type TEXT,
      latest_subject TEXT,
      latest_details TEXT,
      status TEXT NOT NULL DEFAULT 'New',
      first_contact_at TEXT NOT NULL,
      last_interaction_at TEXT NOT NULL,
      total_messages INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customer_notes (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      author_email TEXT NOT NULL,
      note_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS crm_emails (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      external_id TEXT NOT NULL,
      imap_uid INTEGER,
      message_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      reply_to_email TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      preview TEXT NOT NULL,
      body_text TEXT NOT NULL,
      body_html_safe TEXT,
      category TEXT NOT NULL DEFAULT 'Inquiry',
      priority TEXT NOT NULL DEFAULT 'Normal',
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      is_important INTEGER NOT NULL DEFAULT 0,
      is_archived INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      has_attachment INTEGER NOT NULL DEFAULT 0,
      attachment_names_json TEXT NOT NULL DEFAULT '[]',
      attachment_id TEXT,
      reference_code TEXT,
      enquiry_id TEXT,
      customer_id TEXT,
      is_duplicate INTEGER NOT NULL DEFAULT 0,
      received_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(source, external_id)
    );
    CREATE TABLE IF NOT EXISTS crm_activities (
      id TEXT PRIMARY KEY,
      customer_id TEXT,
      enquiry_id TEXT,
      email_id TEXT,
      actor_email TEXT,
      activity_type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_enquiries_email ON enquiries(lower(email));
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_crm_emails_received_at ON crm_emails(received_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_emails_sender ON crm_emails(lower(sender_email));
    CREATE INDEX IF NOT EXISTS idx_crm_emails_state ON crm_emails(is_deleted, is_archived, is_read, category);
    CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(lower(email));
    CREATE INDEX IF NOT EXISTS idx_customers_last_interaction ON customers(last_interaction_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_activities_customer ON crm_activities(customer_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_crm_activities_enquiry ON crm_activities(enquiry_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'sparkles',
      cta_text TEXT NOT NULL DEFAULT '',
      cta_url TEXT NOT NULL DEFAULT '',
      start_at TEXT,
      expires_at TEXT,
      priority INTEGER NOT NULL DEFAULT 50,
      display_duration_sec INTEGER NOT NULL DEFAULT 7,
      scrolling_enabled INTEGER NOT NULL DEFAULT 0,
      scroll_speed TEXT NOT NULL DEFAULT 'normal',
      is_active INTEGER NOT NULL DEFAULT 1,
      dismissible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_announcements_active_priority ON announcements(is_active, priority DESC, updated_at DESC);

    CREATE TABLE IF NOT EXISTS announcement_events (
      id TEXT PRIMARY KEY,
      announcement_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      device_category TEXT NOT NULL DEFAULT 'Desktop',
      dedupe_key TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ann_events_ann_type ON announcement_events(announcement_id, event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ann_events_created ON announcement_events(created_at DESC);

    CREATE TABLE IF NOT EXISTS popup_campaigns (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Draft',
      priority INTEGER NOT NULL DEFAULT 50,
      start_at TEXT,
      expires_at TEXT,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_status_priority ON popup_campaigns(status, priority DESC, updated_at DESC);

    CREATE TABLE IF NOT EXISTS popup_media (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      width INTEGER NOT NULL DEFAULT 0,
      height INTEGER NOT NULL DEFAULT 0,
      sha256 TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_media_created ON popup_media(created_at DESC);

    CREATE TABLE IF NOT EXISTS popup_events (
      id TEXT PRIMARY KEY,
      popup_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      device_category TEXT NOT NULL DEFAULT 'Desktop',
      page_path TEXT NOT NULL DEFAULT '/',
      dedupe_key TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_popup_events_popup_type ON popup_events(popup_id, event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_popup_events_created ON popup_events(created_at DESC);

    CREATE TABLE IF NOT EXISTS site_secrets (
      secret_key TEXT PRIMARY KEY,
      encrypted_value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_usage_logs (
      id TEXT PRIMARY KEY,
      feature TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL,
      tokens_total INTEGER NOT NULL DEFAULT 0,
      latency_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_usage_created ON ai_usage_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS ai_concierge_config (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_knowledge_entries (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'Admin Entry',
      source_url TEXT NOT NULL DEFAULT '/',
      doc_id TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_kb_status_cat ON ai_knowledge_entries(status, category);

    CREATE TABLE IF NOT EXISTS ai_knowledge_documents (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      extracted_text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PendingReview',
      entry_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      session_key TEXT NOT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      intent TEXT NOT NULL DEFAULT 'general',
      lead_status TEXT NOT NULL DEFAULT 'None',
      lead_ref TEXT NOT NULL DEFAULT '',
      message_count INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL DEFAULT '',
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_conv_session ON ai_conversations(session_key, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_conv_expires ON ai_conversations(expires_at);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      intent TEXT NOT NULL DEFAULT '',
      sources_json TEXT NOT NULL DEFAULT '[]',
      links_json TEXT NOT NULL DEFAULT '[]',
      latency_ms INTEGER NOT NULL DEFAULT 0,
      provider_used TEXT NOT NULL DEFAULT '',
      is_unanswered INTEGER NOT NULL DEFAULT 0,
      feedback INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_msg_conv ON ai_messages(conversation_id, created_at ASC);
  `);

  const aiLogCols = new Set(
    (db.prepare("PRAGMA table_info(ai_usage_logs)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!aiLogCols.has("latency_ms")) {
    db.exec("ALTER TABLE ai_usage_logs ADD COLUMN latency_ms INTEGER NOT NULL DEFAULT 0;");
  }

  const kbCount = (db.prepare("SELECT COUNT(*) as c FROM ai_knowledge_entries").get() as { c: number }).c;
  if (kbCount === 0) {
    const seedKb = db.prepare(
      `INSERT OR IGNORE INTO ai_knowledge_entries (id, category, title, content, source, source_url, doc_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 'Active', ?, ?)`
    );
    const initialKb: Array<{ id: string; category: AiKnowledgeCategory; title: string; content: string; source: string; sourceUrl: string }> = [
      {
        id: "kb-company-identity",
        category: "Company Info",
        title: "About KARVION TECHNOLOGIES",
        content:
          "KARVION TECHNOLOGIES is an India-based information technology and digital engineering brand founded by Arjun Kahar (Founder & CEO). Official website: https://www.karviontechnologies.in/. Services include custom web platforms, REST/JSON APIs, AI/LLM workflows, mobile apps, game backends, authorized reverse engineering, authorized cybersecurity testing, and managed Ubuntu Linux VPS infrastructure. Contact channels: admin@karviontechnologies.in and /contact/.",
        source: "Verified Company Profile",
        sourceUrl: "/company-profile/",
      },
      {
        id: "kb-founder-leadership",
        category: "Company Info",
        title: "Founder & CEO — Arjun Kahar",
        content:
          "KARVION TECHNOLOGIES (https://www.karviontechnologies.in/) was founded by Arjun Kahar, who serves as Founder & CEO in India (IST UTC+5:30). Official portfolio: https://www.arjunkaharofficial.in/. Reach leadership via admin@karviontechnologies.in or /about/arjun-kahar/.",
        source: "Verified Leadership Profile",
        sourceUrl: "/about/arjun-kahar/",
      },
      {
        id: "kb-domain-verification",
        category: "Company Info",
        title: "Official Website Identification & Brand Verification",
        content:
          "This website represents the KARVION TECHNOLOGIES brand associated with the domain karviontechnologies.in, operating from India and founded by Arjun Kahar (Founder & CEO). Search results may also contain similarly named businesses operating under different domains (such as .com domains). Verify the domain karviontechnologies.in and official company information at /company-profile/ before associating any external profile with this brand.",
        source: "Official Company Profile",
        sourceUrl: "/company-profile/",
      },
      {
        id: "kb-mission-vision",
        category: "Company Info",
        title: "Company Mission, Vision & Engineering Standards",
        content:
          "Karvion focuses on production-grade reliability, zero-trust security architecture, transparent scope documentation, clean code maintainability, and long-term partnership across software, AI, and cloud operations. Explore full mission & vision principles on /mission-vision/ and how we execute our 7-step delivery lifecycle on /how-we-work/.",
        source: "Corporate Philosophy",
        sourceUrl: "/mission-vision/",
      },
      {
        id: "kb-inquiry-quotation",
        category: "Business & Process",
        title: "Project Inquiry, Estimation & Quotation Process",
        content:
          "Karvion issues tailored commercial quotations only after reviewing project scope and requirements (Fixed-Price, Hourly, Dedicated, or Monthly Retainer models). Visitors can prepare a draft specification using /project-planner/ or view rough indicative ranges on /project-estimator/. Submitting an interactive brief or estimate is not a binding contract or final commercial quotation.",
        source: "Business Operations Policy",
        sourceUrl: "/pricing/",
      },
      {
        id: "kb-cybersecurity-scope",
        category: "Guidelines",
        title: "Authorized Cybersecurity Testing & Written Consent Policy",
        content:
          "All active penetration testing, vulnerability scanning, Web/API security engagements, and infrastructure hardening audits require explicit written client authorization and clearly defined target scope before testing begins. Reverse engineering services apply strictly to authorized security analysis, legacy interoperability, and malware/binary inspection.",
        source: "Security Policy",
        sourceUrl: "/security-center/",
      },
      {
        id: "kb-support-policies",
        category: "Business & Process",
        title: "Support Process, Privacy & Policies",
        content:
          "Existing clients and ticket holders can track enquiries at /track-enquiry/ or raise support requests at /support/. Official policies cover Privacy (/privacy-policy/), Terms (/terms/), Cookie Policy (/cookie-policy/), Refund Policy (/refund-policy/), and Service Agreement (/service-agreement/).",
        source: "Legal & Support Policy",
        sourceUrl: "/support/",
      },
    ];
    for (const k of initialKb) {
      seedKb.run(k.id, k.category, k.title, k.content, k.source, k.sourceUrl, now, now);
    }
  } else {
    // Keep seeded core identity rows aligned with verified brand & Founder & CEO facts
    db.prepare(
      `UPDATE ai_knowledge_entries
       SET title = ?, content = ?, source = ?, source_url = ?, updated_at = ?
       WHERE id = 'kb-company-identity'`
    ).run(
      "About KARVION TECHNOLOGIES",
      "KARVION TECHNOLOGIES is an India-based information technology and digital engineering brand founded by Arjun Kahar (Founder & CEO). Official website: https://www.karviontechnologies.in/. Services include custom web platforms, REST/JSON APIs, AI/LLM workflows, mobile apps, game backends, authorized reverse engineering, authorized cybersecurity testing, and managed Ubuntu Linux VPS infrastructure. Contact channels: admin@karviontechnologies.in and /contact/.",
      "Verified Company Profile",
      "/company-profile/",
      now
    );
    db.prepare(
      `UPDATE ai_knowledge_entries
       SET title = ?, content = ?, source_url = ?, updated_at = ?
       WHERE id = 'kb-founder-leadership'`
    ).run(
      "Founder & CEO — Arjun Kahar",
      "KARVION TECHNOLOGIES (https://www.karviontechnologies.in/) was founded by Arjun Kahar, who serves as Founder & CEO in India (IST UTC+5:30). Official portfolio: https://www.arjunkaharofficial.in/. Reach leadership via admin@karviontechnologies.in or /about/arjun-kahar/.",
      "/about/arjun-kahar/",
      now
    );
    db.prepare(
      `INSERT OR IGNORE INTO ai_knowledge_entries (id, category, title, content, source, source_url, doc_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 'Active', ?, ?)`
    ).run(
      "kb-domain-verification",
      "Company Info",
      "Official Website Identification & Brand Verification",
      "This website represents the KARVION TECHNOLOGIES brand associated with the domain karviontechnologies.in, operating from India and founded by Arjun Kahar (Founder & CEO). Search results may also contain similarly named businesses operating under different domains (such as .com domains). Verify the domain karviontechnologies.in and official company information at /company-profile/ before associating any external profile with this brand.",
      "Official Company Profile",
      "/company-profile/",
      now,
      now
    );
  }

  const annCols = new Set(
    (db.prepare("PRAGMA table_info(announcements)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!annCols.has("priority_level")) {
    db.exec("ALTER TABLE announcements ADD COLUMN priority_level TEXT NOT NULL DEFAULT 'Normal';");
  }
  if (!annCols.has("countdown_enabled")) {
    db.exec("ALTER TABLE announcements ADD COLUMN countdown_enabled INTEGER NOT NULL DEFAULT 0;");
  }
  if (!annCols.has("countdown_label")) {
    db.exec("ALTER TABLE announcements ADD COLUMN countdown_label TEXT NOT NULL DEFAULT 'Ends in';");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS client_engagements (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      project_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      division TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      progress_pct INTEGER NOT NULL DEFAULT 0,
      deadline_at TEXT,
      enquiry_id TEXT,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portal_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      token_type TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_services (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      service_name TEXT NOT NULL,
      plan_tier TEXT NOT NULL DEFAULT 'Standard',
      billing_cycle TEXT NOT NULL DEFAULT 'One-Time / Milestone',
      status TEXT NOT NULL DEFAULT 'Active',
      started_at TEXT NOT NULL,
      expires_at TEXT,
      renewal_requested INTEGER NOT NULL DEFAULT 0,
      renewal_note TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_invoices (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      project_code TEXT NOT NULL DEFAULT '',
      invoice_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      amount_display TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'Unpaid',
      due_date TEXT,
      paid_at TEXT,
      receipt_ref TEXT NOT NULL DEFAULT '',
      document_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portal_notifications (
      id TEXT PRIMARY KEY,
      client_email TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'project_update',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      href TEXT NOT NULL DEFAULT '/portal/',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_messages (
      id TEXT PRIMARY KEY,
      engagement_id TEXT NOT NULL REFERENCES client_engagements(id) ON DELETE CASCADE,
      sender_type TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      message_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_portal_tokens_hash ON portal_tokens(token_hash);
    CREATE INDEX IF NOT EXISTS idx_client_services_email ON client_services(lower(client_email));
    CREATE INDEX IF NOT EXISTS idx_client_invoices_email ON client_invoices(lower(client_email));
    CREATE INDEX IF NOT EXISTS idx_portal_notifications_email ON portal_notifications(lower(client_email), created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_project_messages_eng ON project_messages(engagement_id, created_at ASC);
  `);

  const engCols = new Set(
    (db.prepare("PRAGMA table_info(client_engagements)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!engCols.has("deadline_at")) db.exec("ALTER TABLE client_engagements ADD COLUMN deadline_at TEXT;");
  if (!engCols.has("enquiry_id")) db.exec("ALTER TABLE client_engagements ADD COLUMN enquiry_id TEXT;");

  const clientEmail = (process.env.CLIENT_PORTAL_DEMO_EMAIL || "client@karviontechnologies.in").toLowerCase();
  const hasClient = db.prepare("SELECT id FROM users WHERE email = ?").get(clientEmail);
  if (!hasClient) {
    const clientPass = process.env.CLIENT_PORTAL_DEMO_PASSWORD || "ClientPortal!2026";
    const hash = bcrypt.hashSync(clientPass, 10);
    db.prepare(
      `INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'CLIENT', 1, ?, ?)`
    ).run(crypto.randomUUID(), clientEmail, hash, "Demo Enterprise Client", now, now);
  }

  const engCount = db.prepare("SELECT COUNT(*) as c FROM client_engagements").get() as { c: number };
  if (engCount.c === 0) {
    const sampleData = {
      milestones: [
        { title: "Architecture & Threat Model Sign-Off", state: "Completed", targetDate: "2026-11-18" },
        { title: "Hardened Next.js + API Gateway Delivery", state: "Completed", targetDate: "2026-12-01" },
        { title: "Ubuntu VPS + Nginx TLS + UFW Cutover", state: "In Progress", targetDate: "2026-12-14" },
        { title: "Penetration Verification & Handover Docs", state: "Scheduled", targetDate: "2026-12-21" },
      ],
      deliverables: [
        { name: "System Architecture & Data Flow Spec (v1.2)", type: "PDF / Markdown", status: "Approved" },
        { name: "API Gateway & Sliding-Window Rate Limiter", type: "Git Repository", status: "Delivered" },
        { name: "VPS Hardening & Restic Backup Playbook", type: "Runbook", status: "In Review" },
      ],
      invoices: [
        { invoiceNo: "KT-INV-2026-0104", description: "Phase 1: Architecture & Core Platform", amount: "USD 4,500", status: "Paid" },
        { invoiceNo: "KT-INV-2026-0118", description: "Phase 2: VPS Security & Production Rollout", amount: "USD 3,200", status: "Pending" },
      ],
    };
    db.prepare(
      `INSERT INTO client_engagements (id, client_email, project_code, title, division, status, progress_pct, deadline_at, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, 'In Development', 68, '2026-12-28', ?, ?)`
    ).run(
      crypto.randomUUID(),
      clientEmail,
      "KT-PRJ-2026-01",
      "Hardened SaaS Platform & VPS Security Rollout",
      "Cloud Computing, VPS Management & DevOps",
      JSON.stringify(sampleData),
      now
    );

    db.prepare(
      `INSERT OR IGNORE INTO client_services (id, client_email, service_name, plan_tier, billing_cycle, status, started_at, expires_at, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'Active', ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      clientEmail,
      "Managed Ubuntu VPS & Security Monitoring",
      "Enterprise Guard",
      "Quarterly Retainer",
      now,
      new Date(Date.now() + 30 * 86400_000).toISOString(),
      "24/7 uptime checks, unattended CVE patching, and monthly security header audits.",
      now,
      now
    );

    db.prepare(
      `INSERT OR IGNORE INTO client_invoices (id, client_email, project_code, invoice_number, title, description, amount_display, currency, status, due_date, paid_at, receipt_ref, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'USD', 'Paid', '2026-12-01', '2026-11-28', 'KT-RCPT-2026-0104', ?, ?)`
    ).run(
      crypto.randomUUID(),
      clientEmail,
      "KT-PRJ-2026-01",
      "KT-INV-2026-0104",
      "Phase 1: Architecture & Core Platform",
      "System architecture, threat modeling, and core Next.js API gateway setup.",
      "USD 4,500",
      now,
      now
    );

    db.prepare(
      `INSERT OR IGNORE INTO client_invoices (id, client_email, project_code, invoice_number, title, description, amount_display, currency, status, due_date, receipt_ref, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'USD', 'Unpaid', '2026-12-28', '', ?, ?)`
    ).run(
      crypto.randomUUID(),
      clientEmail,
      "KT-PRJ-2026-01",
      "KT-INV-2026-0118",
      "Phase 2: VPS Security & Production Rollout",
      "Ubuntu VPS hardening, Nginx TLS cutover, and penetration verification.",
      "USD 3,200",
      now,
      now
    );

    db.prepare(
      `INSERT OR IGNORE INTO portal_notifications (id, client_email, category, title, message, href, is_read, created_at)
       VALUES (?, ?, 'milestone', ?, ?, '/portal/', 0, ?)`
    ).run(
      crypto.randomUUID(),
      clientEmail,
      "Milestone Update: Ubuntu VPS + Nginx TLS Cutover",
      "Phase 2 server hardening is actively in progress (68% complete).",
      now
    );
  }

  const CATALOG_REVISION_TS = "2026-12-30T12:40:00.000Z";

  const insSvc = db.prepare(
    `INSERT INTO services (slug, division_slug, title, is_published, is_featured, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       division_slug = excluded.division_slug,
       title = excluded.title,
       is_published = excluded.is_published,
       is_featured = excluded.is_featured,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE services.updated_at < excluded.updated_at`
  );
  for (const s of INITIAL_SERVICES) {
    insSvc.run(
      s.slug,
      s.divisionSlug,
      s.title,
      s.isPublished !== false ? 1 : 0,
      s.isFeatured ? 1 : 0,
      JSON.stringify(s),
      CATALOG_REVISION_TS
    );
  }

  const insProd = db.prepare(
    `INSERT INTO products (slug, name, status, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name,
       status = excluded.status,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE products.updated_at < excluded.updated_at`
  );
  for (const p of INITIAL_PRODUCTS) {
    insProd.run(p.slug, p.name, p.status, p.isPublished ? 1 : 0, JSON.stringify(p), CATALOG_REVISION_TS);
  }

  const insProj = db.prepare(
    `INSERT INTO projects (slug, title, category, is_featured, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       category = excluded.category,
       is_featured = excluded.is_featured,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at
     WHERE projects.updated_at < excluded.updated_at`
  );
  for (const p of INITIAL_PROJECTS) {
    insProj.run(p.slug, p.title, p.category, p.isFeatured ? 1 : 0, p.isPublished ? 1 : 0, JSON.stringify(p), CATALOG_REVISION_TS);
  }

  const insKw = db.prepare(
    `INSERT OR IGNORE INTO seo_keywords (id, keyword, intent, service_category, target_url, market, priority, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const k of INITIAL_KEYWORDS) {
    insKw.run(k.id, k.keyword, k.intent, k.serviceCategory, k.targetUrl, k.market, k.priority, JSON.stringify(k), CATALOG_REVISION_TS);
  }

  const insBlog = db.prepare(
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
     WHERE blog_posts.updated_at < excluded.updated_at`
  );
  for (const b of INITIAL_BLOG_POSTS) {
    insBlog.run(
      b.slug,
      b.title,
      b.category,
      b.status,
      b.isFeatured ? 1 : 0,
      b.publishedAt,
      JSON.stringify(b),
      CATALOG_REVISION_TS
    );
  }

  const insFaq = db.prepare(
    `INSERT OR IGNORE INTO faqs (id, category, question, answer, display_order, is_published, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  for (const f of INITIAL_FAQS) {
    insFaq.run(f.id, f.category, f.question, f.answer, f.displayOrder, f.isPublished ? 1 : 0, now);
  }

  const insTpl = db.prepare(
    `INSERT OR IGNORE INTO email_templates (template_key, subject, body, updated_at) VALUES (?, ?, ?, ?)`
  );
  for (const t of INITIAL_EMAIL_TEMPLATES) {
    insTpl.run(t.key, t.subject, t.body, now);
  }

  const insTestimonial = db.prepare(
    `INSERT OR IGNORE INTO testimonials (id, client_name, organization, role, feedback, project_category, has_permission, is_verified, is_published, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const tm of INITIAL_TESTIMONIALS) {
    insTestimonial.run(
      tm.id,
      tm.clientName,
      tm.organization,
      tm.role,
      tm.feedback,
      tm.projectCategory,
      tm.hasPermission ? 1 : 0,
      tm.isVerified ? 1 : 0,
      tm.isPublished ? 1 : 0,
      now
    );
  }
}

function seedDefaults(db: DatabaseSync) {
  const now = new Date().toISOString();

  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  if (userCount.c === 0) {
    const email = (process.env.ADMIN_SEED_EMAIL || "admin@karviontechnologies.in").toLowerCase();
    const pass = process.env.ADMIN_SEED_PASSWORD || "ChangeMe!Karvion2026";
    const hash = bcrypt.hashSync(pass, 10);
    db.prepare(
      `INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'SUPER_ADMIN', 1, ?, ?)`
    ).run(crypto.randomUUID(), email, hash, "Karvion Administrator", now, now);
  }

  const cfgRow = db.prepare("SELECT id FROM site_config WHERE id = 'default'").get();
  if (!cfgRow) {
    db.prepare("INSERT INTO site_config (id, config_json, updated_at) VALUES ('default', ?, ?)").run(
      JSON.stringify(DEFAULT_SITE_CONFIG),
      now
    );
  }

  const prodCount = db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number };
  if (prodCount.c === 0) {
    const ins = db.prepare(
      `INSERT INTO products (slug, name, status, is_published, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const p of INITIAL_PRODUCTS) {
      ins.run(p.slug, p.name, p.status, p.isPublished ? 1 : 0, JSON.stringify(p), now);
    }
  }

  const blogCount = db.prepare("SELECT COUNT(*) as c FROM blog_posts").get() as { c: number };
  if (blogCount.c === 0) {
    const ins = db.prepare(
      `INSERT INTO blog_posts (slug, title, category, status, is_featured, published_at, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const b of INITIAL_BLOG_POSTS) {
      ins.run(b.slug, b.title, b.category, b.status, b.isFeatured ? 1 : 0, b.publishedAt, JSON.stringify(b), now);
    }
  }

  const faqCount = db.prepare("SELECT COUNT(*) as c FROM faqs").get() as { c: number };
  if (faqCount.c === 0) {
    const ins = db.prepare(
      `INSERT INTO faqs (id, category, question, answer, display_order, is_published, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const f of INITIAL_FAQS) {
      ins.run(f.id, f.category, f.question, f.answer, f.displayOrder, f.isPublished ? 1 : 0, now);
    }
  }

  const tplCount = db.prepare("SELECT COUNT(*) as c FROM email_templates").get() as { c: number };
  if (tplCount.c === 0) {
    const ins = db.prepare(
      `INSERT INTO email_templates (template_key, subject, body, updated_at) VALUES (?, ?, ?, ?)`
    );
    for (const t of INITIAL_EMAIL_TEMPLATES) {
      ins.run(t.key, t.subject, t.body, now);
    }
  }

  syncCatalogDefaults(db);
}

// --- Site Config ---
export function getSiteConfig(): SiteConfig {
  let merged: SiteConfig = { ...DEFAULT_SITE_CONFIG };
  try {
    const db = getDb();
    const row = db.prepare("SELECT config_json FROM site_config WHERE id = 'default'").get() as
      | { config_json: string }
      | undefined;
    if (row) {
      merged = { ...DEFAULT_SITE_CONFIG, ...JSON.parse(row.config_json) };
    }
  } catch {
    // fallback to defaults + env
  }
  const mergedSocials = merged.socialLinks || DEFAULT_SITE_CONFIG.socialLinks;
  return {
    ...merged,
    socialLinks: {
      linkedin: (mergedSocials.linkedin || process.env.NEXT_PUBLIC_LINKEDIN_COMPANY_URL || process.env.LINKEDIN_COMPANY_URL || DEFAULT_SITE_CONFIG.socialLinks.linkedin).trim(),
      github: "",
      instagram: (mergedSocials.instagram || DEFAULT_SITE_CONFIG.socialLinks.instagram).trim(),
      x: (mergedSocials.x || DEFAULT_SITE_CONFIG.socialLinks.x).trim(),
    },
    googleVerification: merged.googleVerification || (process.env.GOOGLE_SITE_VERIFICATION || "").trim(),
    bingVerification:
      merged.bingVerification ||
      (process.env.BING_SITE_VERIFICATION || DEFAULT_SITE_CONFIG.bingVerification).trim(),
    yandexVerification:
      merged.yandexVerification ||
      (process.env.YANDEX_SITE_VERIFICATION || DEFAULT_SITE_CONFIG.yandexVerification).trim(),
  };
}

export function updateSiteConfig(next: Partial<SiteConfig>): SiteConfig {
  const db = getDb();
  const merged = { ...getSiteConfig(), ...next };
  db.prepare("UPDATE site_config SET config_json = ?, updated_at = ? WHERE id = 'default'").run(
    JSON.stringify(merged),
    new Date().toISOString()
  );
  return merged;
}

// --- Services ---
export function getCatalogUpdatedAtMap(
  table: "services" | "products" | "projects" | "blog_posts"
): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const db = getDb();
    const rows = db.prepare(`SELECT slug, updated_at FROM ${table}`).all() as Array<{
      slug: string;
      updated_at: string;
    }>;
    for (const r of rows) {
      if (r.slug && r.updated_at) map.set(r.slug, r.updated_at);
    }
  } catch {
    // fallback if DB unavailable during build edge cases
  }
  return map;
}

export function getAllServices(includeUnpublished = false): ServiceItem[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT data_json FROM services ORDER BY is_featured DESC, title ASC").all()
      : db.prepare("SELECT data_json FROM services WHERE is_published = 1 ORDER BY is_featured DESC, title ASC").all()
  ) as { data_json: string }[];
  return rows.map((r) => JSON.parse(r.data_json) as ServiceItem);
}

export function getServiceBySlug(slug: string): ServiceItem | null {
  const db = getDb();
  const row = db.prepare("SELECT data_json FROM services WHERE slug = ?").get(slug) as
    | { data_json: string }
    | undefined;
  return row ? (JSON.parse(row.data_json) as ServiceItem) : null;
}

export function upsertService(svc: ServiceItem) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO services (slug, division_slug, title, is_published, is_featured, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       division_slug = excluded.division_slug,
       title = excluded.title,
       is_published = excluded.is_published,
       is_featured = excluded.is_featured,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at`
  ).run(svc.slug, svc.divisionSlug, svc.title, svc.isPublished !== false ? 1 : 0, svc.isFeatured ? 1 : 0, JSON.stringify(svc), now);
}

// --- Products ---
export function getAllProducts(includeUnpublished = false): ProductItem[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT data_json FROM products").all()
      : db.prepare("SELECT data_json FROM products WHERE is_published = 1").all()
  ) as { data_json: string }[];
  return rows.map((r) => JSON.parse(r.data_json) as ProductItem);
}

export function getProductBySlug(slug: string): ProductItem | null {
  const db = getDb();
  const row = db.prepare("SELECT data_json FROM products WHERE slug = ?").get(slug) as
    | { data_json: string }
    | undefined;
  return row ? (JSON.parse(row.data_json) as ProductItem) : null;
}

export function upsertProduct(prod: ProductItem) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO products (slug, name, status, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name,
       status = excluded.status,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at`
  ).run(prod.slug, prod.name, prod.status, prod.isPublished ? 1 : 0, JSON.stringify(prod), now);
}

// --- Projects ---
export function getAllProjects(includeUnpublished = false): ProjectItem[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT data_json FROM projects ORDER BY is_featured DESC, title ASC").all()
      : db.prepare("SELECT data_json FROM projects WHERE is_published = 1 ORDER BY is_featured DESC, title ASC").all()
  ) as { data_json: string }[];
  return rows.map((r) => JSON.parse(r.data_json) as ProjectItem);
}

export function getProjectBySlug(slug: string): ProjectItem | null {
  const db = getDb();
  const row = db.prepare("SELECT data_json FROM projects WHERE slug = ?").get(slug) as
    | { data_json: string }
    | undefined;
  return row ? (JSON.parse(row.data_json) as ProjectItem) : null;
}

export function upsertProject(proj: ProjectItem) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO projects (slug, title, category, is_featured, is_published, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       category = excluded.category,
       is_featured = excluded.is_featured,
       is_published = excluded.is_published,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at`
  ).run(proj.slug, proj.title, proj.category, proj.isFeatured ? 1 : 0, proj.isPublished ? 1 : 0, JSON.stringify(proj), now);
}

// --- Blog ---
export function getAllBlogPosts(includeUnpublished = false): BlogPost[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT data_json FROM blog_posts ORDER BY published_at DESC").all()
      : db.prepare("SELECT data_json FROM blog_posts WHERE status = 'Published' ORDER BY published_at DESC").all()
  ) as { data_json: string }[];
  return rows.map((r) => JSON.parse(r.data_json) as BlogPost);
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const db = getDb();
  const row = db.prepare("SELECT data_json FROM blog_posts WHERE slug = ?").get(slug) as
    | { data_json: string }
    | undefined;
  return row ? (JSON.parse(row.data_json) as BlogPost) : null;
}

export function upsertBlogPost(post: BlogPost) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO blog_posts (slug, title, category, status, is_featured, published_at, data_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       category = excluded.category,
       status = excluded.status,
       is_featured = excluded.is_featured,
       published_at = excluded.published_at,
       data_json = excluded.data_json,
       updated_at = excluded.updated_at`
  ).run(post.slug, post.title, post.category, post.status, post.isFeatured ? 1 : 0, post.publishedAt, JSON.stringify(post), now);
}

// --- FAQs ---
export function getAllFaqs(includeUnpublished = false): FaqItem[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM faqs ORDER BY display_order ASC").all()
      : db.prepare("SELECT * FROM faqs WHERE is_published = 1 ORDER BY display_order ASC").all()
  ) as Array<{
    id: string;
    category: string;
    question: string;
    answer: string;
    display_order: number;
    is_published: number;
  }>;
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    question: r.question,
    answer: r.answer,
    displayOrder: r.display_order,
    isPublished: r.is_published === 1,
  }));
}

export function upsertFaq(faq: FaqItem) {
  const db = getDb();
  db.prepare(
    `INSERT INTO faqs (id, category, question, answer, display_order, is_published, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       category = excluded.category,
       question = excluded.question,
       answer = excluded.answer,
       display_order = excluded.display_order,
       is_published = excluded.is_published,
       updated_at = excluded.updated_at`
  ).run(
    faq.id || `faq-${crypto.randomUUID().slice(0, 8)}`,
    faq.category,
    faq.question,
    faq.answer,
    faq.displayOrder,
    faq.isPublished ? 1 : 0,
    new Date().toISOString()
  );
}

export function deleteFaq(id: string) {
  getDb().prepare("DELETE FROM faqs WHERE id = ?").run(id);
}

// --- Testimonials ---
export function getVerifiedTestimonials(includeUnpublished = false): TestimonialItem[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM testimonials ORDER BY is_featured DESC, created_at DESC").all()
      : db
          .prepare(
            "SELECT * FROM testimonials WHERE is_published = 1 AND is_verified = 1 AND has_permission = 1 AND approval_status = 'Approved' ORDER BY is_featured DESC, created_at DESC"
          )
          .all()
  ) as Array<{
    id: string;
    client_name: string;
    organization: string;
    role: string;
    feedback: string;
    project_category: string;
    avatar_url?: string | null;
    external_review_url?: string | null;
    published_at?: string | null;
    approval_status?: string | null;
    is_featured?: number | null;
    has_permission: number;
    is_verified: number;
    is_published: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    clientName: r.client_name,
    organization: r.organization,
    role: r.role,
    feedback: r.feedback,
    projectCategory: r.project_category,
    avatarUrl: r.avatar_url || "",
    externalReviewUrl: r.external_review_url || "",
    publishedAt: r.published_at || r.created_at,
    approvalStatus: (r.approval_status === "Pending" || r.approval_status === "Rejected"
      ? r.approval_status
      : "Approved") as TestimonialItem["approvalStatus"],
    isFeatured: r.is_featured === 1,
    hasPermission: r.has_permission === 1,
    isVerified: r.is_verified === 1,
    isPublished: r.is_published === 1,
  }));
}

export function upsertTestimonial(t: TestimonialItem) {
  const db = getDb();
  const id = t.id || `test-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const approvalStatus = t.approvalStatus || (t.isVerified ? "Approved" : "Pending");
  const isPublished = approvalStatus === "Approved" && t.isVerified && t.hasPermission && t.isPublished;
  db.prepare(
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
  ).run(
    id,
    t.clientName.trim(),
    t.organization.trim(),
    t.role.trim(),
    t.feedback.trim(),
    t.projectCategory.trim() || "Custom Software",
    t.avatarUrl?.trim() || null,
    t.externalReviewUrl?.trim() || null,
    t.publishedAt?.trim() || now,
    approvalStatus,
    t.isFeatured ? 1 : 0,
    t.hasPermission ? 1 : 0,
    t.isVerified ? 1 : 0,
    isPublished ? 1 : 0,
    now
  );
}

export function deleteTestimonial(id: string) {
  getDb().prepare("DELETE FROM testimonials WHERE id = ?").run(id);
}

// --- Real-Time Announcements ---
type AnnouncementRow = {
  id: string;
  title: string;
  message: string;
  category: string;
  icon: string;
  cta_text: string;
  cta_url: string;
  start_at: string | null;
  expires_at: string | null;
  priority: number;
  priority_level?: string | null;
  countdown_enabled?: number | null;
  countdown_label?: string | null;
  display_duration_sec: number;
  scrolling_enabled: number;
  scroll_speed: string;
  is_active: number;
  dismissible: number;
  created_at: string;
  updated_at: string;
};

function mapAnnouncementRow(r: AnnouncementRow): AnnouncementItem {
  const priority = Number(r.priority ?? 50);
  return {
    id: r.id,
    title: r.title,
    message: r.message,
    category: r.category as AnnouncementItem["category"],
    icon: (r.icon || "sparkles") as AnnouncementItem["icon"],
    ctaText: r.cta_text || "",
    ctaUrl: r.cta_url || "",
    startAt: r.start_at || null,
    expiresAt: r.expires_at || null,
    priority,
    priorityLevel: derivePriorityLevel(priority, r.priority_level),
    countdownEnabled: r.countdown_enabled === 1,
    countdownLabel: r.countdown_label || "Ends in",
    displayDurationSec: Number(r.display_duration_sec ?? 7),
    scrollingEnabled: r.scrolling_enabled === 1,
    scrollSpeed: (r.scroll_speed === "slow" || r.scroll_speed === "fast" ? r.scroll_speed : "normal"),
    isActive: r.is_active === 1,
    dismissible: r.dismissible !== 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function getAllAnnouncements(): AnnouncementItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM announcements ORDER BY priority DESC, updated_at DESC")
    .all() as AnnouncementRow[];
  return sortAnnouncementsForDisplay(rows.map(mapAnnouncementRow));
}

export function getActiveAnnouncements(nowMs = Date.now()): AnnouncementItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM announcements WHERE is_active = 1 ORDER BY priority DESC, updated_at DESC")
    .all() as AnnouncementRow[];
  const mapped = rows.map(mapAnnouncementRow).filter((item) => isAnnouncementActiveAt(item, nowMs));
  return sortAnnouncementsForDisplay(mapped);
}

export function getAnnouncementById(id: string): AnnouncementItem | null {
  const row = getDb()
    .prepare("SELECT * FROM announcements WHERE id = ?")
    .get(id) as AnnouncementRow | undefined;
  return row ? mapAnnouncementRow(row) : null;
}

export function upsertAnnouncement(
  input: Omit<AnnouncementItem, "id" | "createdAt" | "updatedAt" | "priorityLevel" | "countdownEnabled" | "countdownLabel"> & {
    id?: string;
    priorityLevel?: AnnouncementItem["priorityLevel"];
    countdownEnabled?: boolean;
    countdownLabel?: string;
    createdAt?: string;
    updatedAt?: string;
  }
): AnnouncementItem {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id && input.id.trim() ? input.id.trim() : `ann-${crypto.randomUUID().slice(0, 12)}`;
  const existing = getAnnouncementById(id);
  const createdAt = existing?.createdAt || input.createdAt || now;
  const updatedAt = input.updatedAt || now;
  const priorityLevel = derivePriorityLevel(input.priority, input.priorityLevel);
  const countdownEnabled = Boolean(input.countdownEnabled);
  const countdownLabel = (input.countdownLabel || "Ends in").trim() || "Ends in";

  db.prepare(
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
      updated_at = excluded.updated_at`
  ).run(
    id,
    input.title,
    input.message,
    input.category,
    input.icon,
    input.ctaText || "",
    input.ctaUrl || "",
    input.startAt || null,
    input.expiresAt || null,
    input.priority,
    priorityLevel,
    countdownEnabled ? 1 : 0,
    countdownLabel,
    input.displayDurationSec,
    input.scrollingEnabled ? 1 : 0,
    input.scrollSpeed,
    input.isActive ? 1 : 0,
    input.dismissible ? 1 : 0,
    createdAt,
    updatedAt
  );

  return getAnnouncementById(id)!;
}

export function deleteAnnouncement(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM announcements WHERE id = ?").run(id);
  const removed = Number(res.changes ?? 0) > 0;
  if (removed) {
    db.prepare("DELETE FROM announcement_events WHERE announcement_id = ?").run(id);
  }
  return removed;
}

export function recordAnnouncementEvent(input: {
  announcementId: string;
  eventType: AnnouncementEventType;
  visitorHash: string;
  deviceCategory: AnnouncementDeviceCategory;
  dedupeKey: string;
}): { recorded: boolean; id: string } {
  const db = getDb();
  const id = `aev-${crypto.randomUUID().slice(0, 14)}`;
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT OR IGNORE INTO announcement_events (
        id, announcement_id, event_type, visitor_hash, device_category, dedupe_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      input.announcementId,
      input.eventType,
      input.visitorHash,
      input.deviceCategory,
      input.dedupeKey,
      now
    );
  return { recorded: Number(res.changes ?? 0) > 0, id };
}

export function getAnnouncementAnalytics(rangeDays: number | null = 30): AnnouncementAnalyticsSummary {
  const db = getDb();
  const nowMs = Date.now();
  const cutoffIso =
    rangeDays && rangeDays > 0
      ? new Date(nowMs - rangeDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

  const events = (
    cutoffIso
      ? db
          .prepare(
            "SELECT announcement_id, event_type, visitor_hash, device_category, created_at FROM announcement_events WHERE created_at >= ?"
          )
          .all(cutoffIso)
      : db
          .prepare(
            "SELECT announcement_id, event_type, visitor_hash, device_category, created_at FROM announcement_events"
          )
          .all()
  ) as Array<{
    announcement_id: string;
    event_type: AnnouncementEventType;
    visitor_hash: string;
    device_category: AnnouncementDeviceCategory;
    created_at: string;
  }>;

  const allAnnouncements = getAllAnnouncements();
  const uniqueOverallVisitors = new Set<string>();

  let totalImpressions = 0;
  let ctaClicks = 0;
  let conversions = 0;
  let dismissals = 0;

  const deviceBuckets = new Map<
    AnnouncementDeviceCategory,
    { impressions: number; visitors: Set<string>; clicks: number; conversions: number; dismissals: number }
  >([
    ["Desktop", { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, dismissals: 0 }],
    ["Mobile", { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, dismissals: 0 }],
    ["Tablet", { impressions: 0, visitors: new Set(), clicks: 0, conversions: 0, dismissals: 0 }],
  ]);

  const campaignMap = new Map<
    string,
    {
      impressions: number;
      visitors: Set<string>;
      clicks: number;
      conversions: number;
      dismissals: number;
      desktopImpressions: number;
      mobileImpressions: number;
      desktopClicks: number;
      mobileClicks: number;
    }
  >();

  const trendDays = 14;
  const trendMap = new Map<string, { impressions: number; clicks: number; conversions: number }>();
  for (let i = trendDays - 1; i >= 0; i--) {
    const dayKey = new Date(nowMs - i * 86400_000).toISOString().slice(0, 10);
    trendMap.set(dayKey, { impressions: 0, clicks: 0, conversions: 0 });
  }

  for (const ev of events) {
    const dev: AnnouncementDeviceCategory =
      ev.device_category === "Mobile" || ev.device_category === "Tablet" ? ev.device_category : "Desktop";
    const devEntry = deviceBuckets.get(dev)!;

    let campEntry = campaignMap.get(ev.announcement_id);
    if (!campEntry) {
      campEntry = {
        impressions: 0,
        visitors: new Set(),
        clicks: 0,
        conversions: 0,
        dismissals: 0,
        desktopImpressions: 0,
        mobileImpressions: 0,
        desktopClicks: 0,
        mobileClicks: 0,
      };
      campaignMap.set(ev.announcement_id, campEntry);
    }

    const dayKey = ev.created_at.slice(0, 10);
    const dayBucket = trendMap.get(dayKey);

    if (ev.event_type === "IMPRESSION") {
      totalImpressions += 1;
      uniqueOverallVisitors.add(ev.visitor_hash);
      devEntry.impressions += 1;
      devEntry.visitors.add(ev.visitor_hash);
      campEntry.impressions += 1;
      campEntry.visitors.add(ev.visitor_hash);
      if (dev === "Desktop") campEntry.desktopImpressions += 1;
      else campEntry.mobileImpressions += 1;
      if (dayBucket) dayBucket.impressions += 1;
    } else if (ev.event_type === "CTA_CLICK") {
      ctaClicks += 1;
      devEntry.clicks += 1;
      campEntry.clicks += 1;
      if (dev === "Desktop") campEntry.desktopClicks += 1;
      else campEntry.mobileClicks += 1;
      if (dayBucket) dayBucket.clicks += 1;
    } else if (ev.event_type === "CONVERSION") {
      conversions += 1;
      devEntry.conversions += 1;
      campEntry.conversions += 1;
      if (dayBucket) dayBucket.conversions += 1;
    } else if (ev.event_type === "DISMISS") {
      dismissals += 1;
      devEntry.dismissals += 1;
      campEntry.dismissals += 1;
    }
  }

  const uniqueImpressions = uniqueOverallVisitors.size;
  const pct = (num: number, den: number) =>
    den > 0 ? Math.min(100, Math.round((num / den) * 1000) / 10) : 0;

  const byDevice: AnnouncementDeviceBreakdown[] = Array.from(deviceBuckets.entries()).map(
    ([device, b]) => ({
      device,
      impressions: b.impressions,
      uniqueImpressions: b.visitors.size,
      clicks: b.clicks,
      ctrPct: pct(b.clicks, b.impressions),
      conversions: b.conversions,
      dismissals: b.dismissals,
    })
  );

  const byCampaign: AnnouncementCampaignMetrics[] = allAnnouncements.map((ann) => {
    const c = campaignMap.get(ann.id);
    const imp = c?.impressions ?? 0;
    const uniq = c?.visitors.size ?? 0;
    const clk = c?.clicks ?? 0;
    const conv = c?.conversions ?? 0;
    const dis = c?.dismissals ?? 0;
    return {
      announcementId: ann.id,
      title: ann.title,
      category: ann.category,
      priorityLevel: ann.priorityLevel,
      lifecycleStatus: getAnnouncementLifecycleStatus(ann, nowMs),
      totalImpressions: imp,
      uniqueImpressions: uniq,
      ctaClicks: clk,
      ctrPct: pct(clk, imp),
      conversions: conv,
      conversionRatePct: pct(conv, clk > 0 ? clk : imp),
      dismissals: dis,
      dismissalRatePct: pct(dis, uniq > 0 ? uniq : imp),
      desktopImpressions: c?.desktopImpressions ?? 0,
      mobileImpressions: c?.mobileImpressions ?? 0,
      desktopClicks: c?.desktopClicks ?? 0,
      mobileClicks: c?.mobileClicks ?? 0,
    };
  });

  return {
    rangeDays,
    totalImpressions,
    uniqueImpressions,
    ctaClicks,
    ctrPct: pct(ctaClicks, totalImpressions),
    conversions,
    conversionRatePct: pct(conversions, ctaClicks > 0 ? ctaClicks : totalImpressions),
    dismissals,
    dismissalRatePct: pct(dismissals, uniqueImpressions > 0 ? uniqueImpressions : totalImpressions),
    byDevice,
    byCampaign,
    dailyTrend: Array.from(trendMap.entries()).map(([date, v]) => ({
      date,
      impressions: v.impressions,
      clicks: v.clicks,
      conversions: v.conversions,
    })),
  };
}

// --- Enquiries CRM ---
export interface CreateEnquiryInput {
  kind: string;
  fullName: string;
  organizationName?: string;
  email: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  country?: string;
  clientType: string;
  requiredService: string;
  projectTitle: string;
  projectDescription: string;
  estimatedBudget?: string;
  expectedTimeline?: string;
  preferredChannel: string;
  attachmentId?: string;
  additionalRequirements?: Record<string, string>;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  privacyConsent: boolean;
  sourcePath?: string;
  ipHash?: string;
}

function nextSequenceCode(db: DatabaseSync, table: "enquiries" | "support_tickets", col: "reference_code" | "ticket_number", prefix: string): string {
  const year = new Date().getFullYear();
  const basePrefix = `${prefix}-${year}-`;
  const rows = db.prepare(`SELECT ${col} as code FROM ${table} WHERE ${col} LIKE ?`).all(`${basePrefix}%`) as Array<{ code: string }>;
  let maxSeq = 0;
  for (const r of rows) {
    const rest = String(r.code || "").slice(basePrefix.length);
    const num = parseInt(rest.split("-")[0] || "0", 10);
    if (Number.isFinite(num) && num > maxSeq) maxSeq = num;
  }
  let candidate = `${basePrefix}${String(maxSeq + 1).padStart(4, "0")}`;
  const check = db.prepare(`SELECT 1 FROM ${table} WHERE ${col} = ? LIMIT 1`);
  if (check.get(candidate)) {
    candidate = `${basePrefix}${String(maxSeq + 1).padStart(4, "0")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  }
  return candidate;
}

export function createEnquiry(input: CreateEnquiryInput) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const referenceCode = nextSequenceCode(db, "enquiries", "reference_code", "KT-ENQ");
  const messageId = `<${referenceCode.toLowerCase()}@karviontechnologies.in>`;
  const extraCount = Object.values(input.additionalRequirements || {}).filter((v) => String(v || "").trim()).length;
  const qual = computeLeadQualification({
    requiredService: input.requiredService,
    estimatedBudget: input.estimatedBudget,
    expectedTimeline: input.expectedTimeline,
    clientType: input.clientType,
    organizationName: input.organizationName,
    phoneNumber: input.phoneNumber,
    country: input.country,
    projectDescription: input.projectDescription,
    hasAttachment: Boolean(input.attachmentId),
    additionalRequirementsCount: extraCount,
  });

  db.prepare(
    `INSERT INTO enquiries (
      id, reference_code, kind, full_name, organization_name, email, phone_country_code, phone_number,
      country, client_type, required_service, project_title, project_description, estimated_budget,
      expected_timeline, preferred_channel, attachment_id, privacy_consent, status, source_path, ip_hash,
      message_id, received_at, additional_requirements_json, lead_score, lead_priority, lead_score_json,
      utm_source, utm_medium, utm_campaign, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    referenceCode,
    input.kind,
    input.fullName,
    input.organizationName || null,
    input.email,
    input.phoneCountryCode || null,
    input.phoneNumber || null,
    input.country || null,
    input.clientType,
    input.requiredService,
    input.projectTitle,
    input.projectDescription,
    input.estimatedBudget || null,
    input.expectedTimeline || null,
    input.preferredChannel,
    input.attachmentId || null,
    input.privacyConsent ? 1 : 0,
    input.sourcePath || "/contact/",
    input.ipHash || null,
    messageId,
    now,
    extraCount > 0 ? JSON.stringify(input.additionalRequirements) : null,
    qual.score,
    qual.priority,
    JSON.stringify(qual),
    input.utmSource || null,
    input.utmMedium || null,
    input.utmCampaign || null,
    now,
    now
  );

  return { id, referenceCode, createdAt: now, leadScore: qual.score, leadPriority: qual.priority };
}

export function listEnquiries(statusFilter?: string, query?: string) {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM enquiries ORDER BY created_at DESC").all() as Array<
    Record<string, string | number | null>
  >;
  return rows.filter((r) => {
    if (statusFilter && statusFilter !== "All" && r.status !== statusFilter) return false;
    if (query) {
      const q = query.toLowerCase();
      const hay = `${r.reference_code} ${r.full_name} ${r.email} ${r.required_service} ${r.project_title}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus, followUpAt?: string | null) {
  const db = getDb();
  db.prepare("UPDATE enquiries SET status = ?, follow_up_at = COALESCE(?, follow_up_at), updated_at = ? WHERE id = ?").run(
    status,
    followUpAt ?? null,
    new Date().toISOString(),
    id
  );
}

export function getEnquiryForTracking(referenceCode: string) {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, reference_code, email, required_service, project_title, status, created_at, updated_at
       FROM enquiries
       WHERE upper(reference_code) = upper(?)
       LIMIT 1`
    )
    .get(referenceCode.trim()) as
    | {
        id: string;
        reference_code: string;
        email: string;
        required_service: string;
        project_title: string;
        status: string;
        created_at: string;
        updated_at: string;
      }
    | undefined;
}

export function deleteEnquiry(id: string) {
  getDb().prepare("DELETE FROM enquiries WHERE id = ?").run(id);
}

export function addEnquiryNote(enquiryId: string, authorEmail: string, noteText: string) {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO enquiry_notes (id, enquiry_id, author_email, note_text, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, enquiryId, authorEmail, noteText, new Date().toISOString());
  return id;
}

export function getEnquiryNotes(enquiryId: string) {
  return getDb()
    .prepare("SELECT * FROM enquiry_notes WHERE enquiry_id = ? ORDER BY created_at DESC")
    .all(enquiryId);
}

// --- Support Tickets ---
export function createSupportTicket(input: {
  requesterName: string;
  requesterEmail: string;
  category: string;
  priority: string;
  subject: string;
  messageText: string;
  attachmentId?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const ticketNumber = nextSequenceCode(db, "support_tickets", "ticket_number", "KT-TKT");
  const rawToken = crypto.randomBytes(16).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  db.prepare(
    `INSERT INTO support_tickets (id, ticket_number, requester_name, requester_email, category, priority, status, subject, access_token_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?, ?)`
  ).run(
    id,
    ticketNumber,
    input.requesterName,
    input.requesterEmail.toLowerCase(),
    input.category,
    input.priority || "Medium",
    input.subject,
    tokenHash,
    now,
    now
  );

  db.prepare(
    `INSERT INTO ticket_messages (id, ticket_id, sender_type, sender_name, message_text, attachment_id, created_at)
     VALUES (?, ?, 'CLIENT', ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), id, input.requesterName, input.messageText, input.attachmentId || null, now);

  return { id, ticketNumber, accessToken: rawToken, createdAt: now };
}

export function lookupSupportTicket(ticketNumber: string, email: string, token: string) {
  const db = getDb();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const ticket = db
    .prepare(
      "SELECT id, ticket_number, requester_name, requester_email, category, priority, status, subject, created_at, updated_at FROM support_tickets WHERE ticket_number = ? AND requester_email = ? AND access_token_hash = ?"
    )
    .get(ticketNumber, email.toLowerCase(), tokenHash) as Record<string, string> | undefined;
  if (!ticket) return null;
  const messages = db
    .prepare("SELECT id, sender_type, sender_name, message_text, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC")
    .all(ticket.id);
  return { ticket, messages };
}

export function listAllTickets() {
  const db = getDb();
  const tickets = db
    .prepare(
      "SELECT id, ticket_number, requester_name, requester_email, category, priority, status, subject, created_at, updated_at FROM support_tickets ORDER BY datetime(updated_at) DESC, datetime(created_at) DESC"
    )
    .all() as Array<Record<string, unknown>>;

  const msgStmt = db.prepare(
    "SELECT id, ticket_id, sender_type, sender_name, message_text, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY datetime(created_at) ASC"
  );

  return tickets.map((t) => ({
    ...t,
    messages: msgStmt.all(String(t.id)),
  }));
}

export function getTicketWithMessages(ticketId: string) {
  const db = getDb();
  const ticket = db
    .prepare(
      "SELECT id, ticket_number, requester_name, requester_email, category, priority, status, subject, created_at, updated_at FROM support_tickets WHERE id = ?"
    )
    .get(ticketId) as Record<string, unknown> | undefined;
  if (!ticket) return null;
  const messages = db
    .prepare(
      "SELECT id, ticket_id, sender_type, sender_name, message_text, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY datetime(created_at) ASC"
    )
    .all(ticketId);
  return { ...ticket, messages };
}

export function updateTicketMeta(ticketId: string, status?: TicketStatus, priority?: string) {
  const db = getDb();
  const now = new Date().toISOString();
  if (status && priority) {
    db.prepare("UPDATE support_tickets SET status = ?, priority = ?, updated_at = ? WHERE id = ?").run(
      status,
      priority,
      now,
      ticketId
    );
  } else if (status) {
    db.prepare("UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?").run(status, now, ticketId);
  } else if (priority) {
    db.prepare("UPDATE support_tickets SET priority = ?, updated_at = ? WHERE id = ?").run(priority, now, ticketId);
  }
}

export function replyToTicket(
  ticketId: string,
  senderType: "CLIENT" | "ADMIN",
  senderName: string,
  messageText: string,
  newStatus?: TicketStatus
) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO ticket_messages (id, ticket_id, sender_type, sender_name, message_text, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), ticketId, senderType, senderName, messageText, now);
  if (newStatus) {
    db.prepare("UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, ticketId);
  } else {
    db.prepare("UPDATE support_tickets SET updated_at = ? WHERE id = ?").run(now, ticketId);
  }
}

// --- Keywords, Redirects & SEO Audits ---
export function getKeywords(): KeywordEntry[] {
  const rows = getDb().prepare("SELECT data_json FROM seo_keywords ORDER BY priority ASC, keyword ASC").all() as {
    data_json: string;
  }[];
  return rows.map((r) => JSON.parse(r.data_json) as KeywordEntry);
}

export function upsertKeyword(kw: KeywordEntry) {
  const db = getDb();
  const id = kw.id || `kw-${crypto.randomUUID().slice(0, 8)}`;
  const entry = { ...kw, id };
  db.prepare(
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
       updated_at = excluded.updated_at`
  ).run(id, entry.keyword, entry.intent, entry.serviceCategory, entry.targetUrl, entry.market, entry.priority, JSON.stringify(entry), new Date().toISOString());
}

export function listAuditIssues() {
  return getDb().prepare("SELECT * FROM seo_audit_issues ORDER BY detected_at DESC, severity ASC LIMIT 100").all();
}

export function saveAuditRun(
  issues: Array<{
    severity: "Critical" | "High" | "Medium" | "Low";
    affectedUrl: string;
    issueType: string;
    description: string;
    recommendation: string;
  }>
) {
  const db = getDb();
  const runId = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare("DELETE FROM seo_audit_issues").run();
  const ins = db.prepare(
    "INSERT INTO seo_audit_issues (id, run_id, severity, affected_url, issue_type, description, recommendation, status, detected_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?)"
  );
  for (const iss of issues) {
    ins.run(crypto.randomUUID(), runId, iss.severity, iss.affectedUrl, iss.issueType, iss.description, iss.recommendation, now);
  }
  return { runId, detectedAt: now, count: issues.length };
}

// --- Analytics & Newsletter ---
export function recordAnalyticsEvent(eventType: string, pathUrl: string, referrer?: string, deviceCategory?: string) {
  getDb()
    .prepare("INSERT INTO analytics_events (id, event_type, path, referrer, device_category, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(crypto.randomUUID(), eventType, pathUrl, referrer || null, deviceCategory || "Desktop", new Date().toISOString());
}

export type NewsletterTopicPreference = "all" | "blog" | "updates";

export interface NewsletterSubscriberRow {
  id: string;
  email: string;
  status: string;
  topics: NewsletterTopicPreference;
  subscriber_name: string;
  consented_at: string;
  confirmed_at: string | null;
  updated_at: string | null;
}

export interface NewsletterDeliveryRow {
  id: string;
  event_key: string;
  event_type: string;
  title: string;
  target_url: string;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  status: string;
  created_at: string;
}

function normalizeTopics(raw?: string): NewsletterTopicPreference {
  if (raw === "blog" || raw === "updates" || raw === "all") return raw;
  return "all";
}

export function subscribeNewsletter(
  email: string,
  options?: { name?: string; topics?: string }
): { confirmToken: string; unsubscribeToken: string; alreadyConfirmed: boolean; topics: NewsletterTopicPreference } {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id, status, topics, subscriber_name FROM newsletter_subscribers WHERE email = ?")
    .get(normalized) as { id: string; status: string; topics?: string; subscriber_name?: string } | undefined;

  const confirmToken = crypto.randomBytes(16).toString("hex");
  const unsubscribeToken = crypto.randomBytes(16).toString("hex");
  const confirmHash = crypto.createHash("sha256").update(confirmToken).digest("hex");
  const unsubHash = crypto.createHash("sha256").update(unsubscribeToken).digest("hex");
  const now = new Date().toISOString();
  const topics = normalizeTopics(options?.topics || existing?.topics);
  const cleanName = (options?.name ?? existing?.subscriber_name ?? "").trim().slice(0, 80);

  if (existing && existing.status === "Confirmed") {
    db.prepare(
      `UPDATE newsletter_subscribers
       SET topics = ?, subscriber_name = ?, unsubscribe_token_hash = COALESCE(unsubscribe_token_hash, ?), updated_at = ?
       WHERE id = ?`
    ).run(topics, cleanName, unsubHash, now, existing.id);
    return { confirmToken, unsubscribeToken, alreadyConfirmed: true, topics };
  }

  db.prepare(
    `INSERT INTO newsletter_subscribers (
       id, email, status, topics, subscriber_name, confirm_token_hash, unsubscribe_token_hash, consented_at, updated_at
     )
     VALUES (?, ?, 'Pending', ?, ?, ?, ?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       status = 'Pending',
       topics = excluded.topics,
       subscriber_name = excluded.subscriber_name,
       confirm_token_hash = excluded.confirm_token_hash,
       unsubscribe_token_hash = excluded.unsubscribe_token_hash,
       consented_at = excluded.consented_at,
       updated_at = excluded.updated_at`
  ).run(crypto.randomUUID(), normalized, topics, cleanName, confirmHash, unsubHash, now, now);
  return { confirmToken, unsubscribeToken, alreadyConfirmed: false, topics };
}

export function confirmNewsletterWithDetails(token: string): {
  id: string;
  email: string;
  topics: NewsletterTopicPreference;
  subscriberName: string;
} | null {
  const db = getDb();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = db
    .prepare("SELECT id, email, topics, subscriber_name FROM newsletter_subscribers WHERE confirm_token_hash = ?")
    .get(tokenHash) as { id: string; email: string; topics?: string; subscriber_name?: string } | undefined;
  if (!row) return null;
  const now = new Date().toISOString();
  db.prepare("UPDATE newsletter_subscribers SET status = 'Confirmed', confirmed_at = ?, updated_at = ? WHERE id = ?").run(
    now,
    now,
    row.id
  );
  return {
    id: row.id,
    email: row.email,
    topics: normalizeTopics(row.topics),
    subscriberName: row.subscriber_name || "",
  };
}

export function confirmNewsletter(token: string): boolean {
  return Boolean(confirmNewsletterWithDetails(token));
}

export function unsubscribeNewsletterByToken(token: string): boolean {
  const db = getDb();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = db
    .prepare("SELECT id FROM newsletter_subscribers WHERE unsubscribe_token_hash = ? OR confirm_token_hash = ?")
    .get(tokenHash, tokenHash) as { id: string } | undefined;
  if (!row) return false;
  db.prepare("UPDATE newsletter_subscribers SET status = 'Unsubscribed', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    row.id
  );
  return true;
}

export function unsubscribeNewsletterByEmail(email: string) {
  getDb()
    .prepare("UPDATE newsletter_subscribers SET status = 'Unsubscribed', updated_at = ? WHERE email = ?")
    .run(new Date().toISOString(), email.trim().toLowerCase());
}

export function updateNewsletterPreferences(email: string, topics: NewsletterTopicPreference): boolean {
  const res = getDb()
    .prepare("UPDATE newsletter_subscribers SET topics = ?, status = 'Confirmed', updated_at = ? WHERE email = ?")
    .run(topics, new Date().toISOString(), email.trim().toLowerCase());
  return Number(res.changes || 0) > 0;
}

export function confirmNewsletterSubscriberByAdmin(id: string): boolean {
  const now = new Date().toISOString();
  const res = getDb()
    .prepare("UPDATE newsletter_subscribers SET status = 'Confirmed', confirmed_at = COALESCE(confirmed_at, ?), updated_at = ? WHERE id = ?")
    .run(now, now, id);
  return Number(res.changes || 0) > 0;
}

export function deleteNewsletterSubscriber(id: string): boolean {
  const res = getDb().prepare("DELETE FROM newsletter_subscribers WHERE id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function listNewsletterSubscribers(): NewsletterSubscriberRow[] {
  return getDb()
    .prepare(
      `SELECT id, email, status, COALESCE(topics, 'all') as topics, COALESCE(subscriber_name, '') as subscriber_name,
              consented_at, confirmed_at, updated_at
       FROM newsletter_subscribers
       ORDER BY COALESCE(updated_at, consented_at) DESC`
    )
    .all() as unknown as NewsletterSubscriberRow[];
}

export function getConfirmedSubscribersForTopic(targetTopic: "blog" | "updates" | "all"): NewsletterSubscriberRow[] {
  const rows = listNewsletterSubscribers().filter((s) => s.status === "Confirmed");
  if (targetTopic === "all") return rows;
  return rows.filter((s) => s.topics === "all" || s.topics === targetTopic);
}

export function getNewsletterDeliveryByKey(eventKey: string): NewsletterDeliveryRow | null {
  const row = getDb()
    .prepare("SELECT * FROM newsletter_deliveries WHERE event_key = ?")
    .get(eventKey) as NewsletterDeliveryRow | undefined;
  return row || null;
}

export function recordNewsletterDelivery(entry: {
  eventKey: string;
  eventType: string;
  title: string;
  targetUrl: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  status: string;
}) {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO newsletter_deliveries (
         id, event_key, event_type, title, target_url, recipient_count, sent_count, failed_count, status, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(event_key) DO UPDATE SET
         title = excluded.title,
         target_url = excluded.target_url,
         recipient_count = excluded.recipient_count,
         sent_count = excluded.sent_count,
         failed_count = excluded.failed_count,
         status = excluded.status,
         created_at = excluded.created_at`
    )
    .run(
      crypto.randomUUID(),
      entry.eventKey,
      entry.eventType,
      entry.title,
      entry.targetUrl,
      entry.recipientCount,
      entry.sentCount,
      entry.failedCount,
      entry.status,
      now
    );
}

export function listNewsletterDeliveries(limit = 40): NewsletterDeliveryRow[] {
  return getDb()
    .prepare("SELECT * FROM newsletter_deliveries ORDER BY created_at DESC LIMIT ?")
    .all(limit) as unknown as NewsletterDeliveryRow[];
}

export function deleteNewsletterDelivery(id: string): boolean {
  const res = getDb().prepare("DELETE FROM newsletter_deliveries WHERE id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function clearFailedNewsletterDeliveries(): number {
  const res = getDb()
    .prepare("DELETE FROM newsletter_deliveries WHERE status = 'FAILED'")
    .run();
  return Number(res.changes || 0);
}

// --- Team Users & Client Portal ---
export function listUsersForAdmin() {
  return getDb()
    .prepare(
      "SELECT id, email, full_name, role, is_active, totp_enabled, last_login_at, created_at FROM users ORDER BY created_at ASC"
    )
    .all() as Array<{
    id: string;
    email: string;
    full_name: string;
    role: string;
    is_active: number;
    totp_enabled: number;
    last_login_at: string | null;
    created_at: string;
  }>;
}

export function createTeamUser(input: { email: string; fullName: string; password: string; role: string }) {
  const db = getDb();
  const normalized = input.email.trim().toLowerCase();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(normalized);
  if (existing) return { ok: false as const, reason: "A user with this email already exists." };
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const hash = bcrypt.hashSync(input.password, 10);
  db.prepare(
    `INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
  ).run(id, normalized, hash, input.fullName.trim(), input.role, now, now);
  return { ok: true as const, id };
}

export function setTeamUserActive(userId: string, isActive: boolean) {
  getDb()
    .prepare("UPDATE users SET is_active = ?, updated_at = ? WHERE id = ?")
    .run(isActive ? 1 : 0, new Date().toISOString(), userId);
}

export function getClientEngagements(clientEmail: string, includeAll = false) {
  const db = getDb();
  const rows = (
    includeAll
      ? db.prepare("SELECT * FROM client_engagements ORDER BY updated_at DESC").all()
      : db.prepare("SELECT * FROM client_engagements WHERE lower(client_email) = lower(?) ORDER BY updated_at DESC").all(clientEmail)
  ) as Array<{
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
  }>;

  return rows.map((r) => ({
    id: r.id,
    clientEmail: r.client_email,
    projectCode: r.project_code,
    title: r.title,
    division: r.division,
    status: r.status,
    progressPct: r.progress_pct,
    deadlineAt: r.deadline_at || null,
    enquiryId: r.enquiry_id || null,
    details: JSON.parse(r.data_json) as {
      milestones: Array<{ title: string; state: string; targetDate: string }>;
      deliverables: Array<{ name: string; type: string; status: string; fileId?: string }>;
      invoices: Array<{ invoiceNo: string; description: string; amount: string; status: string }>;
      summary?: string;
    },
    updatedAt: r.updated_at,
  }));
}

// --- Audit Logging & Admin Overview ---
export function logAudit(actorUserId: string | null, action: string, entityType: string, entityId?: string, metadata?: unknown, ipAddress?: string) {
  getDb()
    .prepare(
      "INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, metadata_json, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      crypto.randomUUID(),
      actorUserId,
      action,
      entityType,
      entityId || null,
      metadata ? JSON.stringify(metadata) : null,
      ipAddress || null,
      new Date().toISOString()
    );
}

export function getAdminOverview() {
  const db = getDb();
  const totalEnquiries = (db.prepare("SELECT COUNT(*) as c FROM enquiries").get() as { c: number }).c;
  const newEnquiries = (db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'").get() as { c: number }).c;
  const pendingEnquiries = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status IN ('Under Review','Discussion','Proposal Sent','Negotiation')").get() as { c: number }
  ).c;
  const activeProjects = (db.prepare("SELECT COUNT(*) as c FROM projects WHERE is_published = 1").get() as { c: number }).c;
  const publishedArticles = (db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE status = 'Published'").get() as { c: number }).c;
  const publishedServices = (db.prepare("SELECT COUNT(*) as c FROM services WHERE is_published = 1").get() as { c: number }).c;
  const publishedProducts = (db.prepare("SELECT COUNT(*) as c FROM products WHERE is_published = 1").get() as { c: number }).c;
  const openTickets = (db.prepare("SELECT COUNT(*) as c FROM support_tickets WHERE status IN ('Open','In Progress')").get() as { c: number }).c;
  const recentAudit = db.prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12").all();
  const topPages = db
    .prepare("SELECT path, COUNT(*) as views FROM analytics_events WHERE event_type = 'PAGE_VIEW' GROUP BY path ORDER BY views DESC LIMIT 8")
    .all();

  return {
    totalEnquiries,
    newEnquiries,
    pendingEnquiries,
    activeProjects,
    publishedArticles,
    publishedServices,
    publishedProducts,
    openTickets,
    recentAudit,
    topPages,
  };
}

// --- Global Search ---
export function globalSearch(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: Array<{ type: string; title: string; subtitle: string; href: string }> = [];

  for (const s of getAllServices()) {
    if (`${s.title} ${s.tagline} ${s.primaryKeyword} ${s.capabilities.join(" ")}`.toLowerCase().includes(q)) {
      results.push({ type: "Service", title: s.title, subtitle: s.tagline, href: `/services/${s.slug}/` });
    }
  }
  for (const p of getAllProducts()) {
    if (`${p.name} ${p.tagline} ${p.overview}`.toLowerCase().includes(q)) {
      results.push({ type: "Product", title: p.name, subtitle: `${p.status} · ${p.tagline}`, href: `/products/${p.slug}/` });
    }
  }
  for (const pr of getAllProjects()) {
    if (`${pr.title} ${pr.subtitle} ${pr.category}`.toLowerCase().includes(q)) {
      results.push({ type: "Project", title: pr.title, subtitle: pr.subtitle, href: `/projects/${pr.slug}/` });
    }
  }
  for (const b of getAllBlogPosts()) {
    if (`${b.title} ${b.excerpt} ${b.category} ${b.tags.join(" ")}`.toLowerCase().includes(q)) {
      results.push({ type: "Article", title: b.title, subtitle: `${b.category} · ${b.readingTime}`, href: `/blog/${b.slug}/` });
    }
  }
  for (const f of getAllFaqs()) {
    if (`${f.question} ${f.answer}`.toLowerCase().includes(q)) {
      results.push({ type: "FAQ", title: f.question, subtitle: f.category, href: `/faq/#${f.id}` });
    }
  }

  return results.slice(0, 20);
}

// --- Karvion Smart Popup Studio ---
export function getAllPopupCampaigns(): PopupCampaign[] {
  const rows = getDb()
    .prepare("SELECT data_json FROM popup_campaigns ORDER BY priority DESC, updated_at DESC")
    .all() as Array<{ data_json: string }>;
  const out: PopupCampaign[] = [];
  for (const r of rows) {
    try {
      out.push(JSON.parse(r.data_json) as PopupCampaign);
    } catch {
      // ignore corrupted row
    }
  }
  return out;
}

export function getActivePopupCampaigns(nowMs = Date.now()): PopupCampaign[] {
  return getAllPopupCampaigns().filter((p) => {
    if (p.status !== "Published" && p.status !== "Scheduled") return false;
    if (p.startAt) {
      const s = Date.parse(p.startAt);
      if (!Number.isNaN(s) && nowMs < s) return false;
    }
    if (p.expiresAt) {
      const e = Date.parse(p.expiresAt);
      if (!Number.isNaN(e) && nowMs > e) return false;
    }
    return true;
  });
}

export function getPopupCampaignById(id: string): PopupCampaign | null {
  const row = getDb().prepare("SELECT data_json FROM popup_campaigns WHERE id = ?").get(id) as
    | { data_json: string }
    | undefined;
  if (!row) return null;
  try {
    return JSON.parse(row.data_json) as PopupCampaign;
  } catch {
    return null;
  }
}

export function savePopupCampaign(campaign: PopupCampaign): PopupCampaign {
  const now = new Date().toISOString();
  const id = campaign.id?.trim() || crypto.randomUUID();
  const normalized: PopupCampaign = {
    ...campaign,
    id,
    createdAt: campaign.createdAt || now,
    updatedAt: now,
  };
  getDb()
    .prepare(
      `INSERT INTO popup_campaigns (id, name, status, priority, start_at, expires_at, data_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         status = excluded.status,
         priority = excluded.priority,
         start_at = excluded.start_at,
         expires_at = excluded.expires_at,
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    )
    .run(
      normalized.id,
      normalized.name,
      normalized.status,
      normalized.priority,
      normalized.startAt,
      normalized.expiresAt,
      JSON.stringify(normalized),
      normalized.createdAt,
      normalized.updatedAt
    );
  return normalized;
}

export function deletePopupCampaign(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM popup_campaigns WHERE id = ?").run(id);
  db.prepare("DELETE FROM popup_events WHERE popup_id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function savePopupMedia(input: {
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
  dataBase64: string;
  sizeBytes: number;
  sha256: string;
}): PopupMediaAsset {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO popup_media (id, file_name, mime_type, size_bytes, width, height, sha256, data_base64, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(id, input.fileName, input.mimeType, input.sizeBytes, input.width, input.height, input.sha256, input.dataBase64, now);
  return {
    id,
    fileName: input.fileName,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    width: input.width,
    height: input.height,
    url: `/api/media/${id}/`,
    createdAt: now,
  };
}

export function listPopupMedia(limit = 60): PopupMediaAsset[] {
  const rows = getDb()
    .prepare("SELECT id, file_name, mime_type, size_bytes, width, height, created_at FROM popup_media ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Array<{
    id: string;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    width: number;
    height: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    fileName: r.file_name,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    width: r.width,
    height: r.height,
    url: `/api/media/${r.id}/`,
    createdAt: r.created_at,
  }));
}

export function getPopupMediaBinaryById(id: string): {
  id: string;
  mimeType: string;
  fileName: string;
  sha256: string;
  buffer: Buffer;
} | null {
  const row = getDb()
    .prepare("SELECT id, mime_type, file_name, sha256, data_base64 FROM popup_media WHERE id = ?")
    .get(id) as
    | { id: string; mime_type: string; file_name: string; sha256: string; data_base64: string }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    mimeType: row.mime_type,
    fileName: row.file_name,
    sha256: row.sha256,
    buffer: Buffer.from(row.data_base64, "base64"),
  };
}

export function deletePopupMediaById(id: string): boolean {
  const res = getDb().prepare("DELETE FROM popup_media WHERE id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function recordPopupEvent(entry: {
  popupId: string;
  eventType: PopupEventType;
  visitorHash: string;
  deviceCategory: "Desktop" | "Mobile" | "Tablet";
  pagePath: string;
  dedupeKey: string;
}) {
  const res = getDb()
    .prepare(
      `INSERT OR IGNORE INTO popup_events (id, popup_id, event_type, visitor_hash, device_category, page_path, dedupe_key, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      crypto.randomUUID(),
      entry.popupId,
      entry.eventType,
      entry.visitorHash,
      entry.deviceCategory,
      entry.pagePath.slice(0, 200),
      entry.dedupeKey,
      new Date().toISOString()
    );
  return Number(res.changes || 0) > 0;
}

export function getPopupAnalyticsSummary(rangeDays: number | null = 30): PopupAnalyticsSummary {
  const db = getDb();
  const campaigns = getAllPopupCampaigns();
  const cutoffIso = rangeDays ? new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000).toISOString() : null;
  const rows = (cutoffIso
    ? db
        .prepare("SELECT popup_id, event_type, visitor_hash, device_category, created_at FROM popup_events WHERE created_at >= ?")
        .all(cutoffIso)
    : db.prepare("SELECT popup_id, event_type, visitor_hash, device_category, created_at FROM popup_events").all()) as Array<{
    popup_id: string;
    event_type: PopupEventType;
    visitor_hash: string;
    device_category: string;
    created_at: string;
  }>;

  const pct = (part: number, whole: number) => (whole > 0 ? Number(((part / whole) * 100).toFixed(2)) : 0);

  const uniqueOverall = new Set<string>();
  let totalImpressions = 0;
  let totalClicks = 0;
  let totalConversions = 0;
  const dailyMap = new Map<string, { impressions: number; clicks: number; conversions: number }>();

  const perPopup = new Map<
    string,
    {
      impressions: number;
      visitors: Set<string>;
      primaryClicks: number;
      secondaryClicks: number;
      closes: number;
      conversions: number;
      desktop: number;
      mobile: number;
      tablet: number;
    }
  >();

  for (const row of rows) {
    let bucket = perPopup.get(row.popup_id);
    if (!bucket) {
      bucket = {
        impressions: 0,
        visitors: new Set(),
        primaryClicks: 0,
        secondaryClicks: 0,
        closes: 0,
        conversions: 0,
        desktop: 0,
        mobile: 0,
        tablet: 0,
      };
      perPopup.set(row.popup_id, bucket);
    }

    const day = row.created_at.slice(0, 10);
    let dRow = dailyMap.get(day);
    if (!dRow) {
      dRow = { impressions: 0, clicks: 0, conversions: 0 };
      dailyMap.set(day, dRow);
    }

    if (row.event_type === "impression") {
      totalImpressions += 1;
      bucket.impressions += 1;
      bucket.visitors.add(row.visitor_hash);
      uniqueOverall.add(row.visitor_hash);
      dRow.impressions += 1;
      if (row.device_category === "Mobile") bucket.mobile += 1;
      else if (row.device_category === "Tablet") bucket.tablet += 1;
      else bucket.desktop += 1;
    } else if (row.event_type === "cta_primary") {
      totalClicks += 1;
      bucket.primaryClicks += 1;
      dRow.clicks += 1;
    } else if (row.event_type === "cta_secondary") {
      totalClicks += 1;
      bucket.secondaryClicks += 1;
      dRow.clicks += 1;
    } else if (row.event_type === "close") {
      bucket.closes += 1;
    } else if (row.event_type === "conversion") {
      totalConversions += 1;
      bucket.conversions += 1;
      dRow.conversions += 1;
    }
  }

  const byCampaign: PopupCampaignMetrics[] = campaigns.map((c) => {
    const b = perPopup.get(c.id);
    const impressions = b?.impressions || 0;
    const clicks = (b?.primaryClicks || 0) + (b?.secondaryClicks || 0);
    const conversions = b?.conversions || 0;
    return {
      popupId: c.id,
      name: c.name,
      status: c.status,
      layout: c.layout,
      priority: c.priority,
      impressions,
      uniqueVisitors: b?.visitors.size || 0,
      primaryClicks: b?.primaryClicks || 0,
      secondaryClicks: b?.secondaryClicks || 0,
      totalClicks: clicks,
      closes: b?.closes || 0,
      conversions,
      ctrPct: pct(clicks, impressions),
      conversionRatePct: pct(conversions, impressions),
      byDevice: {
        desktop: b?.desktop || 0,
        mobile: b?.mobile || 0,
        tablet: b?.tablet || 0,
      },
    };
  });

  const activeCampaigns = campaigns.filter((c) => c.status === "Published" || c.status === "Scheduled").length;

  return {
    totalCampaigns: campaigns.length,
    activeCampaigns,
    totalImpressions,
    uniqueVisitors: uniqueOverall.size,
    totalClicks,
    totalConversions,
    overallCtrPct: pct(totalClicks, totalImpressions),
    byCampaign,
    dailyTrend: Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, val]) => ({ date, ...val })),
  };
}

export function setEncryptedSiteSecretRow(secretKey: string, encryptedValue: string) {
  getDb()
    .prepare(
      `INSERT INTO site_secrets (secret_key, encrypted_value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(secret_key) DO UPDATE SET
         encrypted_value = excluded.encrypted_value,
         updated_at = excluded.updated_at`
    )
    .run(secretKey, encryptedValue, new Date().toISOString());
}

export function getEncryptedSiteSecretRow(secretKey: string): string | null {
  const row = getDb()
    .prepare("SELECT encrypted_value FROM site_secrets WHERE secret_key = ?")
    .get(secretKey) as { encrypted_value: string } | undefined;
  return row?.encrypted_value || null;
}

export function deleteSiteSecretRow(secretKey: string): boolean {
  const res = getDb().prepare("DELETE FROM site_secrets WHERE secret_key = ?").run(secretKey);
  return Number(res.changes || 0) > 0;
}

export function recordAiUsageLog(
  feature: string,
  provider: string,
  status: string,
  tokensTotal = 0,
  latencyMs = 0
) {
  getDb()
    .prepare(
      `INSERT INTO ai_usage_logs (id, feature, provider, status, tokens_total, latency_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      crypto.randomUUID(),
      feature,
      provider,
      status,
      Math.max(0, Math.round(tokensTotal)),
      Math.max(0, Math.round(latencyMs)),
      new Date().toISOString()
    );
}

export function getAiUsageSummary() {
  const db = getDb();
  const cutoff24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const total24h = (
    db.prepare("SELECT COUNT(*) as c FROM ai_usage_logs WHERE created_at >= ?").get(cutoff24h) as { c: number }
  ).c;
  const gemini24h = (
    db.prepare("SELECT COUNT(*) as c FROM ai_usage_logs WHERE created_at >= ? AND provider = 'gemini' AND status = 'SUCCESS'").get(cutoff24h) as { c: number }
  ).c;
  const tokens24h = (
    db.prepare("SELECT COALESCE(SUM(tokens_total), 0) as t FROM ai_usage_logs WHERE created_at >= ?").get(cutoff24h) as { t: number }
  ).t;
  const byFeature = db
    .prepare(
      "SELECT feature, COUNT(*) as calls, COALESCE(SUM(tokens_total), 0) as tokens FROM ai_usage_logs WHERE created_at >= ? GROUP BY feature ORDER BY calls DESC"
    )
    .all(cutoff24h) as Array<{ feature: string; calls: number; tokens: number }>;

  return { total24h, gemini24h, tokens24h, byFeature };
}

// --- KARVION AI CONCIERGE, KNOWLEDGE CENTER & CONTROL CENTER ---
export function getDefaultAiConciergeConfig(): AiConciergeConfig {
  return {
    enabled: true,
    maintenanceMode: false,
    maintenanceMessage:
      "KARVION AI Concierge is temporarily undergoing maintenance. Please use our Contact page or Project Planner directly.",
    assistantName: "KARVION AI",
    welcomeMessage:
      "Ask about our custom software engineering, AI workflows, REST APIs, managed cloud infrastructure, or authorized security testing—or prepare a project brief.",
    introText: "Online · Services & project scoping",
    suggestedPrompts: [
      "Explore Our Services",
      "Discover Our Products",
      "Discuss a Project",
      "Cybersecurity Solutions",
      "AI & Software Development",
      "Contact Our Team",
    ],
    personality: "executive",
    language: "en",
    provider: "gemini",
    model: "gemini-2.5-flash",
    fallbackModel: "gemini-2.0-flash",
    temperature: 0.35,
    maxOutputTokens: 900,
    timeoutMs: 15000,
    rateLimitPerHour: 40,
    dailyRequestLimit: 2500,
    launcherPosition: "bottom-right",
    launcherSize: "standard",
    windowWidthPx: 420,
    windowHeightPx: 580,
    showUnreadDot: true,
    storeConversations: true,
    retentionDays: 14,
    updatedAt: new Date().toISOString(),
  };
}

export function getAiConciergeConfig(): AiConciergeConfig {
  const row = getDb()
    .prepare("SELECT data_json FROM ai_concierge_config WHERE id = 'default'")
    .get() as { data_json: string } | undefined;
  const def = getDefaultAiConciergeConfig();
  if (!row) return def;
  try {
    return { ...def, ...(JSON.parse(row.data_json) as Partial<AiConciergeConfig>) };
  } catch {
    return def;
  }
}

export function saveAiConciergeConfig(patch: Partial<AiConciergeConfig>): AiConciergeConfig {
  const current = getAiConciergeConfig();
  const next: AiConciergeConfig = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  getDb()
    .prepare(
      `INSERT INTO ai_concierge_config (id, data_json, updated_at)
       VALUES ('default', ?, ?)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    )
    .run(JSON.stringify(next), next.updatedAt);
  return next;
}

export function listAiKnowledgeEntries(onlyActive = false): AiKnowledgeEntry[] {
  const sql = onlyActive
    ? "SELECT * FROM ai_knowledge_entries WHERE status = 'Active' ORDER BY updated_at DESC"
    : "SELECT * FROM ai_knowledge_entries ORDER BY updated_at DESC";
  const rows = getDb().prepare(sql).all() as Array<{
    id: string;
    category: AiKnowledgeCategory;
    title: string;
    content: string;
    source: string;
    source_url: string;
    doc_id: string | null;
    status: "Active" | "Inactive";
    created_at: string;
    updated_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    title: r.title,
    content: r.content,
    source: r.source,
    sourceUrl: r.source_url,
    docId: r.doc_id,
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export function saveAiKnowledgeEntry(input: {
  id?: string;
  category: AiKnowledgeCategory;
  title: string;
  content: string;
  source?: string;
  sourceUrl?: string;
  docId?: string | null;
  status?: "Active" | "Inactive";
}): AiKnowledgeEntry {
  const now = new Date().toISOString();
  const id = input.id?.trim() || crypto.randomUUID();
  const existing = getDb()
    .prepare("SELECT created_at FROM ai_knowledge_entries WHERE id = ?")
    .get(id) as { created_at: string } | undefined;
  const createdAt = existing?.created_at || now;
  const status = input.status === "Inactive" ? "Inactive" : "Active";
  const source = (input.source || "Admin Entry").trim();
  const sourceUrl = (input.sourceUrl || "/").trim();

  getDb()
    .prepare(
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
         updated_at = excluded.updated_at`
    )
    .run(id, input.category, input.title, input.content, source, sourceUrl, input.docId || null, status, createdAt, now);

  return {
    id,
    category: input.category,
    title: input.title,
    content: input.content,
    source,
    sourceUrl,
    docId: input.docId || null,
    status,
    createdAt,
    updatedAt: now,
  };
}

export function deleteAiKnowledgeEntry(id: string): boolean {
  const res = getDb().prepare("DELETE FROM ai_knowledge_entries WHERE id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function saveAiKnowledgeDocument(input: {
  id?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  status?: "PendingReview" | "Approved" | "Archived";
  entryId?: string | null;
}): AiKnowledgeDocument {
  const now = new Date().toISOString();
  const id = input.id?.trim() || crypto.randomUUID();
  const existing = getDb().prepare("SELECT created_at FROM ai_knowledge_documents WHERE id = ?").get(id) as
    | { created_at: string }
    | undefined;
  const createdAt = existing?.created_at || now;
  const status = input.status || "PendingReview";
  getDb()
    .prepare(
      `INSERT INTO ai_knowledge_documents (id, file_name, mime_type, size_bytes, extracted_text, status, entry_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         extracted_text = excluded.extracted_text,
         status = excluded.status,
         entry_id = excluded.entry_id,
         updated_at = excluded.updated_at`
    )
    .run(id, input.fileName, input.mimeType, input.sizeBytes, input.extractedText, status, input.entryId || null, createdAt, now);

  return {
    id,
    fileName: input.fileName,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    extractedText: input.extractedText,
    status,
    entryId: input.entryId || null,
    createdAt,
    updatedAt: now,
  };
}

export function listAiKnowledgeDocuments(): AiKnowledgeDocument[] {
  const rows = getDb()
    .prepare("SELECT * FROM ai_knowledge_documents ORDER BY updated_at DESC")
    .all() as Array<{
    id: string;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    extracted_text: string;
    status: "PendingReview" | "Approved" | "Archived";
    entry_id: string | null;
    created_at: string;
    updated_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    fileName: r.file_name,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    extractedText: r.extracted_text,
    status: r.status,
    entryId: r.entry_id,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export function deleteAiKnowledgeDocument(id: string): boolean {
  const res = getDb().prepare("DELETE FROM ai_knowledge_documents WHERE id = ?").run(id);
  return Number(res.changes || 0) > 0;
}

export function purgeExpiredAiConversations() {
  const db = getDb();
  const now = new Date().toISOString();
  const expired = db
    .prepare("SELECT id FROM ai_conversations WHERE expires_at < ?")
    .all(now) as Array<{ id: string }>;
  for (const row of expired) {
    db.prepare("DELETE FROM ai_messages WHERE conversation_id = ?").run(row.id);
    db.prepare("DELETE FROM ai_conversations WHERE id = ?").run(row.id);
  }
}

export function getOrCreateAiConversation(input: {
  conversationId?: string;
  sessionKey: string;
  pagePath: string;
  retentionDays: number;
}): AiConversationRecord {
  purgeExpiredAiConversations();
  const db = getDb();
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + Math.max(1, input.retentionDays) * 24 * 60 * 60 * 1000).toISOString();

  if (input.conversationId) {
    const existing = db
      .prepare("SELECT * FROM ai_conversations WHERE id = ? AND session_key = ?")
      .get(input.conversationId, input.sessionKey) as
      | {
          id: string;
          session_key: string;
          page_path: string;
          intent: string;
          lead_status: "None" | "Qualified" | "Submitted" | "Handoff";
          lead_ref: string;
          message_count: number;
          summary: string;
          expires_at: string;
          created_at: string;
          updated_at: string;
        }
      | undefined;
    if (existing) {
      return {
        id: existing.id,
        sessionKey: existing.session_key,
        pagePath: existing.page_path,
        intent: existing.intent,
        leadStatus: existing.lead_status,
        leadRef: existing.lead_ref,
        messageCount: existing.message_count,
        summary: existing.summary,
        expiresAt: existing.expires_at,
        createdAt: existing.created_at,
        updatedAt: existing.updated_at,
      };
    }
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO ai_conversations (id, session_key, page_path, intent, lead_status, lead_ref, message_count, summary, expires_at, created_at, updated_at)
     VALUES (?, ?, ?, 'general', 'None', '', 0, '', ?, ?, ?)`
  ).run(id, input.sessionKey, input.pagePath.slice(0, 180), expiresAt, now, now);

  return {
    id,
    sessionKey: input.sessionKey,
    pagePath: input.pagePath.slice(0, 180),
    intent: "general",
    leadStatus: "None",
    leadRef: "",
    messageCount: 0,
    summary: "",
    expiresAt,
    createdAt: now,
    updatedAt: now,
  };
}

export function appendAiMessage(input: {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  intent?: string;
  sources?: AiSourceCitation[];
  links?: Array<{ label: string; href: string }>;
  latencyMs?: number;
  providerUsed?: string;
  isUnanswered?: boolean;
  summaryUpdate?: string;
}): AiConversationMessage {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO ai_messages (id, conversation_id, role, content, intent, sources_json, links_json, latency_ms, provider_used, is_unanswered, feedback, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    input.conversationId,
    input.role,
    input.content,
    input.intent || "",
    JSON.stringify(input.sources || []),
    JSON.stringify(input.links || []),
    Math.max(0, Math.round(input.latencyMs || 0)),
    input.providerUsed || "",
    input.isUnanswered ? 1 : 0,
    now
  );

  db.prepare(
    `UPDATE ai_conversations
     SET message_count = message_count + 1,
         intent = CASE WHEN ? != '' THEN ? ELSE intent END,
         summary = CASE WHEN ? != '' THEN ? ELSE summary END,
         updated_at = ?
     WHERE id = ?`
  ).run(
    input.intent || "",
    input.intent || "",
    input.summaryUpdate || "",
    input.summaryUpdate || "",
    now,
    input.conversationId
  );

  return {
    id,
    conversationId: input.conversationId,
    role: input.role,
    content: input.content,
    intent: input.intent || "",
    sources: input.sources || [],
    links: input.links || [],
    latencyMs: input.latencyMs || 0,
    providerUsed: input.providerUsed || "",
    isUnanswered: Boolean(input.isUnanswered),
    feedback: 0,
    createdAt: now,
  };
}

export function getAiConversationMessages(conversationId: string, sessionKey?: string): AiConversationMessage[] {
  const db = getDb();
  if (sessionKey) {
    const owner = db
      .prepare("SELECT id FROM ai_conversations WHERE id = ? AND session_key = ?")
      .get(conversationId, sessionKey);
    if (!owner) return [];
  }
  const rows = db
    .prepare("SELECT * FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC")
    .all(conversationId) as Array<{
    id: string;
    conversation_id: string;
    role: "user" | "assistant";
    content: string;
    intent: string;
    sources_json: string;
    links_json: string;
    latency_ms: number;
    provider_used: string;
    is_unanswered: number;
    feedback: number;
    created_at: string;
  }>;

  return rows.map((r) => {
    let sources: AiSourceCitation[] = [];
    let links: Array<{ label: string; href: string }> = [];
    try {
      sources = JSON.parse(r.sources_json) as AiSourceCitation[];
    } catch {
      sources = [];
    }
    try {
      links = JSON.parse(r.links_json) as Array<{ label: string; href: string }>;
    } catch {
      links = [];
    }
    return {
      id: r.id,
      conversationId: r.conversation_id,
      role: r.role,
      content: r.content,
      intent: r.intent,
      sources,
      links,
      latencyMs: r.latency_ms,
      providerUsed: r.provider_used,
      isUnanswered: r.is_unanswered === 1,
      feedback: r.feedback,
      createdAt: r.created_at,
    };
  });
}

export function deleteAiConversation(conversationId: string, sessionKey?: string): boolean {
  const db = getDb();
  if (sessionKey) {
    const res = db
      .prepare("DELETE FROM ai_conversations WHERE id = ? AND session_key = ?")
      .run(conversationId, sessionKey);
    if (!res.changes) return false;
    db.prepare("DELETE FROM ai_messages WHERE conversation_id = ?").run(conversationId);
    return true;
  }
  const res = db.prepare("DELETE FROM ai_conversations WHERE id = ?").run(conversationId);
  db.prepare("DELETE FROM ai_messages WHERE conversation_id = ?").run(conversationId);
  return Number(res.changes || 0) > 0;
}

export function updateAiConversationLead(
  conversationId: string,
  leadStatus: "Qualified" | "Submitted" | "Handoff",
  leadRef: string
) {
  getDb()
    .prepare("UPDATE ai_conversations SET lead_status = ?, lead_ref = ?, updated_at = ? WHERE id = ?")
    .run(leadStatus, leadRef, new Date().toISOString(), conversationId);
}

export function setAiMessageFeedback(messageId: string, sessionKey: string, feedback: 1 | -1): boolean {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.id FROM ai_messages m
       JOIN ai_conversations c ON c.id = m.conversation_id
       WHERE m.id = ? AND c.session_key = ?`
    )
    .get(messageId, sessionKey) as { id: string } | undefined;
  if (!row) return false;
  db.prepare("UPDATE ai_messages SET feedback = ? WHERE id = ?").run(feedback, messageId);
  return true;
}

export function listAiConversations(limit = 50): AiConversationRecord[] {
  purgeExpiredAiConversations();
  const rows = getDb()
    .prepare("SELECT * FROM ai_conversations ORDER BY updated_at DESC LIMIT ?")
    .all(limit) as Array<{
    id: string;
    session_key: string;
    page_path: string;
    intent: string;
    lead_status: "None" | "Qualified" | "Submitted" | "Handoff";
    lead_ref: string;
    message_count: number;
    summary: string;
    expires_at: string;
    created_at: string;
    updated_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    sessionKey: r.session_key,
    pagePath: r.page_path,
    intent: r.intent,
    leadStatus: r.lead_status,
    leadRef: r.lead_ref,
    messageCount: r.message_count,
    summary: r.summary,
    expiresAt: r.expires_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export function listUnansweredAiQuestions(limit = 40) {
  const db = getDb();
  const unansweredMsgs = db
    .prepare(
      `SELECT id, conversation_id, content, created_at FROM ai_messages
       WHERE role = 'assistant' AND is_unanswered = 1
       ORDER BY created_at DESC LIMIT ?`
    )
    .all(limit) as Array<{ id: string; conversation_id: string; content: string; created_at: string }>;

  const findPrevUser = db.prepare(
    `SELECT content FROM ai_messages
     WHERE conversation_id = ? AND role = 'user' AND created_at <= ?
     ORDER BY created_at DESC LIMIT 1`
  );

  return unansweredMsgs.map((m) => {
    const userMsg = findPrevUser.get(m.conversation_id, m.created_at) as { content: string } | undefined;
    return {
      messageId: m.id,
      conversationId: m.conversation_id,
      question: userMsg?.content || "Unrecorded question",
      assistantReply: m.content,
      askedAt: m.created_at,
    };
  });
}

export function getAiControlCenterOverview(): AiControlCenterOverview {
  purgeExpiredAiConversations();
  const db = getDb();
  const cutoff24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const activeWindow = new Date(Date.now() - 30 * 60 * 1000).toISOString();

  const totalConversations = (db.prepare("SELECT COUNT(*) as c FROM ai_conversations").get() as { c: number }).c;
  const activeConversations = (
    db.prepare("SELECT COUNT(*) as c FROM ai_conversations WHERE updated_at >= ?").get(activeWindow) as { c: number }
  ).c;
  const leadsGenerated = (
    db.prepare("SELECT COUNT(*) as c FROM ai_conversations WHERE lead_status IN ('Submitted', 'Handoff')").get() as {
      c: number;
    }
  ).c;
  const unansweredCount = (
    db.prepare("SELECT COUNT(*) as c FROM ai_messages WHERE role = 'assistant' AND is_unanswered = 1").get() as {
      c: number;
    }
  ).c;

  const avgLatRow = db
    .prepare("SELECT AVG(latency_ms) as avg_lat FROM ai_messages WHERE role = 'assistant' AND latency_ms > 0")
    .get() as { avg_lat: number | null };

  const requests24h = (
    db.prepare("SELECT COUNT(*) as c FROM ai_usage_logs WHERE created_at >= ?").get(cutoff24h) as { c: number }
  ).c;
  const geminiCalls24h = (
    db
      .prepare("SELECT COUNT(*) as c FROM ai_usage_logs WHERE created_at >= ? AND provider = 'gemini' AND status = 'SUCCESS'")
      .get(cutoff24h) as { c: number }
  ).c;
  const failedRequests24h = (
    db.prepare("SELECT COUNT(*) as c FROM ai_usage_logs WHERE created_at >= ? AND status LIKE 'ERR%'").get(cutoff24h) as { c: number }
  ).c;
  const tokens24h = (
    db.prepare("SELECT COALESCE(SUM(tokens_total), 0) as t FROM ai_usage_logs WHERE created_at >= ?").get(cutoff24h) as {
      t: number;
    }
  ).t;

  const estimatedCostUsd = Number(((tokens24h / 1_000_000) * 0.2).toFixed(4));

  const topIntents = db
    .prepare(
      "SELECT intent, COUNT(*) as count FROM ai_conversations WHERE intent != '' GROUP BY intent ORDER BY count DESC LIMIT 8"
    )
    .all() as Array<{ intent: string; count: number }>;

  const popularQuestions = db
    .prepare(
      `SELECT content as question, COUNT(*) as count, MAX(created_at) as lastAskedAt
       FROM ai_messages
       WHERE role = 'user'
       GROUP BY lower(trim(content))
       ORDER BY count DESC, lastAskedAt DESC
       LIMIT 8`
    )
    .all() as Array<{ question: string; count: number; lastAskedAt: string }>;

  return {
    totalConversations,
    activeConversations,
    avgLatencyMs: Math.round(avgLatRow?.avg_lat || 0),
    requests24h,
    geminiCalls24h,
    failedRequests24h,
    tokens24h,
    estimatedCostUsd,
    unansweredCount,
    leadsGenerated,
    topIntents,
    popularQuestions,
  };
}
