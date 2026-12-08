import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Partnerships & Agency Collaboration | Karvion Technologies",
  description:
    "Partner with Karvion Technologies for white-label software engineering, cybersecurity assessments, API infrastructure, and dedicated development.",
  path: "/partnerships/",
});

export default function PartnershipsPage() {
  const cfg = getSiteConfig();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// STRATEGIC PARTNERSHIPS"
        title="Collaborate"
        accentTitle="globally"
        description="We partner with digital agencies, consultancies, and technology businesses seeking a reliable engineering and security partner."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Partnerships", path: "/partnerships/" },
        ]}
      />
      <div className="max-w-3xl mx-auto px-6 md:px-12 pt-12">
        <EnquiryForm
          defaultKind="Partnership"
          defaultService="Digital Consulting & Technical Services"
          budgetTiers={cfg.budgetTiers}
          servicesList={SERVICE_DIVISIONS.map((d) => d.title)}
        />
      </div>
    </div>
  );
}
