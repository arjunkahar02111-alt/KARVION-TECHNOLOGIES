# KARVION TECHNOLOGIES — External Authority & Search Indexing Playbook (Phases 5, 7 & 8)

This guide tracks genuine, non-manipulative external authority and search-engine actions for **KARVION TECHNOLOGIES** (`https://www.karviontechnologies.in/`, India), founded by **Arjun Kahar** (Founder & CEO).

> **Strict Integrity Rule:** Never manufacture reviews, fake press coverage, paid link schemes, or unverified legal/office claims.

---

## 1. Search Engine Webmaster Actions (Phase 5)

1. **Google Search Console (`https://www.karviontechnologies.in/`):**
   - Verification meta tag (`GOOGLE_SITE_VERIFICATION`) is active in `.env` and rendered in `<head>`.
   - Submit sitemap: `https://www.karviontechnologies.in/sitemap.xml`.
   - Use URL Inspection -> **Request Indexing** for priority identity pages:
     - `https://www.karviontechnologies.in/`
     - `https://www.karviontechnologies.in/company-profile/`
     - `https://www.karviontechnologies.in/about/arjun-kahar/`
     - `https://www.karviontechnologies.in/about/`
     - `https://www.karviontechnologies.in/faq/`
2. **Bing Webmaster Tools & IndexNow:**
   - Verification meta tag `msvalidate.01` (`320CE42DD68E43ED0E321B23B28739B8`) is active.
   - IndexNow key file is live at `https://www.karviontechnologies.in/4d79f82ed1334d75ae02a3860b26bee8.txt`.
   - Trigger IndexNow from the Admin Console (`pingIndexNow`) after deployment.

---

## 2. Genuine Independent Authority Channels (Phase 7)

1. **GitHub Profile & Organization:**
   - Confirmed GitHub profile: `https://github.com/arjunkahar02111-alt`
   - Confirmed repository: `https://github.com/arjunkahar02111-alt/KARVION-TECHNOLOGIES`
   - Recommended GitHub profile updates (owner action):
     - Set Display Name: `Arjun Kahar`
     - Set Company: `KARVION TECHNOLOGIES`
     - Set Location: `India`
     - Set Website / Blog: `https://www.karviontechnologies.in/`
     - Set Bio: `Founder & CEO at KARVION TECHNOLOGIES (karviontechnologies.in) — Software, AI, APIs & Cybersecurity in India.`
   - Create a dedicated GitHub Organization (e.g., `karvion-technologies`) linking its website field to `https://www.karviontechnologies.in/` and publishing open-source developer utilities/SDKs/documentation.
   - Once created, set `GITHUB_ORG_URL` (or `socialLinks.github` in Admin Site Config) so it propagates into `Organization.sameAs`.

2. **LinkedIn Presence (Owner Account Required):**
   - Create/verify an official **LinkedIn Company Page** for **KARVION TECHNOLOGIES** (Website: `https://www.karviontechnologies.in/`, Country: `India`, Industry: `IT Services and IT Consulting`).
   - Update **Arjun Kahar's** personal LinkedIn profile listing `Founder & CEO` at `KARVION TECHNOLOGIES` (`karviontechnologies.in`), Country: `India`, linking back to `https://www.karviontechnologies.in/about/arjun-kahar/`.
   - Once live, configure `NEXT_PUBLIC_LINKEDIN_COMPANY_URL` and `NEXT_PUBLIC_LINKEDIN_FOUNDER_URL` (or Admin Site Config `socialLinks.linkedin`) to automatically wire them into HTML profiles and JSON-LD `sameAs`.

3. **Founder Portfolio (`https://www.arjunkaharofficial.in/`):**
   - Ensure the portfolio explicitly displays `Founder & CEO at KARVION TECHNOLOGIES`, `India`, and a direct link to `https://www.karviontechnologies.in/company-profile/` and `https://www.karviontechnologies.in/about/arjun-kahar/`.

4. **Developer Documentation, Project Publications & Directories:**
   - Publish genuine technical guides and open utilities on `/docs/`, `/blog/`, `/free-tools/`, and GitHub.
   - Submit genuine company listings only to legitimate directories (e.g., Startup India / MSME if applicable, Clutch, GoodFirms, Crunchbase, Product Hunt for launched tools) using consistent brand name `KARVION TECHNOLOGIES`, domain `https://www.karviontechnologies.in/`, founder `Arjun Kahar`, and country `India`.

---

## 3. Repeatable AI Identity Testing Workflow (Phase 8)

Run site-side & crawler verification anytime:
```bash
pnpm run ai:identity-test
```

Record external AI platform runs (ChatGPT Search, Perplexity, Claude, Google AI Overview, Gemini) by saving a JSON file of observed answers + sources and running:
```bash
node scripts/ai_identity_test.mjs --record-external path/to/observed-run.json
```

Historical runs are appended to `reports/ai-identity-history.json` and rendered into `reports/AI_IDENTITY_TEST_REPORT.md`.
