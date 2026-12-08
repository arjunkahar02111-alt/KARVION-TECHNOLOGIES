# Cost, License & Zero-Cost Dependency Report (`cost-and-resource-report.md`)

**Default Operating Cost:** **$0 / month additional SaaS/API expenditure** (runs entirely on open-source software + existing hosting/VPS).

---

## 1. Installed Open-Source Dependencies

| Name | Purpose | License | Pricing | Account / Key / Billing | Data Handling |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Next.js (`15.5.29`)** | Full-stack SSR/SSG framework & Route Handlers | MIT | Free / Open Source | None | Runs locally on your VPS/Docker |
| **React & React DOM (`19.3.1`)** | UI rendering runtime | MIT | Free / Open Source | None | Client + Server rendering |
| **TypeScript (`5.9.x`)** | Static type safety | Apache-2.0 | Free / Open Source | None | Build-time only |
| **Tailwind CSS (`4.3.5`)** | Utility & liquid-glass styling | MIT | Free / Open Source | None | Build-time CSS generation |
| **Framer Motion (`12.x`)** | UI animations & transitions | MIT | Free / Open Source | None | Client-side only |
| **GSAP (`3.15.1`)** | Scroll/timeline animation support | Standard License (Free for non-resold site usage) | Free | None | Client-side only |
| **Lucide React (`0.511.0`)** | SVG icon system | ISC | Free / Open Source | None | Bundled SVGs |
| **Zod (`3.25.x`)** | Strict server/client schema validation | MIT | Free / Open Source | None | In-process validation |
| **bcryptjs (`3.0.x`)** | Pure-JS password hashing | MIT | Free / Open Source | None | In-process hashing |
| **Nodemailer (`6.10.x`)** | SMTP email dispatch | MIT-0 | Free / Open Source | Requires SMTP credentials when live email is enabled | Dispatches only to configured SMTP relay |
| **Node.js `node:sqlite` & `node:dns/promises`** | Local relational persistence & public DNS lookup | Node.js MIT | Built into Node 24 | None | Local disk (`data/karvion.db`) / public DNS |
| **PostgreSQL + Redis + Nginx + Docker** *(VPS stack)* | Production database, cache, reverse proxy, containers | PostgreSQL / BSD-3 / Nginx / Apache-2.0 | Free / Open Source | None | Self-hosted on your VPS |

---

## 2. Zero-Cost Browser Tools vs. Optional External Integrations

| Feature / Integration | Default Zero-Cost Solution | Paid Service Avoided | Registration / Key / Billing for Optional Upgrade | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Password Strength, JWT, JSON, Base64, Hash, Subnet, Regex, Minifier, Cron, CSV** | 100% local browser JS & Web Crypto API | Paid SaaS dev tools | None | **Active ($0)** |
| **SEO Meta, Robots, Sitemap Validator, Schema Gen, Heading/Alt Checker** | 100% local browser parsing | Paid SEO crawlers ($99+/mo) | None | **Active ($0)** |
| **DNS Lookup Tool** | Node `node:dns/promises` rate-limited endpoint | Paid DNS APIs | None | **Active ($0)** |
| **Company Assistant (`/assistant/`)** | Local searchable FAQ + rule-based routing with human escalation | OpenAI / Claude / Gemini API billing | API key + billing required **only** if you later enable paid LLM mode | **Zero-cost mode active; paid AI disabled** |
| **Website Analytics** | First-party SQLite/Postgres event logging with cookie consent | Paid analytics SaaS | Optional free GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) | **First-party active ($0)** |
| **Transactional Email (`admin@karviontechnologies.in`)** | Logs every outbound email to DB (`email_logs`) safely until SMTP is configured | Paid email suites | Existing domain SMTP or free-tier SMTP relay (`SMTP_HOST/USER/PASS`) | **Ready for SMTP env vars** |
| **Google Search Console & Bing Webmaster** | Verification meta tags + dynamic `sitemap.xml` + `robots.txt` | Paid rank trackers | Free Search Console / Bing account verification token | **Ready for verification tokens** |
| **Cloudflare WAF & SSL** | Free tier DNS + Strict TLS + Nginx hardening | Paid enterprise WAF | Free Cloudflare account (no billing required for Free plan; limits apply per Cloudflare terms) | **Ready in `nginx.conf`** |
