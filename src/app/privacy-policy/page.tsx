import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy & Data Protection | Karvion Technologies",
  description: "How Karvion Technologies collects, protects, and retains business enquiry, support, and newsletter information.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// LEGAL & PRIVACY"
        title="Privacy"
        accentTitle="policy"
        description="Effective Date: December 2026 · Karvion Technologies (https://www.karviontechnologies.in/)"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 space-y-6 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 border border-white/10 space-y-4">
          <h2 className="text-xl font-display italic text-white">1. Information We Collect</h2>
          <p>
            When you submit an enquiry, quotation request, consultation form, support ticket, or newsletter signup, we collect only the details you voluntarily provide—such as your name, business email, organization, phone number, project requirements, and uploaded scope documents.
          </p>
          <h2 className="text-xl font-display italic text-white">2. How We Use Data</h2>
          <p>
            Submitted information is used solely to evaluate project scope, respond to enquiries, issue proposals, provide technical support, and deliver requested engineering updates. We never sell or rent client contact data to third parties.
          </p>
          <h2 className="text-xl font-display italic text-white">3. Security &amp; Retention</h2>
          <p>
            Submissions are transmitted over HTTPS, stored with access controls, and retained only as long as necessary for business communication, contractual obligations, or legal compliance.
          </p>
          <h2 className="text-xl font-display italic text-white">4. Your Rights &amp; Contact</h2>
          <p>
            To request access, correction, or deletion of your enquiry or support records, email{" "}
            <span className="text-[#89AACC]">admin@karviontechnologies.in</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
