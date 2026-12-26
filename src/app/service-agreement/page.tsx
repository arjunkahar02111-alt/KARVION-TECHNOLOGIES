import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Service Agreement & Security Policy | Karvion Technologies",
  description: "Scope, NDA, IP transfer, and mandatory written authorization policies for software engineering, penetration testing, and reverse engineering.",
  path: "/service-agreement/",
});

export default function ServiceAgreementPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Governance & Authorization"
        title="Service"
        accentTitle="agreement"
        description="Clear commercial governance, confidentiality, intellectual property ownership, and written authorization standards."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Service Agreement", path: "/service-agreement/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 sm:p-8 border border-white/10 space-y-5">
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">1. Statement of Work &amp; Mutual Confidentiality</h2>
            <p>
              All client engagements delivered by <strong className="text-white">KARVION TECHNOLOGIES</strong> are governed by an explicit Statement of Work (SoW) defining technical scope, milestone deliverables, timelines, acceptance criteria, and mutual Non-Disclosure Agreement (NDA) protections.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">2. Mandatory Security &amp; Reverse Engineering Authorization</h2>
            <p>
              Before Karvion Technologies initiates any penetration test, vulnerability assessment, network audit, or reverse engineering analysis, the client must execute written authorization confirming asset ownership or lawful authority, explicit in-scope URLs/IPs/binaries, testing windows, and Rules of Engagement (RoE). We strictly prohibit unauthorized access, DRM circumvention, or out-of-scope testing.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">3. Intellectual Property &amp; Source Code Handover</h2>
            <p>
              Upon completion and settlement of applicable project milestones, custom-developed application source code, database schemas, and deployment documentation created specifically for the client are transferred to the client in accordance with the executed Statement of Work, with zero artificial lock-in.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">4. Support, Remediation &amp; Governance Contacts</h2>
            <p>
              Visit our{" "}
              <Link href="/trust-center/" className="text-[#89AACC] underline hover:text-white">
                Trust Center
              </Link>{" "}
              or{" "}
              <Link href="/security-center/" className="text-[#89AACC] underline hover:text-white">
                Security Knowledge Centre
              </Link>{" "}
              for defensive standards, or contact{" "}
              <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] underline hover:text-white">
                admin@karviontechnologies.in
              </a>{" "}
              for contract and NDA onboarding.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
