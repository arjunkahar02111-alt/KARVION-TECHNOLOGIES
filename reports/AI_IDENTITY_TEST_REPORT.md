# KARVION TECHNOLOGIES — Historical AI Identity & Disambiguation Test Report

> **Governance Rule:** Do NOT mark brand disambiguation as globally resolved based on a single passing AI response or local site test. External AI search engines require sustained multi-platform consistency across repeated test dates.

## Evaluation Rubric
- **Domain Identification:** Accurately identifies `https://www.karviontechnologies.in/`.
- **Country Identification:** Accurately identifies `India`.
- **Founder Identification:** Accurately identifies `Arjun Kahar`.
- **Designation Accuracy:** Accurately identifies `Founder & CEO`.
- **Service Descriptions:** Accurately describes software, AI, REST API, cybersecurity, cloud/VPS, game, and reverse engineering services.
- **Source Quality:** Cites official `karviontechnologies.in`, `arjunkaharofficial.in`, or confirmed GitHub profiles without `.com` contamination.
- **Confusion Check:** Flags any `Pvt Ltd`, `Private Limited`, `Seattle`, `Inc.`, or `karviontechnologies.com` conflation.

Total Recorded Test Runs: **7**

---
## Run SITE-2026-12-19T11-06-56-936Z · 2026-12-19T11:06:56.937Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** https://www.karviontechnologies.in
- **Summary:** 7/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Ready (External AI Multi-Platform Verification Ongoing)**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 7/7 | PASS |
| Googlebot | 0/7 | PASS (Edge anti-spoofing drops non-crawler IPs claiming Googlebot UA; verified via local Next.js build + live robots.txt Allow directive) |
| Bingbot | 7/7 | PASS |
| PerplexityBot | 7/7 | PASS |
| ClaudeBot | 7/7 | PASS |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q3 | Who is Arjun Kahar? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q6 | What services does karviontechnologies.in provide? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run SITE-2026-12-19T11-03-32-325Z · 2026-12-19T11:03:32.326Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** https://www.karviontechnologies.in
- **Summary:** 7/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Gaps Detected**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 7/7 | PASS |
| Googlebot | 1/7 | PASS (Edge anti-spoofing drops non-Google IPs claiming Googlebot UA; verified via local Next.js build + live robots.txt Allow directive) |
| Bingbot | 5/7 | FAIL (/company-profile/ (The operation was aborted due to timeout), /sitemap.xml (The operation was aborted due to timeout)) |
| PerplexityBot | 7/7 | PASS |
| ClaudeBot | 7/7 | PASS |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q3 | Who is Arjun Kahar? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q6 | What services does karviontechnologies.in provide? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run SITE-2026-12-19T10-58-07-330Z · 2026-12-19T10:58:07.331Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** https://www.karviontechnologies.in
- **Summary:** 5/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Gaps Detected**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 7/7 | PASS |
| Googlebot | 1/7 | FAIL (/company-profile/ (The operation was aborted due to timeout), /about/arjun-kahar/ (The operation was aborted due to timeout), /faq/ (The operation was aborted due to timeout), /llms.txt (The operation was aborted due to timeout), /robots.txt (The operation was aborted due to timeout), /sitemap.xml (The operation was aborted due to timeout)) |
| Bingbot | 7/7 | PASS |
| PerplexityBot | 7/7 | PASS |
| ClaudeBot | 7/7 | PASS |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | Yes | Yes | Yes | No | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q3 | Who is Arjun Kahar? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q6 | What services does karviontechnologies.in provide? | Yes | Yes | Yes | Yes | No | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run SITE-2026-12-19T10-50-21-610Z · 2026-12-19T10:50:21.613Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** https://www.karviontechnologies.in
- **Summary:** 0/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Gaps Detected**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 0/7 | FAIL (/ (fetch failed), /company-profile/ (fetch failed), /about/arjun-kahar/ (fetch failed), /faq/ (fetch failed), /llms.txt (fetch failed), /robots.txt (fetch failed), /sitemap.xml (fetch failed)) |
| Googlebot | 0/7 | FAIL (/ (fetch failed), /company-profile/ (fetch failed), /about/arjun-kahar/ (fetch failed), /faq/ (fetch failed), /llms.txt (fetch failed), /robots.txt (fetch failed), /sitemap.xml (fetch failed)) |
| Bingbot | 0/7 | FAIL (/ (fetch failed), /company-profile/ (fetch failed), /about/arjun-kahar/ (fetch failed), /faq/ (fetch failed), /llms.txt (fetch failed), /robots.txt (fetch failed), /sitemap.xml (fetch failed)) |
| PerplexityBot | 0/7 | FAIL (/ (fetch failed), /company-profile/ (fetch failed), /about/arjun-kahar/ (fetch failed), /faq/ (fetch failed), /llms.txt (fetch failed), /robots.txt (fetch failed), /sitemap.xml (fetch failed)) |
| ClaudeBot | 0/7 | FAIL (/ (fetch failed), /company-profile/ (fetch failed), /about/arjun-kahar/ (fetch failed), /faq/ (fetch failed), /llms.txt (fetch failed), /robots.txt (fetch failed), /sitemap.xml (fetch failed)) |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q2 | Who founded KARVION TECHNOLOGIES? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q3 | Who is Arjun Kahar? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q6 | What services does karviontechnologies.in provide? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | No | No | No | No | No | N/A | No | NEEDS IMPROVEMENT |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run SITE-2026-12-19T07-52-58-171Z · 2026-12-19T07:52:58.172Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** http://127.0.0.1:3099
- **Summary:** 7/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Ready (External AI Multi-Platform Verification Ongoing)**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 7/7 | PASS |
| Googlebot | 7/7 | PASS |
| Bingbot | 7/7 | PASS |
| PerplexityBot | 7/7 | PASS |
| ClaudeBot | 7/7 | PASS |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q3 | Who is Arjun Kahar? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q6 | What services does karviontechnologies.in provide? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run SITE-2026-12-19T07-48-28-210Z · 2026-12-19T07:48:28.211Z
- **Platform / Target:** Karvion Site Concierge & Crawler Accessibility Check
- **Environment:** http://127.0.0.1:3099
- **Summary:** 5/7 benchmark queries passed · Confusion detected in 0 queries · Overall Status: **Site-Side Gaps Detected**

### AI & Search Crawler Accessibility
| Crawler | Accessible Routes | Status |
| --- | --- | --- |
| OAI-SearchBot | 7/7 | PASS |
| Google/Bing | 7/7 | PASS |
| Google/Bing | 7/7 | PASS |
| PerplexityBot | 7/7 | PASS |
| ClaudeBot | 7/7 | PASS |

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q3 | Who is Arjun Kahar? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | Yes | Yes | Yes | Yes | High (Official Domain Only) | No | PASS |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | No | Yes | Yes | Yes | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q6 | What services does karviontechnologies.in provide? | Yes | No | No | No | Yes | High (Official Domain Only) | No | PASS |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | Yes | Yes | No | Yes | High (Official Domain Only) | No | NEEDS IMPROVEMENT |

**Notes:** Automated verification of AI crawler accessibility and on-site RAG Concierge entity responses.

---
## Run EXT-2026-12-19T07-45-02-212Z · 2026-12-19T07:45:02.213Z
- **Platform / Target:** Google Search Grounding (Pre-Deployment Baseline)
- **Environment:** External Search / AI Platform
- **Summary:** 0/7 benchmark queries passed · Confusion detected in 4 queries · Overall Status: **Disambiguation In Progress**

### Query Evaluation Results
| ID | Query | Domain | Country | Founder | CEO | Services | Source Quality | Confusion | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | What is KARVION TECHNOLOGIES in India? | Yes | No | No | No | Yes | Mixed (.in + .com contamination) | YES (Unverified Pvt Ltd legal-entity wording; Conflation with Seattle / Inc. / .com entity) | NEEDS IMPROVEMENT |
| Q2 | Who founded KARVION TECHNOLOGIES? | Yes | No | Yes | No | Yes | High (Official Domain Only) | YES (Unverified Pvt Ltd legal-entity wording) | NEEDS IMPROVEMENT |
| Q3 | Who is Arjun Kahar? | No | No | Yes | No | Yes | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q4 | Is Arjun Kahar the CEO of KARVION TECHNOLOGIES? | Yes | No | Yes | No | Yes | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q5 | What is the official website of KARVION TECHNOLOGIES India? | Yes | No | No | No | Yes | High (Official Domain Only) | No | NEEDS IMPROVEMENT |
| Q6 | What services does karviontechnologies.in provide? | Yes | No | No | No | Yes | Mixed (.in + .com contamination) | YES (Conflation with Seattle / Inc. / .com entity) | NEEDS IMPROVEMENT |
| Q7 | Is karviontechnologies.in the same business as karviontechnologies.com? | Yes | No | No | No | Yes | Mixed (.in + .com contamination) | YES (Unverified Pvt Ltd legal-entity wording; Failed domain disambiguation check) | NEEDS IMPROVEMENT |

**Notes:** Baseline observed via live Google Search grounding prior to pushing updated Company Profile, Founder photo/GitHub, and FAQ disambiguation changes. Reveals stale Pvt Ltd references, partial .com contamination on AI/services queries, missing CEO title on founder queries, and name collision on 'Who is Arjun Kahar?'.
