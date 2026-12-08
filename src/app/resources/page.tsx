import { PageHeader } from "@/components/PageHeader";
import { ResourcesClient } from "@/components/ResourcesClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Developer Resources, Templates & Checklists | Karvion Technologies",
  description:
    "Download open-source Nginx, Docker Compose, Next.js validation snippets, and Linux hardening checklists provided under clear MIT/CC terms.",
  path: "/resources/",
});

export default function ResourcesPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// DEVELOPER RESOURCES"
        title="Free code &"
        accentTitle="templates"
        description="Reusable infrastructure configs, starter snippets, and security checklists with clear open licensing."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10">
        <ResourcesClient />
      </div>
    </div>
  );
}
