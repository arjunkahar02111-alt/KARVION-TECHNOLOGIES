import Link from "next/link";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";
import { getAllProjects } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Projects & Engineering Showcase | Karvion Technologies",
  description:
    "Explore verified engineering builds and architectures across API management, Telegram bots, AI RAG pipelines, Ubuntu VPS DevOps, and web platforms.",
  path: "/projects/",
});

export default async function ProjectsPage() {
  await ensurePublicCmsHydrated();
  const projects = getAllProjects();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Project Showcase"
        title="Engineering"
        accentTitle="builds"
        description="Verified internal R&D architectures and engineering builds across APIs, AI systems, automation, and cloud infrastructure."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects/" },
        ]}
      />
      <StaggerGrid className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <StaggerItem key={p.slug}>
            <SpotlightTiltCard maxTilt={4} className="h-full">
              <Link
                href={`/projects/${p.slug}/`}
                className="liquid-glass card-elevate rounded-2xl overflow-hidden border border-white/10 flex flex-col group h-full"
              >
                <div className="h-48 w-full bg-[#0d1016] overflow-hidden relative">
                  <img
                    src={p.imageUrl}
                    alt={`${p.title} architecture diagram`}
                    width={800}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono-tech uppercase text-neutral-200">
                    {p.status}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] mb-1">
                      {p.category} · {p.designation}
                    </div>
                    <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-[#a8c6e5] transition-colors">{p.title}</h2>
                    <p className="text-xs text-neutral-300 leading-relaxed mb-4">{p.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.technologies.map((t) => (
                      <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </SpotlightTiltCard>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </div>
  );
}
