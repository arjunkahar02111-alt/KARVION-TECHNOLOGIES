import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { BlogReadingProgress } from "@/components/BlogArticleEnhancements";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCaseStudyInteractive } from "@/components/ProjectCaseStudyInteractive";
import { SectionJumpBar } from "@/components/SectionJumpBar";
import { getProjectBySlug } from "@/lib/db";
import { contactHref } from "@/lib/links";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, techArticleJsonLd } from "@/lib/seo";

export const revalidate = 3600;

function trimSeo(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function diagramAlt(title: string): string {
  return /architecture/i.test(title) ? `${title} diagram` : `${title} architecture diagram`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const proj = getProjectBySlug(slug);
  if (!proj || !proj.isPublished) {
    return buildMetadata({ title: "Project Not Found", description: "", path: `/projects/${slug}/`, noindex: true });
  }
  const suffix = " | Karvion";
  const maxTitleLen = 60 - suffix.length;
  const shortTitle = trimSeo(proj.title, maxTitleLen);
  return buildMetadata({
    title: `${shortTitle}${suffix}`,
    description: trimSeo(proj.description, 155),
    path: `/projects/${proj.slug}/`,
    image: proj.imageUrl,
    imageAlt: diagramAlt(proj.title),
  });
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const proj = getProjectBySlug(slug);
  if (!proj || !proj.isPublished) notFound();

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <BlogReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            techArticleJsonLd({
              title: proj.title,
              description: proj.description,
              path: `/projects/${proj.slug}/`,
              imageUrl: proj.imageUrl,
              ...(proj.completionDate ? { datePublished: proj.completionDate } : {}),
            })
          ),
        }}
      />
      <PageHeader
        eyebrow={`${proj.category} · ${proj.designation}`}
        title={proj.title}
        description={proj.subtitle}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects/" },
          { name: proj.title, path: `/projects/${proj.slug}/` },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <SectionJumpBar
          sections={[
            { id: "project-blueprint", label: "Interactive Blueprint" },
            { id: "project-case-study", label: "Problem & Solution" },
            { id: "project-stack", label: "Features & Stack" },
          ]}
        />

        <div className="liquid-glass rounded-2xl overflow-hidden border border-white/10">
          <img
            src={proj.imageUrl.startsWith("/images/projects/") ? `${proj.imageUrl}?v=2` : proj.imageUrl}
            alt={diagramAlt(proj.title)}
            width={1200}
            height={675}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full max-h-[380px] object-cover bg-[#0c0e12]"
          />
        </div>

        <div id="project-blueprint" className="scroll-mt-32">
          <ProjectCaseStudyInteractive project={proj} />
        </div>

        <div id="project-case-study" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
              {(proj.clientName || proj.completionDate) ? (
                <div className="flex flex-wrap gap-4 text-xs font-medium text-[#89AACC] pb-2 border-b border-white/10">
                  {proj.clientName ? <span>Client: {proj.clientName}</span> : null}
                  {proj.completionDate ? <span>Completed: {proj.completionDate}</span> : null}
                </div>
              ) : null}
              <h2 className="text-2xl font-semibold tracking-tight text-white">Problem Statement</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{proj.problemStatement}</p>
              <h2 className="text-2xl font-semibold tracking-tight text-white pt-2">Engineered Solution</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{proj.solutionProvided}</p>
              {proj.resultsSummary ? (
                <>
                  <h2 className="text-2xl font-semibold tracking-tight text-white pt-2">Measured Outcomes &amp; Results</h2>
                  <p className="text-sm text-emerald-200/90 font-light leading-relaxed">{proj.resultsSummary}</p>
                </>
              ) : null}
            </div>

            {Array.isArray(proj.screenshots) && proj.screenshots.length > 0 ? (
              <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
                <h2 className="text-xl font-semibold text-white">Project Screenshots</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {proj.screenshots.map((shotUrl, idx) => (
                    <div key={`${shotUrl}-${idx}`} className="rounded-xl overflow-hidden border border-white/10 bg-[#0c0e12]">
                      <img
                        src={shotUrl}
                        alt={`${proj.title} screenshot ${idx + 1}`}
                        width={800}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {proj.caseStudySections.map((sec) => (
              <div key={sec.heading} className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10">
                <h2 className="text-xl font-semibold text-white mb-2">{sec.heading}</h2>
                <p className="text-sm text-neutral-300 font-light leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>

          <div id="project-stack" className="scroll-mt-32 lg:col-span-4 space-y-6">
            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">Key Features</div>
              <ul className="space-y-2">
                {proj.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">Technologies</div>
              <div className="flex flex-wrap gap-2">
                {proj.technologies.map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-200">
                    {t}
                  </span>
                ))}
              </div>
              {proj.liveUrl ? (
                <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="block pt-2 text-xs text-[#89AACC] hover:underline">
                  Live Demonstration →
                </a>
              ) : null}
              {proj.githubUrl ? (
                <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="block text-xs text-[#89AACC] hover:underline">
                  Public Repository →
                </a>
              ) : null}
            </div>

            <div className="liquid-glass-strong rounded-2xl p-6 border border-white/20 space-y-3">
              <h3 className="text-lg font-semibold tracking-tight text-white">Need a similar architecture?</h3>
              <Link
                href={contactHref({ service: proj.category })}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-full accent-gradient text-black font-semibold text-xs"
              >
                Discuss Similar Project <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
