# Karvion Technologies — Master Session Checkpoint

**Saved At:** 2026-12-09 17:00 IST  
**Git Branch / HEAD:** `main` (`a8dcf1d` + checkpoint commit)  
**GitHub Repository:** `https://github.com/arjunkahar02111-alt/KARVION-TECHNOLOGIES`  
**Live Production URL (Vercel):** `https://www.karviontechnologies.in/`  
**Official Business Email:** `admin@karviontechnologies.in`  
**Founder / Lead Architect:** Arjun Kahar (`https://www.arjunkaharofficial.in/`)  
**Stack:** Next.js `15.5.29` · React `19` · TypeScript `5` · Tailwind CSS `4` · `three` `0.187.0` · `ogl` `1.0.11` · `gsap` `3.13.0` · `framer-motion` `12.12.0` · `nodemailer` `6.10.1` · Node SQLite (`node:sqlite`)

---

## 1. Completed Features & Architecture State

### A. Visual Enhancements, Dark-Area Polish & Brand Preservation
- **Preserved Core Dark-Obsidian + Liquid Glass UI/UX:** Existing sections, copy, layout, routing, and typography (`Instrument Serif` + `Inter` + `JetBrains Mono`) intact.
- **Circular Karvion Emblem Logo:** Integrated across Header, Footer, Favicon/Apple icon, and Company Profile (`public/images/karvion-logo.png`, `public/images/karvion-emblem.png`, `public/apple-touch-icon.png`).
- **All 5 Requested Interactive Visual Effects Integrated:**
  1. **3D Neon Tubes (`TubesBackground.tsx`):** Interactive Three.js neon tubes with cursor following, click-to-randomize palette, WebGL cleanup, and `prefers-reduced-motion` support.
  2. **50ms Typing Headline (`TypingHeadline`):** Character-by-character sequential reveal at `50ms` per char on main headline with blinking caret and zero layout shift.
  3. **Floating Aurora Character (`FloatingAuroraCharacter`):** Minimalist abstract spherical diffused aurora head with geometric SVG facial geometry (curved eyebrows, dot eyes, L-nose) and smooth float/breath animations.
  4. **LightBeam CTA Buttons (`LightBeamButton` + `globals.css`):** Continuously rotating `@property` conic-gradient purple (`#8b5cf6`) to cyan (`#06b6d4`) border, internal glow, hover shine, and reduced-motion/fallback handling.
  5. **Cinematic WebGL Light Rays (`LightRays`):** OGL GLSL shader rays with mouse tracking, `IntersectionObserver` pause when offscreen, and full GPU disposal.
- **Empty Black Space Backdrop Polish (`AmbientBackdrop.tsx`, `SiteShell.tsx`, `globals.css`):** Subtle animated cyber-grid, dual aurora glows, floating motes, minimal rotating geometric orbital SVG rings (`animate-orbit-slow`, `animate-orbit-reverse`), horizontal light streaks (`backdrop-streak`), softer dark fades, and Footer `<AmbientBackdrop variant="subtle" />`.

### B. Client Email, GoDaddy SMTP & CRM Portal (`admin@karviontechnologies.in`)
- **Mail Provider Root Cause Fixed:** Domain MX (`smtp.secureserver.net`) and SPF (`include:secureserver.net`) run on **GoDaddy Workspace**, NOT `smtp.titan.email`. Configured for `SMTP_HOST=smtpout.secureserver.net`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=admin@karviontechnologies.in`.
- **Enriched Admin Enquiry Alerts (`src/app/api/enquiries/route.ts`, `src/lib/email.ts`, `src/data/company.ts`):**
  - Strictly delivers admin alerts (`enquiry_admin_alert`, `ticket_admin_alert`) to `ADMIN_NOTIFICATION_EMAIL` / `admin@karviontechnologies.in` (never personal email; personal email removed from `FOUNDER_PROFILE` too).
  - Includes client name, organization, `clientType`, email, formatted phone number, service, budget, `expectedTimeline`, `preferredChannel`, full `projectDescription`, and `replyTo: clientEmail`.
  - Validates input (`400`), traps honeypot spam, prevents 2-minute duplicate submissions (`409 DUPLICATE_ENQUIRY`), and rate-limits (`429`).
- **Real-Time IMAP Inbox Sync + Inline CRM Replies (`src/lib/imap.ts`, `src/app/api/admin/crm-mail/route.ts`, `src/app/api/admin/enquiries/reply/route.ts`, `AdminDashboardClient.tsx`):**
  - Zero-dependency TLS IMAP4rev1 client (`imap.secureserver.net:993`) syncing real messages from `admin@karviontechnologies.in` directly inside **Enquiry CRM** (`Sync Client Inbox`), solving Vercel ephemeral `/tmp` cold-start resets.
  - Supports **+ Import Lead** from inbox emails (with duplicate check) and **Email Client / Reply** sending formatted HTML email directly via SMTP, auto-promoting `"New"` -> `"Contacted"`, and appending CRM notes + audit logs.

### C. Security Architecture & Hardening
- **4-Attempt Lockout & Signed Serverless Sessions (`src/lib/auth.ts`):**
  - `MAX_FAILED_ATTEMPTS = 4` -> `15`-minute account lock (`HTTP 423`, `locked: true`).
  - HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax`, `Secure` (under HTTPS) session cookies with `45`-minute idle timeout (`IDLE_TIMEOUT_MS`), `12`-hour absolute expiration (`ABSOLUTE_SESSION_MS`), server-side session revocation on logout & password change, and TOTP MFA support.
- **Admin Password Change & Session Rotation (`src/app/api/admin/auth/password/route.ts` + Admin Dashboard):** Requires current password + strong 10+ char mixed replacement, revokes all old user sessions, rotates into a fresh session cookie, and writes `ADMIN_PASSWORD_CHANGED` audit log.
- **CSRF Same-Origin Verification (`verifySameOrigin`):** Enforced across admin login, CMS, users, MFA, email test, CRM mail import, enquiry status/reply, tickets, and portal login (`403` on cross-origin).
- **HTTP Headers (`next.config.ts`):** `Cache-Control: no-store, no-cache, must-revalidate` and `X-Robots-Tag: noindex, nofollow, noarchive` on `/admin/*`, `/portal/*`, and `/api/admin/*`, plus HSTS, CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

### D. Global SEO & AI Discoverability
- **Clean Canonical & Technical SEO (`src/lib/seo.ts`, `/robots.txt`, `/sitemap.xml`, `/rss.xml`):** Unique titles/descriptions, OG/Twitter metadata, `Organization` + `founder` (`Arjun Kahar`) + `WebSite` + `Service` + `ContactPage` + `FAQPage` + `BreadcrumbList` JSON-LD, synthetic `hreflang` removed until genuine translations exist, `/admin/` & `/portal/` kept `noindex`.
- **AI Discovery Guide (`public/llms.txt`):** Public machine-readable summary mapping verified routes (`/`, `/services/`, `/solutions/`, `/projects/`, `/free-tools/`, `/blog/`, `/about/`, `/company-profile/`, `/faq/`, `/contact/`).

---

## 2. Verified Checks Completed (`a8dcf1d`)
- `pnpm run typecheck` & `pnpm run build`: Exit `0` (`57/57` routes generated cleanly).
- Live Email & Security & SEO test suite (`20/20` passed on temporary SQLite DB) + Playwright Desktop (`1440×900`), Mobile (`390×844`), and `ReducedMotion` (`0` JS/app console errors, `0` horizontal overflow, `missingAlt: 0`).
- Live SMTP (`smtpout.secureserver.net:465`) & Live IMAP (`imap.secureserver.net:993`) + CRM Reply E2E & Playwright `/admin/` CRM UI passed (`ALL_CRM_MAIL_TESTS_PASSED`, `PLAYWRIGHT_CRM_UI_PASSED`).
- Client bundle `.next/static/*.js` check: `0` passwords or personal emails present.

---

## 3. Environment & Deployment Checklist (User Action / Next Session Rules)
- **Workflow Rule:** Local dev server stays **OFF**; deploy updates directly to GitHub `main` (`https://github.com/arjunkahar02111-alt/KARVION-TECHNOLOGIES`) for live Vercel hosting at `https://www.karviontechnologies.in/`.
- **Secrets Stay Strictly in Local `.env` & Vercel Environment Variables (NEVER commit `.env`):**
  - `SMTP_HOST=smtpout.secureserver.net`
  - `SMTP_PORT=465`
  - `SMTP_SECURE=true`
  - `SMTP_USER=admin@karviontechnologies.in`
  - `SMTP_PASS` (configured securely in Vercel & local `.env`)
  - `ADMIN_NOTIFICATION_EMAIL=admin@karviontechnologies.in`
  - `GOOGLE_SITE_VERIFICATION` / `SESSION_SECRET` / `ADMIN_SEED_PASSWORD` / `ADMIN_SEED_EMAIL`
- **Optional Future Upgrade (Only If Requested):**
  - Connect a persistent hosted database (`TURSO_DATABASE_URL` / PostgreSQL) in [db.ts](file:///H:/karvion%20technologies/src/lib/db.ts) so enquiries/CMS edits never rely on Vercel's ephemeral `/tmp` container storage across cold starts.
  - Check **Google Search Console** & **Bing Webmaster Tools** indexing status once verification & sitemap submission (`https://www.karviontechnologies.in/sitemap.xml`) are confirmed by user.
