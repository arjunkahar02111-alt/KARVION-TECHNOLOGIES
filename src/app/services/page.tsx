import { PageHeader } from "@/components/PageHeader";
import { ServicesDirectoryClient } from "@/components/ServicesDirectoryClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllServices } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Services Directory | 14 Technology & Security Divisions | Karvion Technologies",
  description:
    "Explore Karvion Technologies' 14 engineering & cybersecurity divisions: authorized penetration testing, custom software, SaaS, AI/LLM, APIs, cloud/DevOps, mobile apps, and reverse engineering.",
  path: "/services/",
});

export default function ServicesDirectoryPage() {
  const allServices = getAllServices();

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// COMPLETE SERVICES DIRECTORY"
        title="Technology"
        accentTitle="services"
        description="Fourteen specialized engineering and cybersecurity divisions built to take projects from scoping and architecture through hardened deployment."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
        ]}
      />
      <ServicesDirectoryClient divisions={SERVICE_DIVISIONS} services={allServices} />
    </div>
  );
}
