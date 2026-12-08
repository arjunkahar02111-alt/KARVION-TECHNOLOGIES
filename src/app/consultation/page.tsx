import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Book a Technical Consultation | Karvion Technologies",
  description:
    "Schedule a technical consultation with Karvion Technologies for software architecture, AI integration, API design, or cybersecurity posture planning.",
  path: "/consultation/",
});

export default function ConsultationPage() {
  const cfg = getSiteConfig();
  const servicesList = SERVICE_DIVISIONS.map((d) => d.title);

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// TECHNICAL CONSULTATION"
        title="Schedule a"
        accentTitle="consultation"
        description="Discuss software architecture, stack selection, cloud migration, or authorized security testing directly with our engineering team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Consultation", path: "/consultation/" },
        ]}
      />
      <div className="max-w-3xl mx-auto px-6 md:px-12 pt-12">
        <EnquiryForm
          defaultKind="Consultation"
          defaultService="Digital Consulting & Technical Services"
          budgetTiers={cfg.budgetTiers}
          servicesList={servicesList}
        />
      </div>
    </div>
  );
}
