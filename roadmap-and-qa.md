# Implementation Roadmap, Advanced Features & QA Verification (`roadmap-and-qa.md`)

---

## 1. Phased Build Roadmap

### Phase 1 — Core Platform & Design System Foundation
- Initialize **Next.js (App Router) + TypeScript (Strict) + Tailwind CSS v4** with tokens, typography (`Instrument Serif`, `Inter`, `Barlow`), `.liquid-glass` / `.liquid-glass-strong` inside `@layer components`, pointer spotlight hook, and `AmbientBackdrop`.
- Apply all UI/UX defect fixes from [design.md](./design.md): modal `position` fix, marquee `flex` spacing fix, mobile atmosphere switcher wrapping, contrast scrims, accessible `role="dialog"` + `Escape` + `:focus-visible`, and `prefers-reduced-motion`.
- Provision **PostgreSQL + Redis** via Docker Compose and run initial schema migrations.
- Configure global SEO foundation (`robots.txt`, dynamic `sitemap.xml`, `Organization` JSON-LD, custom `404` & `500` pages, single canonical `www.karviontechnologies.in`).

### Phase 2 — Public Corporate Website & Catalog
- Build Homepage, About Us, Mission & Vision, How We Work (7 steps), Why Choose Us, Technologies, Industries (18 sectors), Solutions for Every Need (14 pathways), and Pricing / Engagement Models.
- Build the **14-Division Services Directory** (`/services`) and dynamic **Individual Service Pages** (`/services/[division]/[slug]`) using the 10-section template + mandatory Authorization Notices on Cybersecurity & Reverse Engineering pages.
- Build **Products** (`/products`, `/products/[slug]`) with strict status badges, and **Projects & Case Studies** (`/projects`, `/projects/[slug]`).
- Build the 5-column Enterprise Footer, Global Search (`Ctrl+K`), `KARVION_OS` capability explorer terminal, and all 5 Legal/Governance pages.

### Phase 3 — Client Acquisition, Email & Administrator Dashboard
- Implement `POST /api/enquiries` + `POST /api/uploads` (magic-byte validation, size limits, virus/MIME checks, rate limiting, Turnstile/honeypot).
- Wire transactional email provider (`admin@karviontechnologies.in`) with SPF/DKIM/DMARC verification and all 12 editable email templates.
- Build the authenticated **Administrator Dashboard (`/admin`)** with TOTP MFA, RBAC, audit logging, and Modules **A–I** (Overview, Services, Projects, Products, Enquiry CRM, Blog/KB, Site Content/FAQs/Testimonials, Business Config, Security & Users).

### Phase 4 — Content Hub, Support Ticketing & Analytics
- Launch **Blog / Insights** (19 categories, search, tags, TOC, RSS/Article schema, scheduled publishing), **Knowledge Base**, **Documentation**, **Searchable FAQ**, and **Double Opt-In Newsletter**.
- Launch **Client Support Center (`/support`)** with unique `KT-TKT-...` tickets, attachments, and admin replies.
- Enable **Privacy-Conscious Analytics** & Cookie Consent preferences.

### Phase 5 — Advanced Readiness & Production Hardening
- Add service comparison view, downloadable company profile / service brochure PDFs, website announcement banner, maintenance mode switch, multi-language (`next-intl`) routing structure, optional AI enquiry auto-classification & AI FAQ assistant (with human escalation to `admin@karviontechnologies.in`), and `ENABLE_CLIENT_PORTAL` gated schema/routes + payment readiness hooks.
- Configure Ubuntu VPS + Nginx + Cloudflare WAF + off-site PostgreSQL backups + GitHub Actions CI/CD + uptime monitoring.

---

## 2. Section-24 Advanced Features Tracking Matrix

| Feature | Target Phase | Notes |
| :--- | :--- | :--- |
| Global website search (`Ctrl+K` + `/search`) | Phase 2 | Searches Services, Products, Projects, Blog, KB, FAQs |
| Service comparison | Phase 5 | Side-by-side capability/deliverable matrix |
| Project quotation & consultation request | Phase 3 | Unified CRM pipeline in `/contact` & `/consultation` |
| Newsletter subscription (double opt-in) | Phase 4 | Token-verified DB storage + unsubscribe link |
| Client onboarding workflow & CRM readiness | Phase 3 / 5 | 9-stage CRM + webhook export ready |
| Referral & partnership enquiries | Phase 2 / 3 | `/partnerships` routed into Enquiry CRM |
| Downloadable company profile & brochures | Phase 5 | Verified PDFs managed via Admin |
| Product & developer documentation portals | Phase 2 / 4 | `/docs` MDX portal |
| Public service status & maintenance announcements | Phase 4 / 5 | Driven by real uptime checks & Admin banner/maintenance flag |
| Blog recommendations, related services & projects | Phase 4 | Tag/category relational joins |
| Multi-language (`i18n`) architecture | Phase 5 | Locale prefix routing foundation (`en` default) |
| Accessibility & cookie preferences | Phase 1 / 4 | WCAG 2.1 AA + consent banner |
| Custom error pages (`404` / `500`) | Phase 1 | Branded dark liquid-glass templates |
| Project attachment uploads | Phase 3 | Magic-byte & size-checked private storage |
| Optional AI enquiry classification & AI FAQ assistant | Phase 5 | Server-side only; mandatory human contact fallback |
| Payment & Client Portal integration readiness | Phase 5 | Feature-flagged behind `ENABLE_CLIENT_PORTAL` |

---

## 3. Section-28 Final QA Verification Checklist

Do not declare the website production-ready until **every** box passes in staging/production:

### Content & Truthfulness
- [ ] All 30 routes render complete, professionally written business copy (zero `Lorem ipsum` or `TBD`).
- [ ] All 14 service divisions and services have accurate descriptions, deliverables, and CTAs.
- [ ] Penetration testing & reverse engineering pages display clear written-authorization & lawful-scope notices.
- [ ] Zero fabricated client names, fake testimonials, fake certifications, invented metrics, or fake live statuses.
- [ ] Every product displays an accurate status (`In Development`, `Beta`, `Available`, `Coming Soon`, or `Discontinued`).

### Functionality
- [ ] Enquiry, Quote, Consultation, and Partnership forms validate inputs, persist to PostgreSQL with `KT-ENQ-...` IDs, and trigger both client acknowledgement and admin notification emails.
- [ ] Support Ticket creation, replies, and status notifications work end-to-end.
- [ ] Admin Dashboard login, MFA, RBAC, CMS CRUD (Services, Projects, Products, Blog, FAQs, Config), and CSV export work without editing source code.
- [ ] Global search (`Ctrl+K` & `/search`) returns accurate results across published content only.
- [ ] File uploads reject executable/spoofed MIME types and files exceeding size limits.

### Security
- [ ] Zero API keys, SMTP passwords, DB URLs, or internal vendor hints exposed in client JS bundles.
- [ ] Unauthenticated requests to `/api/admin/*` and `/api/portal/*` return `401`; unauthorized roles return `403`.
- [ ] CSRF, XSS sanitization, parameterized SQL/ORM queries, rate limiting, and brute-force lockouts verified.
- [ ] Security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) verified on live responses.

### SEO & Deployment
- [ ] Unique `<title>`, `<meta description>`, canonical URL (`https://www.karviontechnologies.in/...`), Open Graph, and JSON-LD validated on all public pages.
- [ ] Dynamic `sitemap.xml` and `robots.txt` return HTTP `200` and match canonical domain.
- [ ] Production build succeeds with zero TypeScript errors, zero critical console errors (`403`/`404`/`500`), verified HTTPS, verified mobile (`390×844`) responsiveness, tested DB backup & restore, and active error/uptime monitoring.
