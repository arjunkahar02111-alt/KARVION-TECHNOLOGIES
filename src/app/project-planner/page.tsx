import { PageHeader } from "@/components/PageHeader";
import { ProjectPlannerClient } from "@/components/ProjectPlannerClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Interactive Business Project Planner | Karvion Technologies",
  description:
    "Plan your software, web, mobile, AI, API, or security project interactively, download a structured Markdown brief, and request a proposal.",
  path: "/project-planner/",
});

export default function ProjectPlannerPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// INTERACTIVE PROJECT PLANNER"
        title="Build your"
        accentTitle="project brief"
        description="Define scope, target platforms, features, and timelines to download a structured brief or send it directly to our engineering team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Project Planner", path: "/project-planner/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10">
        <ProjectPlannerClient />
      </div>
    </div>
  );
}
