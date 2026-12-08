import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Refund & Cancellation Policy | Karvion Technologies",
  description: "Commercial cancellation and milestone refund terms for Karvion Technologies software and consulting engagements.",
  path: "/refund-policy/",
});

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// COMMERCIAL TERMS"
        title="Refund &"
        accentTitle="cancellation"
        description="Milestone-based cancellation and refund principles for custom engineering and retainer services."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Refund Policy", path: "/refund-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 border border-white/10 space-y-4">
          <h2 className="text-xl font-display italic text-white">1. Milestone-Based Engagements</h2>
          <p>
            Fixed-price software and consulting engagements are billed by defined milestones. Work completed and delivered up to the date of written cancellation is billable; unstarted future milestones are not billed or are refunded if prepaid.
          </p>
          <h2 className="text-xl font-display italic text-white">2. Monthly Retainers</h2>
          <p>
            Retainers may be cancelled prior to the next billing cycle in accordance with the notice period specified in the active service agreement. Contact <span className="text-[#89AACC]">admin@karviontechnologies.in</span> for billing questions.
          </p>
        </div>
      </div>
    </div>
  );
}
