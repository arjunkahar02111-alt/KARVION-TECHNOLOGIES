# Products, Projects, Sitemap, Knowledge Hub, FAQs & Legal Spec (`products-projects-content.md`)

---

## 1. Proprietary Products (`/products` & `/products/[slug]`)

### 1.1 Allowed Product Status Taxonomy (Strict)
Every product card and detail page **must** display one verified status badge:
- `In Development`
- `Beta`
- `Available`
- `Coming Soon`
- `Discontinued`

> **Rule:** Never label an `In Development` or `Coming Soon` product as live, launched, or production-ready.

### 1.2 Initial Product Catalog
1. **Karvion API Manager** — API gateway, access control, API keys, rate/quota management, usage analytics, and developer management. *(Recommended initial status: `In Development` or `Beta` per actual state)*
2. **Karvion Security Intelligence** — Security monitoring and vulnerability management concept/platform.
3. **Karvion AI Studio** — Intelligent business automation and multi-model AI integration platform.
4. **Karvion Network Intelligence** — Network monitoring, traffic visibility, and diagnostics platform.
5. **Karvion Developer Tools** — Suite of developer & engineering utilities.

### 1.3 Required Product Page Sections
- Product Overview
- Problem It Solves
- Main Capabilities & Key Features
- Intended Users
- Technology Stack
- Documentation Link (where available)
- Screenshots / Demonstrations (where available)
- Explicit Status Pill (`In Development` / `Beta` / `Available` / `Coming Soon` / `Discontinued`)
- Request Access / Contact CTA (routes to `/contact?type=product-access&product=[slug]`)

---

## 2. Portfolio & Project Showcase (`/projects` & `/projects/[slug]`)

### 2.1 Categories
`Cybersecurity` · `Software Engineering` · `Web Development` · `Mobile Applications` · `AI Engineering` · `API Development` · `Game Development` · `Automation` · `Reverse Engineering Research` · `Cloud & Infrastructure`

### 2.2 Verification-Gated Initial Showcase Examples
Add only verified projects with accurate descriptions and real screenshots/links (never fabricate client metrics or reviews):
- API Management Platform
- Vehicle Information API & Telegram Bot
- Discord OSINT Board
- Telegram Automation Systems
- Free Fire UID API
- Custom Business Websites
- VPS Infrastructure & Deployment
- AI API Integration Projects

### 2.3 Case Study Data Model
Every project entry supports: `title`, `slug`, `description`, `category`, `designation` (`Client` or `Internal`), `status`, `technologies[]`, `problemStatement`, `solutionProvided`, `features[]`, `images[]`, `liveDemoUrl`, `githubUrl` (if public), `completionDate` (if verified), and `caseStudyMdx`.

---

## 3. Complete 30-Page Sitemap & Footer Architecture

### 3.1 All 30 Website Pages
1. `/` — Home
2. `/about` — About Us
3. `/mission-vision` — Our Mission and Vision
4. `/services` — Services Directory
5. `/services/[division]` & `/services/[division]/[slug]` — Individual Service Pages
6. `/solutions` — Solutions ("Solutions for Every Need")
7. `/industries` — Industries We Serve
8. `/products` — Products Directory
9. `/products/[slug]` — Individual Product Pages
10. `/projects` — Projects Showcase
11. `/projects/[slug]` — Project Case Studies
12. `/technologies` — Technologies Matrix
13. `/how-we-work` — How We Work (7-Step Process)
14. `/why-choose-us` — Why Choose Us
15. `/pricing` — Pricing & Engagement Models
16. `/consultation` — Book a Technical Consultation
17. `/blog` — Blog / Insights Hub
18. `/blog/[slug]` — Individual Blog Articles
19. `/knowledge-base` — Knowledge Base
20. `/docs` — Documentation Portal
21. `/faq` — Searchable FAQ System
22. `/contact` — Contact Us & Enquiry / Quote System
23. `/careers` — Careers
24. `/partnerships` — Partnerships
25. `/support` — Client Support & Ticketing Center
26. `/privacy-policy` — Privacy Policy
27. `/terms` — Terms and Conditions
28. `/cookie-policy` — Cookie Policy
29. `/refund-policy` — Refund and Cancellation Policy
30. `/service-agreement` — Service Agreement & Testing Authorization Information

*(Plus protected routes `/admin/*`, future `/portal/*`, `/status`, and custom `404` / `500`.)*

### 3.2 Enterprise Footer Columns
* **Brand Block:** **KARVION TECHNOLOGIES** — *"Engineering secure, intelligent, and scalable digital solutions for individuals, startups, businesses, and enterprises."*
* **Company:** About Us (`/about`), Our Mission (`/mission-vision`), Our Projects (`/projects`), Careers (`/careers`), Contact Us (`/contact`)
* **Services:** Cybersecurity, Software Development, Web Development, Mobile App Development, AI Engineering, API Development, Game Development, Reverse Engineering, Cloud & DevOps, Automation
* **Resources:** Blog (`/blog`), Insights (`/blog?type=insights`), Knowledge Base (`/knowledge-base`), Documentation (`/docs`), FAQs (`/faq`), Support (`/support`)
* **Legal:** Privacy Policy (`/privacy-policy`), Terms and Conditions (`/terms`), Cookie Policy (`/cookie-policy`), Refund Policy (`/refund-policy`)
* **Contact:** `admin@karviontechnologies.in` + configured social profiles (LinkedIn, GitHub, Instagram, X, WhatsApp once configured — never invent unconfigured links) + copyright notice.

---

## 4. Blog, Insights & Knowledge Hub (`/blog`, `/knowledge-base`, `/docs`)

### 4.1 19 Supported Categories
`Cybersecurity` · `Ethical Hacking` · `Network Security` · `Artificial Intelligence` · `Machine Learning` · `Software Development` · `Web Development` · `Mobile Development` · `API Engineering` · `Game Development` · `Reverse Engineering Research` · `Linux and Server Administration` · `Cloud Computing` · `DevOps` · `Automation` · `Technology News` · `Tutorials` · `Technical Guides` · `Industry Insights`

### 4.2 Publishing & Reader Features
- Full-text article search, category & tag filters
- Content-type labeling (`Company Research`, `Tutorial`, `Technical Guide`, `Opinion`, `News Commentary`)
- Author profile card, calculated reading time, publication date
- Auto-generated Table of Contents (heading anchor links)
- Related articles + related services cross-links
- Draft & scheduled publishing in Admin
- Social sharing links + Newsletter subscription form (double opt-in)
- Full `Article` JSON-LD & Open Graph metadata

---

## 5. Searchable FAQ System (`/faq`)

Administrator-managed CRUD with category filter + instant keyword search. Core seeded questions:
1. What services does Karvion Technologies provide?
2. Do you work with individual clients?
3. Do you work with international customers?
4. Can I request a completely custom project?
5. Do you develop Android applications?
6. Do you develop iOS applications?
7. Can you develop an AI-powered application?
8. Do you offer cybersecurity services?
9. Do you perform authorized penetration testing?
10. Can you develop REST APIs?
11. Can you build a complete SaaS platform?
12. Do you develop games?
13. Do you offer reverse engineering services?
14. Can you manage Linux VPS infrastructure?
15. How can I request a quotation?
16. How does the development process work?
17. Do you offer maintenance?
18. Do you provide technical consultation?
19. How can I contact the company?
20. How can I collaborate with Karvion Technologies?

---

## 6. Legal & Governance Pages Outline

All legal pages must contain complete, plain-English corporate policies (zero `Lorem ipsum`):
* **Privacy Policy (`/privacy-policy`):** Data collected via enquiry/support/newsletter forms, retention period, third-party processors, analytics consent, user data deletion/export requests via `admin@karviontechnologies.in`.
* **Terms & Conditions (`/terms`):** Acceptable site use, intellectual property ownership, quote validity, no implied warranties on free informational content.
* **Cookie Policy (`/cookie-policy`):** Distinction between Strictly Necessary cookies (auth/CSRF/consent state) and optional Analytics cookies + interactive preference toggle.
* **Refund & Cancellation Policy (`/refund-policy`):** Milestone-based software/retainer cancellation and refund terms per project agreement.
* **Service Agreement Info (`/service-agreement`):** Statement of Work (SoW), NDA availability, and mandatory **Written Authorization & Scope Rules** for all cybersecurity testing and reverse engineering work.
