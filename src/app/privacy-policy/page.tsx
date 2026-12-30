import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy & Data Protection | Karvion Technologies",
  description: "How Karvion Technologies collects, protects, and retains business enquiry, support, newsletter, cookie, and Google AdSense advertising data.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Legal & Privacy"
        title="Privacy"
        accentTitle="policy"
        description="Effective Date: December 2026 · KARVION TECHNOLOGIES (https://www.karviontechnologies.in/)"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 space-y-6 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-2xl p-7 sm:p-8 border border-white/10 space-y-5">
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">1. Data Controller &amp; Scope</h2>
            <p>
              This Privacy Policy describes how <strong className="text-white">KARVION TECHNOLOGIES</strong> (&ldquo;Karvion Technologies&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) collects, uses, stores, and protects personal and technical information across <span className="text-white">https://www.karviontechnologies.in/</span>. By using this website or submitting project, support, or newsletter forms, you acknowledge the practices described below.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">2. Information We Collect</h2>
            <p>
              When you submit an enquiry, quotation request, consultation form, support ticket, enquiry status check, or newsletter signup, we collect only the details you voluntarily provide—such as your name, business email, organization, country, phone number, project requirements, and uploaded scope documents.
            </p>
            <p>
              We also collect minimal technical telemetry required for security, abuse prevention, and optional first-party analytics (such as page paths, device category, referrer, and rate-limiting IP hashes). We never sell, rent, or trade client contact details or uploaded documents to third-party data brokers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">3. Google AdSense &amp; Third-Party Advertising Cookies</h2>
            <p>
              We use <strong className="text-white">Google AdSense</strong> to display advertising on eligible public pages. Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to this website or other websites on the Internet.
            </p>
            <p>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to visitors based on their visits to our site and/or other sites across the Internet. These third-party cookies do not give Google or advertisers access to private enquiry submissions, project tracking lookups, or support ticket data.
            </p>
            <p>
              Visitors may opt out of personalized advertising at any time by visiting{" "}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#89AACC] underline hover:text-white"
              >
                Google Ads Settings
              </a>
              , or by opting out of a third-party vendor&apos;s use of cookies for personalized advertising at{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#89AACC] underline hover:text-white"
              >
                www.aboutads.info
              </a>
              . You can also manage browser-level cookie controls as detailed in our{" "}
              <Link href="/cookie-policy/" className="text-[#89AACC] underline hover:text-white">
                Cookie Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">4. How We Use Information</h2>
            <p>
              Submitted business information is used strictly to evaluate project scope, respond to enquiries, prepare proposals and Statements of Work, verify support ticket and enquiry status lookups, provide technical support, send double-opt-in engineering newsletters, and protect our infrastructure against automated abuse.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">5. Security, Encryption &amp; Retention</h2>
            <p>
              All traffic is protected via HTTPS/TLS with HSTS and strict Content Security Policy headers. Authentication sessions use salted cryptographic password hashing and <code className="text-neutral-200">HttpOnly</code>, <code className="text-neutral-200">Secure</code>, <code className="text-neutral-200">SameSite=Lax</code> cookies. Records are retained only as long as required for active client support, contractual obligations, or statutory compliance.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">6. Your Privacy Rights &amp; Contact</h2>
            <p>
              Depending on your jurisdiction (including India DPDP, GDPR, or CCPA/CPRA), you may request access, correction, export, or deletion of personal records held by us, or withdraw newsletter consent at any time. To exercise these rights or ask privacy questions, email{" "}
              <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] underline hover:text-white">
                admin@karviontechnologies.in
              </a>{" "}
              or submit a request through our{" "}
              <Link href="/contact/" className="text-[#89AACC] underline hover:text-white">
                Contact Portal
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
