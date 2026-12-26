import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms and Conditions | Karvion Technologies",
  description: "Terms governing use of the Karvion Technologies website, technical publications, free developer utilities, and project engagements.",
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Legal"
        title="Terms &"
        accentTitle="conditions"
        description="Effective Date: December 2026 · KARVION TECHNOLOGIES"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 sm:p-8 border border-white/10 space-y-5">
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">1. Website Use &amp; Acceptable Conduct</h2>
            <p>
              By accessing <span className="text-white">https://www.karviontechnologies.in/</span>, you agree to use our publications, free developer utilities, and enquiry workflows lawfully. You must not perform unauthorized automated scraping, denial-of-service probes, or security testing against Karvion Technologies infrastructure without explicit prior written authorization.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">2. Educational Articles &amp; Free Utilities</h2>
            <p>
              All engineering guides, security checklists, cost estimators, and browser-based developer tools are provided for legitimate educational, diagnostic, and planning purposes. Security assessment tooling and diagnostics must only be applied to domains and systems you own or have written permission to inspect.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">3. Proposals &amp; Project Agreements</h2>
            <p>
              Website descriptions, indicative estimator ranges, and initial scoping discussions do not constitute a binding contract until a formal Statement of Work (SoW), quotation, or{" "}
              <Link href="/service-agreement/" className="text-[#89AACC] underline hover:text-white">
                Service Agreement
              </Link>{" "}
              is mutually executed.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">4. Intellectual Property &amp; Third-Party Services</h2>
            <p>
              Original brand assets, UI implementations, documentation, and site articles belong to KARVION TECHNOLOGIES. Client deliverable IP ownership is governed by each signed Statement of Work. Third-party advertisements served via Google AdSense remain the responsibility of their respective advertisers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">5. Contact</h2>
            <p>
              Questions regarding these Terms may be directed to{" "}
              <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] underline hover:text-white">
                admin@karviontechnologies.in
              </a>
              . See also our{" "}
              <Link href="/privacy-policy/" className="text-[#89AACC] underline hover:text-white">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/refund-policy/" className="text-[#89AACC] underline hover:text-white">
                Refund Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
