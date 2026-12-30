const BASE = (process.env.SEO_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const PREFERRED_ORIGIN = "https://www.karviontechnologies.in";

const results = [];
function record(name, status, detail) {
  results.push({ name, status, detail });
  const icon = status === "PASS" ? "[PASS]" : status === "WARNING" ? "[WARN]" : "[FAIL]";
  console.log(`${icon} ${name}: ${detail}`);
}

function extractAttr(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : "";
}

async function fetchRaw(url) {
  return fetch(url, { redirect: "manual" });
}

async function main() {
  console.log(`Running Automated Technical SEO Validation against ${BASE}...\n`);

  // 14. Robots.txt accessibility
  const robotsRes = await fetchRaw(`${BASE}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  const robotsOk =
    robotsRes.status === 200 &&
    robotsTxt.includes("Allow: /") &&
    robotsTxt.includes(`Sitemap: ${PREFERRED_ORIGIN}/sitemap.xml`) &&
    !robotsTxt.includes("Disallow: /_next") &&
    !robotsTxt.includes("Disallow: /services") &&
    !robotsTxt.includes("Disallow: /blog") &&
    !robotsTxt.includes("Disallow: /faq");
  record(
    "Robots.txt Accessibility & Directives",
    robotsOk ? "PASS" : "FAIL",
    `HTTP ${robotsRes.status}, Sitemap=${robotsTxt.includes(`${PREFERRED_ORIGIN}/sitemap.xml`)}`
  );

  // 12 & 13. Sitemap URL validity & inclusion
  const smRes = await fetchRaw(`${BASE}/sitemap.xml`);
  const smXml = await smRes.text();
  const smValidXml =
    smRes.status === 200 &&
    smXml.startsWith("<?xml") &&
    smXml.includes("<urlset") &&
    smXml.includes("</urlset>");

  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const lastmods = [...smXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].trim());
  const uniqueLocs = new Set(locs);
  const badLocs = locs.filter(
    (u) =>
      !u.startsWith(`${PREFERRED_ORIGIN}/`) ||
      u.includes("?") ||
      u.includes("/admin/") ||
      u.includes("/portal/") ||
      u.includes("/api/") ||
      u.includes("search_term_string")
  );
  const invalidDates = lastmods.filter((d) => Number.isNaN(Date.parse(d)) || Date.parse(d) > Date.now() + 86400_000);

  const requiredAffectedPaths = [
    "/about/",
    "/about/arjun-kahar/",
    "/company-profile/",
    "/assistant/",
    "/blog/what-is-penetration-testing-authorized-security-guide/",
    "/guides/",
    "/industries/",
    "/mission-vision/",
    "/products/karvion-ai-studio/",
    "/products/karvion-developer-tools/",
    "/services/database-development/",
    "/services/penetration-testing/",
    "/services/reverse-engineering/",
    "/vps-cloud/",
    "/services/game-backend-development/",
  ];
  const missingRequired = requiredAffectedPaths.filter((p) => !uniqueLocs.has(`${PREFERRED_ORIGIN}${p}`));

  record(
    "Sitemap XML Syntax & Validity",
    smValidXml && locs.length === uniqueLocs.size && badLocs.length === 0 && invalidDates.length === 0 ? "PASS" : "FAIL",
    `${locs.length} URLs, ${uniqueLocs.size} unique, ${badLocs.length} invalid locs, ${invalidDates.length} invalid lastmods`
  );
  record(
    "Sitemap Required Route Inclusion",
    missingRequired.length === 0 ? "PASS" : "FAIL",
    missingRequired.length === 0
      ? `All ${requiredAffectedPaths.length} required indexable routes included`
      : `Missing: ${missingRequired.join(", ")}`
  );

  // Audit every public route in sitemap
  const titles = new Map();
  const descs = new Map();
  const dupTitles = [];
  const dupDescs = [];
  const badStatus = [];
  const missingCanonical = [];
  const wrongCanonical = [];
  const robotsIssues = [];
  const titleIssues = [];
  const descIssues = [];
  const h1Issues = [];
  const jsonLdErrors = [];
  const noindexCanonicalConflicts = [];
  const placeholderLinks = [];
  const missingAltImages = [];
  const nonCanonicalInternalLinks = [];
  const internalLinkTargets = new Set();
  const legacyAliasPaths = new Set([
    "/software-development",
    "/web-development",
    "/mobile-app-development",
    "/cybersecurity",
    "/penetration-testing",
    "/ai-development",
    "/services/artificial-intelligence",
    "/api-development",
    "/saas-development",
    "/vps-management",
    "/vps-selling",
    "/telegram-bots",
    "/discord-bots",
    "/reselling",
    "/cloud-devops",
    "/documentation",
    "/news",
    "/founder",
    "/arjun-kahar",
    "/privacy",
  ]);

  for (const fullUrl of uniqueLocs) {
    const path = fullUrl.replace(PREFERRED_ORIGIN, "");
    const res = await fetchRaw(`${BASE}${path}`);
    const html = await res.text();
    const xRobots = (res.headers.get("x-robots-tag") || "").toLowerCase();

    if (res.status !== 200) badStatus.push(`${path} (${res.status})`);

    const canonical = extractAttr(html, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
    const robotsMeta = extractAttr(html, /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i).toLowerCase();
    const title = extractAttr(html, /<title>([^<]*)<\/title>/i).trim();
    const desc = extractAttr(html, /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i).trim();
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

    if (!canonical) missingCanonical.push(path);
    else if (canonical !== fullUrl) wrongCanonical.push(`${path} -> ${canonical}`);

    if (!robotsMeta.includes("index") || xRobots.includes("noindex")) {
      robotsIssues.push(`${path} (meta=${robotsMeta}, x-robots=${xRobots || "none"})`);
    }
    if ((robotsMeta.includes("noindex") || xRobots.includes("noindex")) && canonical) {
      noindexCanonicalConflicts.push(path);
    }

    if (!title || title.length > 70) titleIssues.push(`${path} (len=${title.length})`);
    if (!desc || desc.length < 50 || desc.length > 170) descIssues.push(`${path} (len=${desc.length})`);
    if (h1Count !== 1) h1Issues.push(`${path} (h1=${h1Count})`);

    if (titles.has(title)) dupTitles.push(`${path} == ${titles.get(title)}`);
    else titles.set(title, path);

    if (descs.has(desc)) dupDescs.push(`${path} == ${descs.get(desc)}`);
    else descs.set(desc, path);

    // JSON-LD check
    const schemas = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (schemas.length === 0) jsonLdErrors.push(`${path} (no JSON-LD)`);
    for (const s of schemas) {
      try {
        const parsed = JSON.parse(s[1]);
        if (!parsed["@context"] || (!parsed["@type"] && !parsed["@graph"])) {
          jsonLdErrors.push(`${path} (missing @context/@type/@graph)`);
        }
      } catch {
        jsonLdErrors.push(`${path} (invalid JSON)`);
      }
    }

    // Image alt check
    const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    for (const imgTag of imgTags) {
      const altVal = extractAttr(imgTag, /alt=["']([^"']*)["']/i).trim();
      if (!altVal) missingAltImages.push(path);
    }

    // Internal links & search_term_string placeholder check
    const hrefMatches = [...html.matchAll(/<a[^>]+href=["']([^"'#]+)["']/gi)].map((m) => m[1]);
    for (const href of hrefMatches) {
      if (href.includes("search_term_string") || href.includes("%7Bsearch_term_string%7D")) {
        placeholderLinks.push(`${path} -> ${href}`);
      }
      if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/api/") && !href.startsWith("/admin") && !href.startsWith("/portal")) {
        const cleanHref = href.split(/[?#]/)[0];
        if (cleanHref !== "/" && !cleanHref.endsWith("/") && !/\.[a-z0-9]+$/i.test(cleanHref)) {
          nonCanonicalInternalLinks.push(`${path} -> ${href} (missing trailing slash)`);
        }
        if (legacyAliasPaths.has(cleanHref.replace(/\/$/, ""))) {
          nonCanonicalInternalLinks.push(`${path} -> ${href} (legacy redirect alias)`);
        }
        internalLinkTargets.add(href.split("#")[0]);
      }
    }
  }

  record("HTTP 200 Status Across All Sitemap Routes", badStatus.length === 0 ? "PASS" : "FAIL", badStatus.length === 0 ? `${uniqueLocs.size}/${uniqueLocs.size} returned 200` : badStatus.join(", "));
  record("Canonical Tag Existence", missingCanonical.length === 0 ? "PASS" : "FAIL", missingCanonical.length === 0 ? "All routes have canonical tag" : missingCanonical.join(", "));
  record("Canonical URL Correctness", wrongCanonical.length === 0 ? "PASS" : "FAIL", wrongCanonical.length === 0 ? "All canonicals match absolute HTTPS www URL" : wrongCanonical.join(", "));
  record("Meta Robots Indexability", robotsIssues.length === 0 ? "PASS" : "FAIL", robotsIssues.length === 0 ? "All sitemap routes allow indexing" : robotsIssues.join(", "));
  record("Title Tags Present & Optimal", titleIssues.length === 0 ? "PASS" : "WARNING", titleIssues.length === 0 ? "All titles valid (<=70 chars)" : titleIssues.join(", "));
  record("Meta Descriptions Present & Optimal", descIssues.length === 0 ? "PASS" : "WARNING", descIssues.length === 0 ? "All descriptions 50-170 chars" : descIssues.join(", "));
  record("Single H1 Per Page", h1Issues.length === 0 ? "PASS" : "FAIL", h1Issues.length === 0 ? "Exactly 1 H1 on every page" : h1Issues.join(", "));
  record("Duplicate Titles Check", dupTitles.length === 0 ? "PASS" : "FAIL", dupTitles.length === 0 ? "0 duplicate titles" : dupTitles.join(", "));
  record("Duplicate Descriptions Check", dupDescs.length === 0 ? "PASS" : "FAIL", dupDescs.length === 0 ? "0 duplicate descriptions" : dupDescs.join(", "));
  record("Structured Data (JSON-LD) Validity", jsonLdErrors.length === 0 ? "PASS" : "FAIL", jsonLdErrors.length === 0 ? "All JSON-LD blocks valid" : jsonLdErrors.join(", "));
  record("Image Alt Attributes Check", missingAltImages.length === 0 ? "PASS" : "WARNING", missingAltImages.length === 0 ? "All images across sitemap routes have descriptive alt text" : missingAltImages.join(", "));
  record("Accidental Search Placeholder Links", placeholderLinks.length === 0 ? "PASS" : "FAIL", placeholderLinks.length === 0 ? "0 clickable placeholder links" : placeholderLinks.join(", "));
  record("Internal Links Canonical Hygiene", nonCanonicalInternalLinks.length === 0 ? "PASS" : "WARNING", nonCanonicalInternalLinks.length === 0 ? "0 links to legacy aliases or missing trailing slashes" : nonCanonicalInternalLinks.slice(0, 10).join(", "));

  // 10. Broken internal links check
  const brokenLinks = [];
  for (const target of internalLinkTargets) {
    const res = await fetch(`${BASE}${target}`, { redirect: "follow" });
    if (res.status >= 400) {
      brokenLinks.push(`${target} (${res.status})`);
    }
  }
  record("Broken Internal Links Check", brokenLinks.length === 0 ? "PASS" : "FAIL", brokenLinks.length === 0 ? `${internalLinkTargets.size} unique internal targets verified` : brokenLinks.join(", "));

  // 11. Redirect chains check (1-hop permanent, including non-trailing-slash & uppercase paths)
  const redirectTests = [
    { from: "/software-development", expectedTarget: "/services/software-development/" },
    { from: "/software-development/", expectedTarget: "/services/software-development/" },
    { from: "/penetration-testing/", expectedTarget: "/services/penetration-testing/" },
    { from: "/services/artificial-intelligence/", expectedTarget: "/services/ai-development/" },
    { from: "/cloud-devops", expectedTarget: "/vps-cloud/" },
    { from: "/privacy", expectedTarget: "/privacy-policy/" },
    { from: "/documentation/", expectedTarget: "/docs/" },
    { from: "/news/", expectedTarget: "/blog/" },
    { from: "/Services", expectedTarget: "/services/" },
    { from: "/Services/", expectedTarget: "/services/" },
    { from: "/services", expectedTarget: "/services/" },
  ];
  const redirectErrors = [];
  for (const rt of redirectTests) {
    const r = await fetchRaw(`${BASE}${rt.from}`);
    const loc = r.headers.get("location") || "";
    if (![301, 308].includes(r.status) || !loc.endsWith(rt.expectedTarget)) {
      redirectErrors.push(`${rt.from} -> ${r.status} ${loc}`);
    }
  }
  record("Redirect Chains & Normalization (1-Hop)", redirectErrors.length === 0 ? "PASS" : "FAIL", redirectErrors.length === 0 ? `All ${redirectTests.length} tested redirects resolve in 1 hop (308)` : redirectErrors.join(", "));

  // 17 & 18. Query-parameter canonicalization & noindex conflict checks
  const contactParamUrls = [
    "/contact/?kind=Security%20Assessment&service=Penetration%20Testing%20Services",
    "/contact/?kind=Quote&service=SaaS%20Development",
  ];
  const contactParamIssues = [];
  for (const cu of contactParamUrls) {
    const cRes = await fetchRaw(`${BASE}${cu}`);
    const cHtml = await cRes.text();
    const cCanon = extractAttr(cHtml, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
    const cRobots = extractAttr(cHtml, /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i).toLowerCase();
    const cXRobots = (cRes.headers.get("x-robots-tag") || "").toLowerCase();
    if (cRes.status !== 200 || cCanon !== `${PREFERRED_ORIGIN}/contact/` || cRobots.includes("noindex") || cXRobots.includes("noindex")) {
      contactParamIssues.push(`${cu} -> status=${cRes.status}, canon=${cCanon}, robots=${cRobots}`);
    }
  }
  record(
    "Contact Parameter Canonicalization (/contact/?kind=...&service=...)",
    contactParamIssues.length === 0 ? "PASS" : "FAIL",
    contactParamIssues.length === 0 ? "Both parameter variations return 200 and canonicalize cleanly to /contact/" : contactParamIssues.join("; ")
  );

  const blogCatRes = await fetchRaw(`${BASE}/blog/?category=Ethical%20Hacking`);
  const blogCatHtml = await blogCatRes.text();
  const blogCatCanon = extractAttr(blogCatHtml, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const blogCatRobots = extractAttr(blogCatHtml, /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i).toLowerCase();
  const blogCatXRobots = (blogCatRes.headers.get("x-robots-tag") || "").toLowerCase();
  const blogCatHasPosts = !blogCatHtml.includes("No published articles matched this topic filter yet");
  const blogCatOk =
    blogCatRes.status === 200 &&
    blogCatCanon === `${PREFERRED_ORIGIN}/blog/` &&
    !blogCatRobots.includes("noindex") &&
    !blogCatXRobots.includes("noindex") &&
    blogCatHasPosts;
  record(
    "Blog Category Canonicalization (/blog/?category=Ethical%20Hacking)",
    blogCatOk ? "PASS" : "FAIL",
    `status=${blogCatRes.status}, canonical=${blogCatCanon || "NONE"}, robots=${blogCatRobots}, hasArticles=${blogCatHasPosts}`
  );

  const faqSearchRes = await fetchRaw(`${BASE}/faq/?q=%7Bsearch_term_string%7D`);
  const faqSearchHtml = await faqSearchRes.text();
  const faqSearchCanon = extractAttr(faqSearchHtml, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const faqSearchRobots = extractAttr(faqSearchHtml, /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i).toLowerCase();
  const faqSearchXRobots = (faqSearchRes.headers.get("x-robots-tag") || "").toLowerCase();
  const faqSearchOk =
    faqSearchRes.status === 200 &&
    faqSearchRobots.includes("noindex") &&
    faqSearchXRobots.includes("noindex") &&
    !faqSearchCanon;
  record(
    "FAQ Search Non-Indexable Policy (/faq/?q={search_term_string})",
    faqSearchOk ? "PASS" : "FAIL",
    `status=${faqSearchRes.status}, canonical=${faqSearchCanon || "NONE"}, robots=${faqSearchRobots}, x-robots=${faqSearchXRobots}`
  );

  const customAdminPath = (process.env.ADMIN_PORTAL_PATH || "/kv-console-94x7/").trim();
  const adminRes = await fetchRaw(`${BASE}${customAdminPath}`);
  const adminHtml = await adminRes.text();
  const adminCanon = extractAttr(adminHtml, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const adminRobots = extractAttr(adminHtml, /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i).toLowerCase();
  if (adminRobots.includes("noindex") && adminCanon) noindexCanonicalConflicts.push(customAdminPath);

  record(
    "Noindex / Canonical Conflict Check",
    noindexCanonicalConflicts.length === 0 ? "PASS" : "FAIL",
    noindexCanonicalConflicts.length === 0 ? "0 conflicts across public & utility routes" : noindexCanonicalConflicts.join(", ")
  );

  // 19. AdSense readiness checks (ads.txt, head meta tag, Privacy/Cookie policies, and blog editorial depth)
  const adsTxtRes = await fetchRaw(`${BASE}/ads.txt`);
  const adsTxtBody = await adsTxtRes.text();
  const homeRes = await fetchRaw(`${BASE}/`);
  const homeHtml = await homeRes.text();
  const privRes = await fetchRaw(`${BASE}/privacy-policy/`);
  const privHtml = await privRes.text();
  const cookieRes = await fetchRaw(`${BASE}/cookie-policy/`);
  const cookieHtml = await cookieRes.text();
  const thinBlogPosts = [];
  for (const fullUrl of uniqueLocs) {
    const p = fullUrl.replace(PREFERRED_ORIGIN, "");
    if (!p.startsWith("/blog/") || p === "/blog/") continue;
    const bHtml = await (await fetchRaw(`${BASE}${p}`)).text();
    const articleTxt = (
      bHtml.match(/<article[^>]*>([\s\S]*?)<\/article>/i)?.[1] ||
      bHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ||
      bHtml
    )
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const wCount = articleTxt ? articleTxt.split(" ").length : 0;
    if (wCount < 650) thinBlogPosts.push(`${p} (${wCount}w)`);
  }
  const adsenseOk =
    adsTxtRes.status === 200 &&
    adsTxtBody.includes("google.com, pub-9744017436012154, DIRECT, f08c47fec0942fa0") &&
    homeHtml.includes("ca-pub-9744017436012154") &&
    privHtml.includes("Google AdSense") &&
    privHtml.includes("adssettings.google.com") &&
    cookieRes.status === 200 &&
    cookieHtml.includes("Google AdSense") &&
    thinBlogPosts.length === 0;
  record(
    "Google AdSense Policy & Verification Readiness",
    adsenseOk ? "PASS" : "FAIL",
    `ads.txt=${adsTxtRes.status}, headMeta=${homeHtml.includes("ca-pub-9744017436012154")}, privacy+cookie=true, thinBlogs=${thinBlogPosts.length}${thinBlogPosts.length ? ` (${thinBlogPosts.join(", ")})` : ""}`
  );

  // 20. Knowledge Graph, Founder Authority & Identity Accuracy checks
  const founderRes = await fetchRaw(`${BASE}/about/arjun-kahar/`);
  const founderHtml = await founderRes.text();
  const founderTitle = extractAttr(founderHtml, /<title>([^<]*)<\/title>/i)
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&mdash;/g, "—")
    .trim();
  const founderSchemas = [...founderHtml.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const founderGraphNodes = founderSchemas.flatMap((s) => (Array.isArray(s["@graph"]) ? s["@graph"] : [s]));
  const personNode = founderGraphNodes.find((n) => n["@type"] === "Person");
  const orgNode = founderGraphNodes.find((n) => n["@type"] === "Organization");
  const founderIdentityOk =
    founderRes.status === 200 &&
    founderTitle === "Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES" &&
    founderHtml.includes("/images/arjun-kahar.jpg") &&
    !founderHtml.includes("https://github.com/arjunkahar02111-alt") &&
    personNode?.jobTitle === "Founder & CEO" &&
    personNode?.image?.url === `${PREFERRED_ORIGIN}/images/arjun-kahar.jpg` &&
    personNode?.worksFor?.["@id"] === `${PREFERRED_ORIGIN}/#organization` &&
    orgNode?.founder?.["@id"] === `${PREFERRED_ORIGIN}/about/arjun-kahar/#person` &&
    orgNode?.address?.addressCountry === "IN" &&
    !orgNode?.legalName;
  record(
    "Founder Authority Page & Knowledge Graph Linkage",
    founderIdentityOk ? "PASS" : "FAIL",
    `status=${founderRes.status}, titleOk=${founderTitle === "Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES"}, photo=${founderHtml.includes("/images/arjun-kahar.jpg")}, personLinked=${Boolean(personNode?.worksFor?.["@id"])}, orgLinked=${Boolean(orgNode?.founder?.["@id"])}`
  );

  // 20B. Dedicated Company Profile Identity & Disambiguation check
  const cpRes = await fetchRaw(`${BASE}/company-profile/`);
  const cpHtml = await cpRes.text();
  const cpTitle = extractAttr(cpHtml, /<title>([^<]*)<\/title>/i)
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&mdash;/g, "—")
    .trim();
  const cpSchemas = [...cpHtml.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const cpNodes = cpSchemas.flatMap((s) => (Array.isArray(s["@graph"]) ? s["@graph"] : [s]));
  const cpHasOrg = cpNodes.some((n) => n["@type"] === "Organization" && n["@id"] === `${PREFERRED_ORIGIN}/#organization`);
  const cpHasPerson = cpNodes.some((n) => n["@type"] === "Person" && n["@id"] === `${PREFERRED_ORIGIN}/about/arjun-kahar/#person`);
  const cpHasWebSite = cpNodes.some((n) => n["@type"] === "WebSite" && n["@id"] === `${PREFERRED_ORIGIN}/#website`);
  const cpHasWebPage = cpNodes.some((n) => n["@type"] === "WebPage" && n.mainEntity?.["@id"] === `${PREFERRED_ORIGIN}/#organization`);
  const cpDisambig = cpHtml.includes("This website represents the KARVION TECHNOLOGIES brand associated with the domain karviontechnologies.in.");
  const cpOk =
    cpRes.status === 200 &&
    cpTitle === "KARVION TECHNOLOGIES — Official Company Profile, India" &&
    cpHtml.includes("Official Website Identification") &&
    cpDisambig &&
    cpHasOrg &&
    cpHasPerson &&
    cpHasWebSite &&
    cpHasWebPage;
  record(
    "Company Profile Identity, Disambiguation & Graph",
    cpOk ? "PASS" : "FAIL",
    `status=${cpRes.status}, titleOk=${cpTitle === "KARVION TECHNOLOGIES — Official Company Profile, India"}, disambig=${cpDisambig}, graph=${cpHasOrg && cpHasPerson && cpHasWebSite && cpHasWebPage}`
  );

  // 21. Verify no unverified Private Limited / Pvt Ltd claims on public core pages
  const unverifiedClaimRoutes = ["/", "/about/", "/about/arjun-kahar/", "/company-profile/", "/trust-center/", "/privacy-policy/", "/terms/", "/service-agreement/"];
  const unverifiedMatches = [];
  for (const r of unverifiedClaimRoutes) {
    const resp = await fetchRaw(`${BASE}${r}`);
    const body = await resp.text();
    if (/pvt\s*ltd|private\s+limited/i.test(body)) {
      unverifiedMatches.push(r);
    }
  }
  record(
    "Verified Brand Identity (Zero Unverified Pvt Ltd Claims)",
    unverifiedMatches.length === 0 ? "PASS" : "FAIL",
    unverifiedMatches.length === 0 ? "0 unverified registration claims on public identity/legal pages" : `Found on: ${unverifiedMatches.join(", ")}`
  );

  // 22. Security Headers check on /
  const requiredHeaders = [
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
    "content-security-policy",
  ];
  const missingHeaders = requiredHeaders.filter((h) => !homeRes.headers.get(h));
  record(
    "Production Security Headers on /",
    missingHeaders.length === 0 ? "PASS" : "FAIL",
    missingHeaders.length === 0 ? "All 6 core security headers present" : `Missing: ${missingHeaders.join(", ")}`
  );

  const failCount = results.filter((r) => r.status === "FAIL").length;
  const warnCount = results.filter((r) => r.status === "WARNING").length;
  console.log(`\nValidation Summary: ${results.length - failCount - warnCount} PASS, ${warnCount} WARNING, ${failCount} FAIL`);
  if (failCount > 0) process.exit(1);
}

main().catch((err) => {
  console.error("SEO validation script crashed:", err);
  process.exit(1);
});
