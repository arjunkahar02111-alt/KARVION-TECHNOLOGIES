import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Refund & Cancellation Policy | Karvion Technologies",
  description: "Commercial cancellation, milestone billing, and refund terms for Karvion Technologies software, VPS, and consulting engagements.",
  path: "/refund-policy/",
});

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Commercial Terms"
        title="Refund &"
        accentTitle="cancellation"
        description="Milestone-based cancellation and refund principles for custom engineering, VPS hosting, and retainer services."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Refund Policy", path: "/refund-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 sm:p-8 border border-white/10 space-y-5">
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">1. Milestone-Based Software &amp; Consulting Engagements</h2>
            <p>
              Fixed-price custom software, API, AI, and security engagements are structured into clearly defined milestones with written acceptance criteria. Work completed, reviewed, and delivered up to the date of written cancellation notice is billable; any prepaid amounts covering unstarted future milestones are eligible for refund as set out in the governing Statement of Work.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">2. Monthly Retainers &amp; Managed VPS Services</h2>
            <p>
              Ongoing maintenance retainers and managed Linux VPS subscriptions may be cancelled prior to the next billing cycle in accordance with the notice window stated in your active service agreement. Once a billing cycle and infrastructure allocation have commenced, partial mid-month usage is non-refundable unless otherwise covered by an SLA credit.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">3. Authorized Security Assessments</h2>
            <p>
              Once written Rules of Engagement are signed and active testing windows begin, engineering allocation is committed for the scheduled assessment window. Rescheduling prior to kickoff is supported with advance written notice.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">4. Billing &amp; Refund Requests</h2>
            <p>
              For invoice clarifications or cancellation requests, email{" "}
              <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] underline hover:text-white">
                admin@karviontechnologies.in
              </a>{" "}
              with your project reference code, or review our{" "}
              <Link href="/service-agreement/" className="text-[#89AACC] underline hover:text-white">
                Service Agreement
              </Link>{" "}
              and{" "}
              <Link href="/pricing/" className="text-[#89AACC] underline hover:text-white">
                Engagement Models
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
