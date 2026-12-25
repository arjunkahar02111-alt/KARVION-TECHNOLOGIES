import { PageHeader } from "@/components/PageHeader";
import { TrackEnquiryClient } from "@/components/TrackEnquiryClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Track Your Enquiry | Karvion Technologies",
  description:
    "Check the real-time review status and next steps of your Karvion Technologies project enquiry using your reference number.",
  path: "/track-enquiry/",
  noindex: true,
});

export default function TrackEnquiryPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// ENQUIRY STATUS TRACKER"
        title="Track your"
        accentTitle="enquiry"
        description="Verify your reference number and submission email to inspect current review progress and next steps."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact/" },
          { name: "Track Enquiry", path: "/track-enquiry/" },
        ]}
      />
      <div className="max-w-[1060px] mx-auto px-6 md:px-12 pt-10">
        <TrackEnquiryClient />
      </div>
    </div>
  );
}
