import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { getAllProjects } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Technical Case Studies | Karvion Technologies",
  description:
    "Detailed technical case studies covering problem statements, architectural decisions, security controls, and deployment stacks.",
  path: "/case-studies/",
});

export default function CaseStudiesPage() {
  const projects = getAllProjects();
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Technical Case Studies"
        title="Case"
        accentTitle="studies"
        description="In-depth architecture breakdowns showing how Karvion Technologies approaches security, scalability, and reliability."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Case Studies", path: "/case-studies/" },
        ]}
      />
      <StaggerGrid className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-6">
        {projects.map((p) => (
          <StaggerItem key={p.slug}>
            <Link
              href={`/projects/${p.slug}/`}
              className="liquid-glass card-elevate rounded-2xl p-6 sm:p-7 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center group"
            >
            <div className="md:col-span-4 rounded-xl overflow-hidden bg-[#0c0e12] h-44 border border-white/10">
              <img
                src={p.imageUrl.startsWith("/images/projects/") ? `${p.imageUrl}?v=2` : p.imageUrl}
                alt={`${p.title} architecture diagram`}
                width={800}
                height={450}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="md:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#89AACC]">
                  {p.category} · {p.designation}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-neutral-300">
                  {p.status}
                </span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white group-hover:text-[#89AACC] transition-colors">
                {p.title}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="p-3 rounded-xl bg-white/[0.025] border border-white/10">
                  <span className="block font-medium text-neutral-400 mb-0.5">Problem &amp; Context</span>
                  <p className="text-neutral-300 line-clamp-3">{p.problemStatement}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.025] border border-white/10">
                  <span className="block font-medium text-neutral-400 mb-0.5">Architecture Approach</span>
                  <p className="text-neutral-300 line-clamp-3">{p.solutionProvided}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {p.technologies.slice(0, 4).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-neutral-300">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#89AACC]">
                  Read Full Case Study <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </div>
  );
}
