"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { ToolAiAdvisorBox } from "@/components/ToolAiAdvisorBox";

type SeoTab = "meta" | "robots" | "sitemap" | "schema" | "html-audit";

const VALID_SEO_TABS: SeoTab[] = ["meta", "robots", "sitemap", "schema", "html-audit"];

export function FreeSeoToolsClient() {
  const [tab, setTab] = useState<SeoTab>("meta");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("tool") as SeoTab | null;
    if (param && VALID_SEO_TABS.includes(param)) {
      setTab(param);
    }
  }, []);

  const selectTab = (id: SeoTab) => {
    setTab(id);
    const url = new URL(window.location.href);
    if (id === "meta") url.searchParams.delete("tool");
    else url.searchParams.set("tool", id);
    window.history.replaceState({}, "", url.pathname + url.search);
  };

  // Meta / OG / Canonical
  const [title, setTitle] = useState("Karvion Technologies | Custom Software & Cybersecurity");
  const [desc, setDesc] = useState(
    "Build resilient web applications, REST APIs, AI assistants, and authorized security posture with Karvion Technologies."
  );
  const [canonical, setCanonical] = useState("https://www.karviontechnologies.in/");
  const [ogImg, setOgImg] = useState("https://www.karviontechnologies.in/images/karvion-og.png");

  // Robots.txt
  const [sitemapUrl, setSitemapUrl] = useState("https://www.karviontechnologies.in/sitemap.xml");
  const [disallowPaths, setDisallowPaths] = useState("/admin/\n/portal/\n/api/");

  // Sitemap Validator
  const [xmlIn, setXmlIn] = useState(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://www.karviontechnologies.in/</loc></url>\n  <url><loc>https://www.karviontechnologies.in/services/</loc></url>\n</urlset>`
  );

  // JSON-LD Schema Generator
  const [schemaType, setSchemaType] = useState<"Organization" | "Service" | "Article">("Organization");
  const [schemaName, setSchemaName] = useState("Karvion Technologies");
  const [schemaUrl, setSchemaUrl] = useState("https://www.karviontechnologies.in/");

  // HTML Heading + Alt + Structural Scorecard
  const [htmlIn, setHtmlIn] = useState(
    `<title>Sample Page | Brand</title>\n<meta name="description" content="Sample concise description exceeding fifty characters for search snippets.">\n<link rel="canonical" href="https://example.com/page/">\n<h1>Main Service Heading</h1>\n<h2>Key Capabilities</h2>\n<img src="/hero.png" alt="Architecture diagram">`
  );

  const metaSnippet = `<title>${title}</title>\n<meta name="description" content="${desc}" />\n<link rel="canonical" href="${canonical}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${canonical}" />\n<meta property="og:image" content="${ogImg}" />`;

  const robotsSnippet = `User-agent: *\nAllow: /\n${disallowPaths
    .split(/\r?\n/)
    .filter(Boolean)
    .map((p) => `Disallow: ${p.trim()}`)
    .join("\n")}\n\nSitemap: ${sitemapUrl}`;

  // Sitemap parse
  const locs = Array.from(xmlIn.matchAll(/<loc>(.*?)<\/loc>/gi)).map((m) => m[1].trim());
  const dupLocs = locs.filter((u, i) => locs.indexOf(u) !== i);
  const nonHttpsLocs = locs.filter((u) => !u.startsWith("https://"));

  // HTML scorecard
  const h1Count = (htmlIn.match(/<h1[\s>]/gi) || []).length;
  const h2Count = (htmlIn.match(/<h2[\s>]/gi) || []).length;
  const imgs = Array.from(htmlIn.matchAll(/<img\b[^>]*>/gi)).map((m) => m[0]);
  const missingAlt = imgs.filter((tag) => !/alt\s*=\s*["'][^"']+["']/i.test(tag)).length;
  const hasTitle = /<title>[^<]{10,}<\/title>/i.test(htmlIn);
  const hasDesc = /<meta[^>]*name=["']description["'][^>]*content=["'][^"']{40,}["']/i.test(htmlIn);
  const hasCanonical = /<link[^>]*rel=["']canonical["'][^>]*>/i.test(htmlIn);
  const checks = [
    { label: "Has descriptive <title>", ok: hasTitle },
    { label: "Has meta description (>= 40 chars)", ok: hasDesc },
    { label: "Has canonical link tag", ok: hasCanonical },
    { label: "Exactly one <h1> tag", ok: h1Count === 1 },
    { label: "Has supporting <h2> headings", ok: h2Count >= 1 },
    { label: "All <img> tags have non-empty alt", ok: missingAlt === 0 },
  ];
  const passedCount = checks.filter((c) => c.ok).length;

  const generatedSchema =
    schemaType === "Organization"
      ? { "@context": "https://schema.org", "@type": "Organization", name: schemaName, url: schemaUrl }
      : schemaType === "Service"
        ? { "@context": "https://schema.org", "@type": "Service", serviceType: schemaName, url: schemaUrl }
        : { "@context": "https://schema.org", "@type": "Article", headline: schemaName, mainEntityOfPage: schemaUrl };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "meta", label: "Meta & Open Graph Preview" },
          { id: "robots", label: "Robots.txt Generator" },
          { id: "sitemap", label: "XML Sitemap Validator" },
          { id: "schema", label: "JSON-LD Generator" },
          { id: "html-audit", label: "Heading, Alt & HTML Checklist" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => selectTab(t.id as SeoTab)}
            className={`px-4 py-2 rounded-full text-xs cursor-pointer ${
              tab === t.id ? "bg-white text-black font-semibold" : "liquid-glass text-neutral-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        {tab === "meta" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="seo-title-in" className="block text-xs text-neutral-400 mb-1">
                  SEO Title ({title.length}/60 recommended chars)
                </label>
                <input id="seo-title-in" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white" />
              </div>
              <div>
                <label htmlFor="seo-desc-in" className="block text-xs text-neutral-400 mb-1">
                  Meta Description ({desc.length}/158 recommended chars)
                </label>
                <textarea id="seo-desc-in" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs text-white" />
              </div>
              <div>
                <label htmlFor="seo-canonical-in" className="block text-xs text-neutral-400 mb-1">Canonical URL</label>
                <input id="seo-canonical-in" type="text" value={canonical} onChange={(e) => setCanonical(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white" />
              </div>
              <div>
                <label htmlFor="seo-ogimg-in" className="block text-xs text-neutral-400 mb-1">OG Image URL</label>
                <input id="seo-ogimg-in" type="text" value={ogImg} onChange={(e) => setOgImg(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/50 border border-white/10 space-y-1">
                <div className="text-[10px] font-mono-tech uppercase text-neutral-400">SERP Snippet Preview</div>
                <div className="text-xs text-emerald-300 truncate">{canonical}</div>
                <div className="text-base text-[#89AACC] font-medium leading-snug">{title.slice(0, 65)}</div>
                <div className="text-xs text-neutral-300 leading-relaxed">{desc.slice(0, 160)}</div>
              </div>
              <pre className="p-4 rounded-2xl bg-black/60 border border-white/10 text-[11px] font-mono-tech text-neutral-200 overflow-x-auto">
                {metaSnippet}
              </pre>
            </div>
          </div>
        )}

        {tab === "robots" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Robots.txt Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <input type="text" aria-label="Sitemap URL" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white" />
                <textarea rows={4} aria-label="Disallowed paths" value={disallowPaths} onChange={(e) => setDisallowPaths(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
              </div>
              <pre className="p-4 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono-tech text-emerald-300 overflow-x-auto">{robotsSnippet}</pre>
            </div>
          </div>
        )}

        {tab === "sitemap" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">XML Sitemap Validator</h2>
            <textarea rows={6} aria-label="Sitemap XML input" value={xmlIn} onChange={(e) => setXmlIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">URLs Found: <strong className="text-[#89AACC]">{locs.length}</strong></div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">Duplicate URLs: <strong className={dupLocs.length ? "text-red-400" : "text-emerald-300"}>{dupLocs.length}</strong></div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">Non-HTTPS URLs: <strong className={nonHttpsLocs.length ? "text-amber-300" : "text-emerald-300"}>{nonHttpsLocs.length}</strong></div>
            </div>
          </div>
        )}

        {tab === "schema" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">JSON-LD Structured Data Generator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select aria-label="Schema type" value={schemaType} onChange={(e) => setSchemaType(e.target.value as "Organization" | "Service" | "Article")} className="bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                <option value="Organization">Organization</option>
                <option value="Service">Service</option>
                <option value="Article">Article</option>
              </select>
              <input type="text" aria-label="Entity name or headline" value={schemaName} onChange={(e) => setSchemaName(e.target.value)} className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white" />
              <input type="text" aria-label="Canonical page URL" value={schemaUrl} onChange={(e) => setSchemaUrl(e.target.value)} className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <pre className="p-4 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono-tech text-[#89AACC] overflow-x-auto">
              {`<script type="application/ld+json">\n${JSON.stringify(generatedSchema, null, 2)}\n</script>`}
            </pre>
          </div>
        )}

        {tab === "html-audit" && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-[#89AACC]/10 border border-[#89AACC]/25 text-xs text-neutral-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
              <span>
                Limitation Notice: This checklist inspects structural HTML elements you paste locally ({passedCount}/{checks.length} basic hygiene checks passed). It is not Google&apos;s ranking algorithm and does not measure backlinks, crawl budget, or live Core Web Vitals.
              </span>
            </div>
            <textarea rows={6} aria-label="HTML markup to audit" value={htmlIn} onChange={(e) => setHtmlIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {checks.map((c) => (
                <div key={c.label} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2 text-xs">
                  {c.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />}
                  <span>{c.label}</span>
                </div>
              ))}
            </div>
            <ToolAiAdvisorBox
              kind="seo_html"
              target="HTML Structural SEO Audit"
              reportData={{
                passedCount,
                totalChecks: checks.length,
                failingChecks: checks.filter((c) => !c.ok).map((c) => c.label),
                htmlPreview: htmlIn.slice(0, 1200),
              }}
            />
          </div>
        )}
      </div>

      <div className="flex justify-between items-center liquid-glass rounded-2xl p-5 border border-white/10 text-xs">
        <span className="text-neutral-300">Want an engineered technical SEO overhaul for your site?</span>
        <Link href="/services/web-development/" className="text-[#89AACC] hover:underline">
          Explore Web &amp; Technical SEO Services →
        </Link>
      </div>
    </div>
  );
}
