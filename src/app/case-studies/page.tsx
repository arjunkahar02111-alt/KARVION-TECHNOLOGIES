import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getAllProjects } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Case Studies | Architecture & Engineering Breakdowns | Karvion Technologies",
  description:
    "Detailed technical case studies covering problem statements, architectural decisions, security controls, and deployment stacks.",
  path: "/case-studies/",
});

export default function CaseStudiesPage() {
  const projects = getAllProjects();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// TECHNICAL CASE STUDIES"
        title="Case"
        accentTitle="studies"
        description="In-depth architecture breakdowns showing how Karvion Technologies approaches security, scalability, and reliability."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Case Studies", path: "/case-studies/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-6">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}/`}
            className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 hover:border-white/25 transition-all grid grid-cols-1 md:grid-cols-12 gap-6 items-center group"
          >
            <div className="md:col-span-4 rounded-2xl overflow-hidden bg-[#0c0e12] h-44">
              <img
                src={p.imageUrl}
                alt={`${p.title} architecture diagram`}
                width={800}
                height={450}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-8 space-y-2">
              <div className="text-[11px] font-mono-tech uppercase text-[#89AACC]">
                {p.category} · {p.designation}
              </div>
              <h2 className="text-2xl font-display italic text-white group-hover:text-[#89AACC] transition-colors">
                {p.title}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{p.problemStatement}</p>
              <div className="pt-2 inline-flex items-center gap-1.5 text-xs text-[#89AACC]">
                Read Full Case Study <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
