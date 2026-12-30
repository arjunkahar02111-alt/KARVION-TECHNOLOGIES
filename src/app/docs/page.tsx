import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getAllProducts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Documentation Portal | Karvion Technologies",
  description: "Technical documentation, API standards, and product specifications for Karvion Technologies platforms.",
  path: "/docs/",
});

export default async function DocsPage() {
  await ensurePublicCmsHydrated();
  const products = getAllProducts();
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Documentation Portal"
        title="Technical"
        accentTitle="documentation"
        description="Architecture references, REST API standards, and product roadmaps."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Documentation", path: "/docs/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((p) => (
            <div key={p.slug} className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-[#89AACC]">
                {p.status}
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-white">{p.name}</h2>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{p.overview}</p>
              <Link href={`/products/${p.slug}/`} className="inline-block text-xs font-medium text-[#89AACC] hover:underline">
                View Product Specification →
              </Link>
            </div>
          ))}
        </div>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Engineering &amp; API Architecture Reference</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light mt-1 leading-relaxed">
              Verified conventions applied across KARVION TECHNOLOGIES web applications, JSON endpoints, and security diagnostics.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 pr-4">Interface / Standard</th>
                  <th className="py-2.5 pr-4">Contract / Baseline</th>
                  <th className="py-2.5">Plain-English Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">GET /api/health/</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">{`{ ok: true, status: "healthy" }`}</td>
                  <td className="py-3">Real-time server availability probe checked by monitoring and uptime tools.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">JSON Error Envelope</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">{`{ ok: false, error: { code, message } }`}</td>
                  <td className="py-3">Consistent Zod-validated failure format so frontends never guess error reasons.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Edge Security Headers</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">HSTS · CSP · XFO DENY · nosniff</td>
                  <td className="py-3">Protects visitors from protocol downgrade, framing, and script injection.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Security Disclosure</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">/.well-known/security.txt</td>
                  <td className="py-3">Official RFC 9116 vulnerability reporting path (`admin@karviontechnologies.in`).</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">REST API &amp; Gateway Conventions</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Scoped bearer tokens, JSON schema validation, sliding-window rate limits, and idempotent webhook retries.
              </p>
              <Link href="/services/api-development/" className="inline-block text-xs text-[#89AACC] hover:underline">
                API Development Services →
              </Link>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">Security &amp; Responsible Disclosure</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Strict CSP, HSTS, SSRF protections, and written authorization governance for security audits.
              </p>
              <Link href="/security-center/" className="inline-block text-xs text-[#89AACC] hover:underline">
                Security Knowledge Centre →
              </Link>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">Developer Utilities &amp; Support</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Browser-native security header inspectors, DNS tools, SEO validators, and engineering support channels.
              </p>
              <Link href="/free-tools/" className="inline-block text-xs text-[#89AACC] hover:underline">
                Open Free Dev Tools →
              </Link>
            </div>
          </div>
        </section>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">HTTP Security Headers Baseline</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light mt-1 leading-relaxed">
              Every web platform and reverse-proxy deployment built by Karvion Technologies enforces defense-in-depth HTTP response headers at the edge and application layers.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 pr-4">Header</th>
                  <th className="py-2.5 pr-4">Recommended Policy</th>
                  <th className="py-2.5">Risk Mitigated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Strict-Transport-Security</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">max-age=63072000; includeSubDomains; preload</td>
                  <td className="py-3">Prevents TLS downgrade and cookie stripping attacks on HTTPS origins.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Content-Security-Policy</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">default-src &apos;self&apos;; object-src &apos;none&apos;; frame-ancestors &apos;none&apos;</td>
                  <td className="py-3">Restricts script execution, outbound connect targets, and clickjacking embeds.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">X-Content-Type-Options</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">nosniff</td>
                  <td className="py-3">Stops browsers from MIME-sniffing uploaded assets into executable scripts.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Referrer-Policy</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">strict-origin-when-cross-origin</td>
                  <td className="py-3">Protects internal query paths and tokens when navigating to external domains.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono-tech text-[#89AACC]">Permissions-Policy</td>
                  <td className="py-3 pr-4 font-mono-tech text-neutral-200">camera=(), microphone=(), geolocation=()</td>
                  <td className="py-3">Disables unused browser hardware APIs by default across the origin.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-base font-semibold text-white">Authentication &amp; Rate-Limiting Standards</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Privileged sessions use salted <code className="text-[#89AACC]">bcrypt</code> password hashing and <code className="text-[#89AACC]">HttpOnly</code>, <code className="text-[#89AACC]">Secure</code>, <code className="text-[#89AACC]">SameSite=Lax</code> cookies. Public APIs and form endpoints enforce sliding-window rate limits, strict Zod payload schemas, and constant-time HMAC verification for incoming webhooks.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-base font-semibold text-white">VPS Isolation &amp; Backup Verification</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Database engines (PostgreSQL, MongoDB, Redis) bind strictly to private Docker bridge networks or <code className="text-[#89AACC]">127.0.0.1</code>—never public host ports. Daily automated dumps are encrypted off-site with Restic and verified periodically via test restores in staging containers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium">
            <Link href="/guides/" className="text-[#89AACC] hover:underline">
              Explore Implementation Guides →
            </Link>
            <Link href="/knowledge-base/" className="text-neutral-300 hover:text-white">
              Client Knowledge Base →
            </Link>
            <Link href="/glossary/" className="text-neutral-300 hover:text-white">
              Engineering Glossary →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
