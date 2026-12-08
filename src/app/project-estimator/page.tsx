import { PageHeader } from "@/components/PageHeader";
import { ProjectEstimatorClient } from "@/components/ProjectEstimatorClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Smart Project Cost Estimator | Karvion Technologies",
  description:
    "Calculate an indicative planning range for websites, mobile apps, SaaS platforms, AI systems, APIs, and security assessments.",
  path: "/project-estimator/",
});

export default function ProjectEstimatorPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// INDICATIVE COST ESTIMATOR"
        title="Smart scope"
        accentTitle="estimator"
        description="Estimate rough engineering scope ranges before requesting an official milestone quotation."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Project Estimator", path: "/project-estimator/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10">
        <ProjectEstimatorClient />
      </div>
    </div>
  );
}
