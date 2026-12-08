# System Architecture, Database & Backend Specification (`architecture.md`)

This document defines the production backend, database schema, security controls, Administrator Dashboard, Support System, Future Client Portal, Email Infrastructure, Analytics, and Deployment architecture for **Karvion Technologies** (`https://www.karviontechnologies.in/`).

---

## 1. Recommended Production Stack

Keep the stack unified, maintainable, and aligned with the design system:

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend & SSR/ISR** | **Next.js (App Router) + React 19 + TypeScript (Strict)** | SEO-indexed corporate, service, product, project, blog, and legal pages; React Server Components + Client Islands |
| **Styling & Motion** | **Tailwind CSS v4 + Framer Motion + GSAP + Lucide Icons** | Preserves the exact `.liquid-glass` / `#0a0a0a` / `Instrument Serif` UI system |
| **Backend API** | **Next.js Route Handlers (Node.js runtime)** *(or separate FastAPI microservice if Python AI/ML workloads require isolation)* | Validation, auth/RBAC, CRM, CMS CRUD, ticketing, uploads, email dispatch |
| **Database** | **PostgreSQL 16** with **Prisma** or **Drizzle ORM** | Primary relational store for CMS, enquiries, tickets, users, audit logs |
| **Cache & Queues** | **Redis** | Rate limiting, brute-force lockouts, session cache, background email/analytics queue |
| **Object Storage** | **Local encrypted volume (VPS)** or **S3-compatible private bucket (R2 / AWS S3)** | Enquiry attachments, ticket attachments, CMS media (served safely) |
| **Edge & Hosting** | **Ubuntu 24.04 LTS VPS + Docker + Nginx + Cloudflare** | TLS termination, WAF, DDoS mitigation, reverse proxy, automated off-site DB backups |
| **CI/CD** | **GitHub Actions** | Automated typecheck, lint, test, Docker build, zero-downtime deployment |

---

## 2. Database Schema (PostgreSQL)

All tables use `UUID` primary keys (`gen_random_uuid()`), `created_at`, and `updated_at` timestamps.

### 2.1 Core Identity & Security Tables
* **`users`**: `id`, `email` (unique), `password_hash` (Argon2id), `full_name`, `role` (`SUPER_ADMIN | ADMIN | EDITOR | SUPPORT_AGENT | CLIENT`), `mfa_enabled`, `mfa_secret_enc`, `is_active`, `failed_login_attempts`, `locked_until`, `last_login_at`, `created_at`, `updated_at`.
* **`sessions`**: `id`, `user_id` (FK), `token_hash` (SHA-256), `ip_address`, `user_agent`, `expires_at`, `revoked_at`, `created_at`.
* **`audit_logs`**: `id`, `actor_user_id` (FK nullable), `action` (e.g., `ENQUIRY_STATUS_UPDATED`, `LOGIN_FAILED`, `SERVICE_PUBLISHED`), `entity_type`, `entity_id`, `metadata_json`, `ip_address`, `created_at`.

### 2.2 CMS & Catalog Tables
* **`site_config`**: Single-row / key-value config managed by Admin (`company_name`, `domain`, `official_email`, `whatsapp_number`, `business_hours_json`, `social_links_json`, `maintenance_mode`, `announcement_banner_json`, `budget_tiers_json`, `default_seo_json`).
* **`service_divisions`**: `id`, `slug` (unique), `title`, `tagline`, `summary`, `icon_name`, `hero_image`, `display_order`, `is_published`, `seo_title`, `seo_description`.
* **`services`**: `id`, `division_id` (FK), `slug` (unique), `title`, `short_description`, `full_content_mdx`, `problems_solved_json`, `target_audience_json`, `capabilities_json`, `technologies_json`, `deliverables_json`, `process_steps_json`, `faqs_json`, `requires_authorization_notice` (bool — true for pentesting & reverse engineering), `cta_label`, `is_featured`, `is_published`, `seo_title`, `seo_description`.
* **`products`**: `id`, `slug` (unique), `name`, `tagline`, `overview`, `problem_solved`, `capabilities_json`, `features_json`, `intended_users_json`, `tech_stack_json`, `docs_url`, `screenshots_json`, `status` (`IN_DEVELOPMENT | BETA | AVAILABLE | COMING_SOON | DISCONTINUED`), `is_published`, `seo_title`, `seo_description`.
* **`projects`**: `id`, `slug` (unique), `title`, `subtitle`, `category`, `designation` (`CLIENT | INTERNAL | RESEARCH`), `client_name_if_permitted` (nullable), `status` (`DEPLOYED | ACTIVE | IN_DEVELOPMENT | ARCHIVED`), `description`, `problem_statement`, `solution_provided`, `features_json`, `technologies_json`, `images_json`, `live_url`, `github_url`, `completed_at`, `case_study_mdx`, `is_featured`, `is_published`, `seo_title`, `seo_description`.
* **`blog_posts`**: `id`, `slug` (unique), `title`, `subtitle`, `excerpt`, `content_mdx`, `content_type` (`RESEARCH | TUTORIAL | GUIDE | OPINION | NEWS_COMMENTARY`), `category`, `tags_json`, `author_id` (FK), `featured_image`, `reading_time_mins`, `status` (`DRAFT | SCHEDULED | PUBLISHED`), `published_at`, `is_featured`, `seo_title`, `seo_description`.
* **`knowledge_base_articles`**: `id`, `slug`, `category`, `title`, `content_mdx`, `is_published`, `display_order`.
* **`faqs`**: `id`, `category`, `question`, `answer`, `display_order`, `is_published`.
* **`testimonials`**: `id`, `client_name`, `organization`, `role`, `feedback`, `project_category`, `has_permission` (bool), `is_verified` (bool), `is_published` (bool — strictly requires `has_permission && is_verified`).

### 2.3 Client Acquisition, Support & Analytics Tables
* **`enquiries`**:
  * `id`, `reference_code` (unique, e.g., `KT-ENQ-2026-0001`), `kind` (`PROJECT | QUOTE | CONSULTATION | PARTNERSHIP | BROCHURE_REQUEST | PRODUCT_ACCESS`)
  * `full_name`, `organization_name`, `email`, `phone_country_code`, `phone_number`, `country`, `client_type` (`INDIVIDUAL | STARTUP | SMALL_BUSINESS | MEDIUM_BUSINESS | ENTERPRISE | AGENCY | DEVELOPER | OTHER`)
  * `required_service_slug`, `project_title`, `project_description`, `estimated_budget`, `expected_timeline`, `preferred_channel` (`EMAIL | WHATSAPP | CALL | TELEGRAM | VIDEO_MEETING`)
  * `attachment_id` (FK nullable), `privacy_consent` (bool, required `true`)
  * `status` (`NEW | UNDER_REVIEW | CONTACTED | DISCUSSION | PROPOSAL_SENT | NEGOTIATION | APPROVED | REJECTED | COMPLETED`)
  * `assigned_to_user_id` (FK nullable), `follow_up_at`, `ai_classification_json` (optional nullable), `ip_hash`, `created_at`, `updated_at`.
* **`enquiry_notes`**: `id`, `enquiry_id` (FK), `author_user_id` (FK), `note_text`, `created_at`.
* **`support_tickets`**:
  * `id`, `ticket_number` (unique, e.g., `KT-TKT-2026-0001`), `client_user_id` (FK nullable), `requester_name`, `requester_email`
  * `category` (`GENERAL | TECHNICAL | WEB_DEV | APP_DEV | CYBERSECURITY | API_SUPPORT | BILLING | MAINTENANCE | OTHER`)
  * `priority` (`LOW | MEDIUM | HIGH | URGENT`), `status` (`OPEN | IN_PROGRESS | WAITING_ON_CLIENT | RESOLVED | CLOSED`)
  * `subject`, `created_at`, `updated_at`.
* **`ticket_messages`**: `id`, `ticket_id` (FK), `sender_type` (`CLIENT | ADMIN`), `sender_user_id` (FK nullable), `message_text`, `attachment_id` (FK nullable), `created_at`.
* **`uploaded_files`**: `id`, `original_name`, `storage_key`, `mime_type`, `size_bytes`, `sha256`, `uploaded_by_ip_hash`, `created_at`.
* **`newsletter_subscribers`**: `id`, `email` (unique), `status` (`PENDING | CONFIRMED | UNSUBSCRIBED`), `confirm_token_hash`, `consented_at`, `unsubscribed_at`.
* **`email_templates`**: `id`, `template_key` (unique), `subject`, `html_body`, `text_body`, `variables_json`, `updated_by`, `updated_at`.
* **`email_logs`**: `id`, `template_key`, `recipient_email`, `status` (`QUEUED | SENT | FAILED`), `provider_message_id`, `error_message`, `created_at`.
* **`analytics_events`**: `id`, `event_type` (`PAGE_VIEW | SERVICE_VIEW | PRODUCT_VIEW | CTA_CLICK | ENQUIRY_SUBMIT`), `path`, `referrer_domain`, `country_code`, `device_category` (`DESKTOP | MOBILE | TABLET`), `created_at` (privacy-first aggregated telemetry without invasive fingerprinting).

### 2.4 Future Client Portal Tables (Schema-Ready, Disabled by Default)
* **`client_organizations`**: `id`, `name`, `primary_contact_user_id`, `created_at`.
* **`client_projects`**: `id`, `organization_id`, `title`, `status`, `progress_percent`, `start_date`, `target_date`.
* **`project_milestones`**: `id`, `client_project_id`, `title`, `due_date`, `status`.
* **`project_deliverables`**: `id`, `client_project_id`, `title`, `file_id`, `uploaded_at`.
* **`invoices`**: `id`, `organization_id`, `client_project_id`, `invoice_number`, `amount_minor`, `currency`, `status` (`DRAFT | ISSUED | PAID | OVERDUE`), `due_date`.

---

## 3. REST API Architecture

All endpoints return structured JSON (`{ ok: boolean, data?: ..., error?: { code, message, details? } }`).

### 3.1 Public Endpoints
* `GET /api/health` — DB + Redis connectivity check (returns minimal `{ status: "ok" }`, no internal version leaks).
* `GET /api/search?q=...` — Global search across published Services, Products, Projects, Blog Posts, KB, and FAQs.
* `POST /api/enquiries` — Validated enquiry/quote/consultation submission (rate-limited + CAPTCHA/honeypot + attachment validation + DB insert + Admin & Client emails).
* `POST /api/uploads` — Authenticated or token-scoped secure file upload (magic-byte verified, max 10 MB).
* `POST /api/tickets` & `GET /api/tickets/[ticketNumber]?email=...&token=...` — Support ticket creation and signed-token status/reply access.
* `POST /api/newsletter/subscribe` & `GET /api/newsletter/confirm?token=...` — Double opt-in newsletter subscription.
* `POST /api/analytics/event` — First-party privacy-conscious event beacon (respecting cookie/analytics consent).

### 3.2 Administrator Endpoints (`/api/admin/*`)
Protected by `requireAdminSession()` + `requireRole(...)` + CSRF token check:
* `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `POST /api/admin/auth/mfa-verify`
* `GET /api/admin/overview` — Aggregated counts (`enquiries`, `new`, `pending`, `activeProjects`, `completedProjects`, `articles`, `services`, `products`, `recentActivity`).
* `CRUD /api/admin/services` & `/api/admin/service-divisions`
* `CRUD /api/admin/projects`
* `CRUD /api/admin/products`
* `GET/PATCH/DELETE /api/admin/enquiries`, `POST /api/admin/enquiries/[id]/notes`, `GET /api/admin/enquiries/export.csv`
* `CRUD /api/admin/blog`
* `CRUD /api/admin/faqs`, `/api/admin/testimonials`, `/api/admin/kb`
* `GET/PATCH /api/admin/site-config`, `/api/admin/email-templates`
* `GET/PATCH /api/admin/tickets`, `POST /api/admin/tickets/[id]/reply`
* `GET /api/admin/analytics`, `GET /api/admin/audit-logs`, `CRUD /api/admin/users`

### 3.3 Future Client Portal Endpoints (`/api/portal/*`)
Gated behind feature flag `ENABLE_CLIENT_PORTAL=false` until auth & onboarding policies are enabled. Enforces tenant isolation (`organization_id === session.organizationId`) on every query.

---

## 4. Administrator Dashboard Modules (A–I)

Styled seamlessly in the same dark obsidian `.liquid-glass` UI with a responsive sidebar shell (`/admin`):
* **A. Overview:** Live KPI cards (no mocked numbers), recent enquiries, recent tickets, quick links.
* **B. Service Management:** Create/edit divisions & services, capabilities list, tech tags, SEO metadata, authorization-notice toggle, publish switch.
* **C. Project Management:** Create/edit projects, upload screenshots, write MDX case studies, set public demo/GitHub URLs, mark featured.
* **D. Product Management:** Create/edit products, set strict status (`In Development | Beta | Available | Coming Soon | Discontinued`), attach docs/screenshots.
* **E. Enquiry CRM:** Search, filter by status/service/date, change status across the 9 pipeline stages (`New` → `Completed`), add private internal notes, set follow-up reminders, export CSV, delete spam.
* **F. Blog & KB Management:** Rich MDX editor, category/tag picker, draft/schedule/publish workflow, author attribution, SEO preview.
* **G. Website Content Management:** Edit company intro/mission/vision, homepage copy, FAQs, verified testimonials, footer links, announcement banners, and global SEO defaults.
* **H. Business Configuration:** Company name, official email (`admin@karviontechnologies.in`), WhatsApp/social URLs, business hours, budget tier options, 12 email templates, maintenance mode toggle.
* **I. Security & Administration:** Admin user/role management, password policy enforcement, TOTP MFA setup, active session revocation, login history, immutable audit log viewer, backup trigger/status.

---

## 5. Business Email System (`admin@karviontechnologies.in`)

### 5.1 Transport & DNS Auth
* Send via transactional SMTP/API provider configured solely via `.env` (`EMAIL_PROVIDER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`).
* Configure **SPF**, **DKIM**, and **DMARC** (`p=quarantine` or `p=reject` after verification) on the active domain.

### 5.2 Required Email Templates (Editable in Admin Module H)
1. `enquiry_acknowledgement` — Sent to prospective client with unique `KT-ENQ-...` ID.
2. `enquiry_admin_alert` — Sent to `admin@karviontechnologies.in` with full summary & CRM deep link.
3. `consultation_acknowledgement` — Confirms consultation request & next steps.
4. `quote_acknowledgement` — Confirms quotation request & scope summary.
5. `ticket_confirmation` — Sent with `KT-TKT-...` reference and secure status link.
6. `ticket_update` — Sent when support/admin replies or status changes.
7. `newsletter_confirmation` — Double opt-in verification link.
8. `contact_acknowledgement` — General contact receipt.
9. `proposal_notification` — Notifies client when a proposal is issued.
10. `project_status_update` — Milestone/status notification.
11. `account_verification` — Client portal email verification (when enabled).
12. `password_reset` — Time-limited single-use reset link (when enabled).

---

## 6. Security, Privacy & Reliability Controls

* **Spam & Abuse Prevention:** Rate-limit public forms via Redis (e.g., 5 enquiries/hour/IP), honeypot field + privacy-preserving CAPTCHA (e.g., Cloudflare Turnstile) on public forms.
* **Cookies & Privacy:** Explicit cookie preference banner separating Strictly Necessary cookies (session/CSRF) from optional Analytics cookies.
* **Security Headers (Next.js `headers()` / Nginx):**
  * `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  * `Content-Security-Policy` (restrict `script-src`, `style-src`, `img-src`, `connect-src`, `frame-ancestors 'none'`)
  * `X-Content-Type-Options: nosniff`
  * `X-Frame-Options: DENY`
  * `Referrer-Policy: strict-origin-when-cross-origin`
  * `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 7. Production Deployment Architecture (Ubuntu VPS + Nginx + Docker + Cloudflare)

1. **Cloudflare Edge:** DNS A/AAAA proxied through Cloudflare, Full (Strict) SSL/TLS, HTTP→HTTPS redirect, WAF managed rules, canonical redirect (`arjunkaharofficial`/non-www → `www.karviontechnologies.in`).
2. **Nginx Reverse Proxy:** Terminates Cloudflare Origin CA cert, forwards to Dockerized Next.js app (`127.0.0.1:3000`), enforces `client_max_body_size 12m`, strips server tokens (`server_tokens off;`), applies gzip/brotli.
3. **Docker Compose Services:** `web` (Next.js app), `postgres` (bound to internal Docker network only, never exposed on `0.0.0.0:5432`), `redis` (internal network with password), `worker` (optional email/backup runner).
4. **Automated Backups & Monitoring:** Daily encrypted `pg_dump` uploaded to off-site object storage with 30-day retention + restore-test runbook; uptime & error monitoring (e.g., Sentry / Prometheus / Uptime Kuma) alerting `admin@karviontechnologies.in`.
