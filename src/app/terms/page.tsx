import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms and Conditions | Karvion Technologies",
  description: "Terms governing use of the Karvion Technologies website, technical publications, and project engagements.",
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// LEGAL"
        title="Terms &"
        accentTitle="conditions"
        description="Effective Date: December 2026 · Karvion Technologies"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 border border-white/10 space-y-4">
          <h2 className="text-xl font-display italic text-white">1. Website Use &amp; Acceptable Conduct</h2>
          <p>
            By accessing https://www.karviontechnologies.in/, you agree not to conduct unauthorized automated scraping, denial-of-service attempts, or unauthorized penetration testing against our infrastructure without prior written authorization.
          </p>
          <h2 className="text-xl font-display italic text-white">2. Proposals &amp; Project Agreements</h2>
          <p>
            Website descriptions and initial discussions do not constitute a binding contract until a formal Statement of Work (SoW), quotation, or Service Agreement is mutually executed.
          </p>
          <h2 className="text-xl font-display italic text-white">3. Intellectual Property</h2>
          <p>
            All original brand assets, documentation, and site content belong to Karvion Technologies. Client project IP ownership is governed by each signed Statement of Work.
          </p>
        </div>
      </div>
    </div>
  );
}
