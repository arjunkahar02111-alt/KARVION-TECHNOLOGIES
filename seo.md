# Advanced SEO, Google Ranking & Organic Client Acquisition Specification (`seo.md`)

**Company:** Karvion Technologies  
**Official Domain:** `https://www.karviontechnologies.in/`  
**Business Email:** `admin@karviontechnologies.in`  
**Objective:** Grow qualified organic traffic, search impressions, commercial keyword rankings, and genuine client enquiries worldwide while preserving the dark obsidian & liquid-glass UI/UX design.

---

## 1. Crawlable SEO URL Architecture (Module 1)

Clean, trailing-slash-consistent, keyword-focused canonical URLs with zero thin/duplicate doorway pages:

* **Core & Company:** `/`, `/about/`, `/mission-vision/`, `/why-choose-us/`, `/how-we-work/`, `/technologies/`, `/solutions/`, `/industries/`, `/products/`, `/projects/`, `/case-studies/`, `/pricing/`, `/consultation/`, `/contact/`, `/support/`, `/careers/`, `/partnerships/`, `/faq/`
* **Service Hub & Distinct Intent Service Pages (`/services/...`):**
  - `/services/`
  - `/services/cybersecurity/`, `/services/ethical-hacking/`, `/services/penetration-testing/`, `/services/vulnerability-assessment/`, `/services/web-application-security/`, `/services/api-security/`
  - `/services/software-development/`, `/services/custom-software-development/`, `/services/saas-development/`, `/services/database-development/`
  - `/services/web-development/`, `/services/mobile-app-development/`, `/services/android-app-development/`, `/services/ios-app-development/`
  - `/services/ai-development/`, `/services/ai-chatbot-development/`, `/services/ai-agent-development/`, `/services/machine-learning/`
  - `/services/api-development/`, `/services/api-integration/`
  - `/services/game-development/`, `/services/game-backend-development/`
  - `/services/reverse-engineering/`
  - `/services/network-engineering/`, `/services/cloud-computing/`, `/services/devops/`, `/services/linux-server-administration/`
  - `/services/telegram-bot-development/`, `/services/discord-bot-development/`, `/services/business-automation/`
  - `/services/ui-ux-engineering/`, `/services/technology-consulting/`
* **Content & Authority Hubs:** `/blog/`, `/insights/`, `/guides/`, `/knowledge-base/`, `/docs/`
* **Legal:** `/privacy-policy/`, `/terms/`, `/cookie-policy/`, `/refund-policy/`, `/service-agreement/`
* **Non-Indexed Private Routes (`noindex, nofollow` + blocked in `robots.txt`):** `/admin/*`, `/portal/*`, `/api/*`, `/search?*`

---

## 2. Keyword Research, Mapping & Anti-Cannibalization Engine (Modules 2–3)

* **Editable Keyword Database (`seo_keywords` table):** Tracks `keyword`, `intent` (`Informational | Commercial | Transactional | Navigational | Local | Long-tail`), `serviceCategory`, `targetUrl`, `market`, `monthlyVolume` (nullable unless sourced), `difficulty` (nullable unless sourced), `competition`, `priority`, `currentRanking`, `impressions`, `clicks`, `conversionValue`, `lastReviewedAt`, `dataSource`.
* **Anti-Cannibalization Rules:**
  - Every primary keyword cluster maps 1-to-1 to a single primary canonical URL.
  - Admin SEO Audit flags overlapping target intents or duplicate primary keywords across URLs.
  - Homepage targets brand + multi-domain company authority, not every individual service keyword.
  - **Never fabricate** search volume, difficulty, or ranking figures.

---

## 3. On-Page, Technical SEO & Core Web Vitals (Modules 4–5)

* **Dynamic Metadata per Route:** Unique `<title>`, `<meta description>`, `<link rel="canonical">`, single `<h1>`, logical `<h2>`/`<h3>` hierarchy, Open Graph, Twitter/X cards, indexing directives, semantic breadcrumbs, and descriptive `alt` attributes.
* **SSR/SSG Crawlability:** All public pages render complete semantic HTML on the server (Next.js App Router). Zero content locked behind client-only splash screens blocking crawlers.
* **Core Web Vitals Targets:** `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`. Above-the-fold elements load with priority; heavy modals/charts are dynamically imported.

---

## 4. Structured Data & Search Engine Verification (Modules 6–9)

* **Valid JSON-LD Types:** `Organization`, `WebSite` (with `SearchAction`), `WebPage`, `BreadcrumbList`, `Service`, `Article` / `BlogPosting`, `Person` (verified authors), `SoftwareApplication`, `FAQPage`, `ContactPage`.
* **Strict Truthfulness:** Never emit fabricated `AggregateRating`, fake `Review`, or markup for invisible content.
* **Sitemaps & Robots:**
  - `/sitemap.xml` (or sitemap index + sub-sitemaps for pages, services, products, projects, blog) containing only canonical `200 OK` indexable URLs with accurate `lastmod`.
  - `/robots.txt` allowing public routes and disallowing `/admin/`, `/portal/`, `/api/`.
* **Search Console & Bing Readiness:** Configurable verification meta tags (`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`), IndexNow endpoint/ping support, and authorized Search Console analytics dashboard structure (clearly distinguishing live connected credentials vs. awaiting verification).

---

## 5. Internal Linking, E-E-A-T & Editorial Engine (Modules 10–15)

* **Contextual Internal Linking Graph:** Service pages link horizontally to sibling capabilities and vertically to related case studies and articles; blog articles link back to commercial service pages and enquiry CTAs.
* **Orphan Page Detection:** Automated audit verifies every published URL has at least one crawlable internal link.
* **18 Editorial Categories:** Cybersecurity, Ethical Hacking, Network Security, AI Engineering, Machine Learning, Software Development, Web Development, Mobile Development, API Development, SaaS Engineering, Game Development, Reverse Engineering, Cloud Computing, Linux Administration, DevOps, Automation, Developer Tutorials, Technology Research.
* **Editorial & White-Hat Policy:** Admin approval before publication; explicit content-type tags; zero scaled AI spam, zero doorway pages, zero link schemes, zero fake local office addresses.

---

## 6. CRO, SEO Admin Dashboard & Automated Audits (Modules 16–22)

* **Conversion Tracking:** Track real `POST /api/enquiries`, quote requests, consultation bookings, email clicks, WhatsApp/social clicks, and newsletter opt-ins attributed to landing path & source.
* **Admin SEO Module (`/admin/seo`):**
  - Title/description/canonical/robots/OG editor per route
  - Redirect manager (`301`/`308` rules stored & applied safely—never auto-mutating canonicals or `noindex` without admin confirmation)
  - Keyword map & cannibalization checker
  - Search Console / Bing configuration & metrics view
  - **Automated SEO Health Auditor:** Scans all public routes for missing/duplicate titles & descriptions, missing `<h1>`, invalid canonicals, `robots.txt` / `sitemap.xml` errors, missing image `alt`, broken internal links, orphan pages, and schema completeness, categorizing issues by `Critical | High | Medium | Low`.
