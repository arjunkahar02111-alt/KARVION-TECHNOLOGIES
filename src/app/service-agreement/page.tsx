import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Service Agreement & Security Authorization | Karvion Technologies",
  description: "Scope, NDA, and mandatory written authorization policies for software engineering, penetration testing, and reverse engineering.",
  path: "/service-agreement/",
});

export default function ServiceAgreementPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// GOVERNANCE & AUTHORIZATION"
        title="Service"
        accentTitle="agreement"
        description="Clear commercial governance, confidentiality, and written authorization standards."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Service Agreement", path: "/service-agreement/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 border border-white/10 space-y-4">
          <h2 className="text-xl font-display italic text-white">1. Statement of Work &amp; Confidentiality</h2>
          <p>
            All client engagements are governed by an explicit Statement of Work (SoW) defining deliverables, timelines, acceptance criteria, and confidentiality / NDA protections.
          </p>
          <h2 className="text-xl font-display italic text-white">2. Mandatory Security &amp; Reverse Engineering Authorization</h2>
          <p>
            Before Karvion Technologies initiates any penetration test, vulnerability scan, network audit, or reverse engineering analysis, the client must execute written authorization confirming asset ownership or legal authority, target scope boundaries, and rules of engagement.
          </p>
        </div>
      </div>
    </div>
  );
}
