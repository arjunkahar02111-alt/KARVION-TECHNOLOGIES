# Engineering Skills, Guardrails & Agent Playbook (`skills.md`)

This document defines the technical capabilities, architectural discipline, content ethics, security standards, and verification rules required when building or modifying the **Karvion Technologies** web platform (`https://www.karviontechnologies.in/`).

---

## 1. Core Engineering Competencies Required

Any developer or AI agent working on this repository must operate across five disciplines simultaneously:

### 1.1 Frontend & Design-System Engineering
* **Next.js (App Router) + React 19 + TypeScript (Strict Mode):** Use Server Components for SEO-critical corporate, service, product, project, and blog pages; isolate interactive Client Components (`'use client'`) for modals, search, command palette, terminal, and admin editors.
* **Tailwind CSS v4 + Custom Design Tokens:** Preserve the `#0a0a0a` / `#141414` / `#89AACC`–`#4E85BF` liquid-glass aesthetic defined in [design.md](./design.md). Keep custom surface utilities inside `@layer components` so Tailwind `@layer utilities` (`absolute`, `fixed`, `flex`, `hidden`) are never overridden.
* **Motion & Media Discipline:** Use Framer Motion / GSAP responsibly with `@media (prefers-reduced-motion: reduce)` fallbacks, dark contrast scrims over background media, and zero dead vendor bundles (do not bundle `hls.js` for unused streams).
* **WCAG 2.1 AA Accessibility:** Proper semantic landmarks (`header`, `nav`, `main`, `footer`), `role="dialog"` + `aria-modal="true"` + focus traps + `Escape` handling on every modal, and visible `:focus-visible` rings.

### 1.2 Backend, Database & API Engineering
* **RESTful / Route Handler APIs (Node.js / Next.js Route Handlers or FastAPI):** Strict schema validation (Zod / Pydantic) on all inputs, unified JSON error envelope, structured logging, and pagination on all list endpoints.
* **Relational Data Modeling (PostgreSQL):** Normalized tables with foreign keys, indexed slugs/statuses, soft-delete or audit trails, and parameterized queries via ORM (e.g., Prisma / Drizzle / SQLAlchemy). Never concatenate user input into SQL.
* **Caching & Rate Limiting (Redis):** Sliding-window rate limiting on login, enquiry, support ticket, newsletter, and file upload endpoints; cache invalidation hooks on CMS updates.

### 1.3 Cybersecurity-First Engineering
* **Authentication & RBAC:** Argon2id or bcrypt (`cost >= 12`) password hashing, `HttpOnly; Secure; SameSite=Lax` session cookies (or short-lived JWT + rotating refresh tokens), optional TOTP MFA for admins, account lockout / exponential backoff on failed logins, and server-side RBAC checks on every `/api/admin/*` and `/api/portal/*` route.
* **File Upload Hardening:** Never trust `Content-Type` or filename alone. Validate magic bytes (PDF, PNG, JPG, WebP, DOCX, ZIP), enforce strict size limits (e.g., `<= 10 MB`), randomize stored filenames with UUIDs, store outside webroot or in private object storage (S3/R2) with `Content-Disposition: attachment`, and serve via signed URLs.
* **Security Headers & Input Hygiene:** Enforce `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or `frame-ancestors 'none'`), `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`. Sanitize all rich-text / Markdown output (e.g., DOMPurify / strict rehype whitelist) to eliminate stored XSS.

### 1.4 Technical SEO & Core Web Vitals
* **SSR / ISR Metadata:** Unique `<title>`, `<meta name="description">`, canonical URL (`https://www.karviontechnologies.in/...`), Open Graph, Twitter cards, and JSON-LD (`Organization`, `Service`, `Article`, `BreadcrumbList`, `FAQPage`) per route.
* **Crawlability:** Dynamic `sitemap.xml` reflecting published services, products, projects, and blog articles; valid `robots.txt` blocking `/admin/*`, `/portal/*`, and `/api/*`; custom `404` and `500` error pages.
* **Cache Hygiene:** Serve static hashed `/_next/static/*` or `/assets/*` with `Cache-Control: public, max-age=31536000, immutable`, and dynamic/admin APIs with `no-store`.

### 1.5 DevOps & Transactional Email
* **Production Deployment:** Ubuntu VPS / Docker Compose or managed container + Nginx reverse proxy + Cloudflare SSL/WAF + automated daily PostgreSQL backups + GitHub Actions CI (`typecheck`, `lint`, `test`, `build`).
* **Email Deliverability:** Transactional provider configured via environment variables (`SMTP_*` or API key) with verified **SPF, DKIM, and DMARC** for the official domain (`admin@karviontechnologies.in`).

---

## 2. Non-Negotiable Content & Truthfulness Guardrails

Every agent and developer MUST follow these rules without exception:

1. **This Is a Company Platform — Not a Personal Portfolio:**
   * Remove personal freelancer copy, personal social handles, and personal vanity metrics unless explicitly approved as team/leadership bios.
   * All brand messaging must represent **Karvion Technologies** as an international technology solutions provider.
2. **Zero Fabrication Policy:**
   * **NEVER** invent client names, company logos, case study revenue/traffic results, user counts, customer counts (`"500+ clients"`), awards, ISO/SOC2/HIPAA/PCI certifications, or testimonials.
   * **NEVER** add fake live-status indicators (`"12 engineers online"`), fake countdown timers, fake recent-enquiry toast popups, or simulated metrics.
   * Only publish testimonials that have explicit database flags `is_verified = true` and `has_permission = true`.
3. **Honest Product Statuses:**
   * Every proprietary product must explicitly display one of: `In Development`, `Beta`, `Available`, `Coming Soon`, or `Discontinued`.
   * **NEVER** present a conceptual or in-development product as launched or generally available.
4. **Lawful & Authorized Security / Reverse Engineering Scope:**
   * Penetration testing, vulnerability assessments, and malware/firmware/reverse-engineering pages MUST include explicit **Written Authorization & Scope Requirements**.
   * **NEVER** advertise or offer unauthorized account access, credential theft, license/DRM bypassing, DDoS, malware deployment, or unlawful exploitation.
5. **No Placeholder Content:**
   * Zero `Lorem ipsum`, zero `"TBD"`, zero `"Coming soon"` dead links on core pages, and zero fabricated phone numbers or fake physical office addresses.
6. **Zero Secret or Internal Vendor Leakage:**
   * Never expose API keys, SMTP credentials, DB connection strings, internal admin routes, or backend email vendor names in client-side JS or UI hints.

---

## 3. Coding Standards & UI Preservation Rules

1. **Preserve Design, Upgrade Capability:** Keep the dark obsidian `#0a0a0a` canvas, `Instrument Serif` + `Inter` pairing, `.liquid-glass` borders, ambient blue radial lighting, floating pill navigation, and bento layouts. Do not introduce generic white SaaS templates or jarring neon colors.
2. **No Duplicated Logic:** Centralize API error handling, auth guards, Zod validation schemas, email dispatchers, and SEO metadata builders into shared server modules.
3. **Database-First Dynamic Content:** Services, Products, Projects, Case Studies, Blog Posts, FAQs, Testimonials, Budget Tiers, and Site Settings must live in PostgreSQL and be editable via the Admin Dashboard—not hardcoded in static arrays once the backend is wired.
4. **Progressive Enhancement & Honest States:** Every form (`Contact`, `Quote`, `Consultation`, `Support Ticket`, `Newsletter`) must show real loading, validation, error, and confirmation states backed by actual database persistence and email delivery.

---

## 4. Mandatory Verification Before Marking Work Complete

Never claim a feature is "done" just because UI JSX exists. Before sign-off:
1. Run `typecheck`, `lint`, and `production build` with zero errors.
2. Test end-to-end submission of Enquiry / Quote / Support Ticket / Newsletter forms → confirm DB row creation, unique ID generation (`KT-ENQ-...`, `KT-TKT-...`), and email dispatch log.
3. Test Admin login, RBAC enforcement (unauthenticated `401`, non-admin `403`), CRUD for Services/Projects/Products/Blog/FAQs, and Enquiry status transitions.
4. Test file upload rejection on invalid MIME/magic bytes and oversized files.
5. Inspect rendered desktop (`1440×900`) and mobile (`390×844`) views for zero horizontal overflow, zero clipped pills/marquees, proper modal close-button positioning, readable text contrast over media, and zero console `403`/`404`/`500` errors.
