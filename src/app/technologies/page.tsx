import Link from "next/link";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { VPS_CLOUD_SKILLS } from "@/data/company";
import { SERVICE_DIVISIONS } from "@/data/services";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Technologies & Engineering Stack | Karvion Technologies",
  description:
    "Explore the modern frameworks, programming languages, databases, AI APIs, VPS/cloud platforms, and security tooling used by Karvion Technologies.",
  path: "/technologies/",
});

export default function TechnologiesPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Technology Matrix"
        title="Modern"
        accentTitle="technologies"
        description="Languages, frameworks, databases, AI ecosystems, VPS/cloud infrastructure, and security tooling selected to match each project's requirements."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Technologies", path: "/technologies/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white">VPS, Cloud &amp; Server Security Capabilities</h2>
            <Link href="/vps-cloud/" className="text-xs font-medium text-sky-300 hover:underline">
              Open Interactive VPS Hub →
            </Link>
          </div>
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VPS_CLOUD_SKILLS.map((sk) => (
              <StaggerItem key={sk.name}>
                <div className="liquid-glass kinetic-card rounded-2xl p-5 border border-white/10 space-y-2.5 h-full">
                  <div className="flex items-center justify-between text-xs font-medium text-sky-300">
                    <span>{sk.category}</span>
                    <span className="text-[11px] text-slate-400">Core Stack</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{sk.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{sk.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        <MotionReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICE_DIVISIONS.map((div) => (
              <div key={div.slug} className="liquid-glass kinetic-card rounded-2xl p-6 border border-white/10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-xl font-semibold tracking-tight text-white">{div.title}</h2>
                  <Link href={`/services/${div.slug}/`} className="text-xs font-medium text-sky-300 hover:underline shrink-0">
                    Service →
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {div.technologies.map((tech) => (
                    <span key={tech} className="marquee-chip px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </MotionReveal>
      </div>
    </div>
  );
}
