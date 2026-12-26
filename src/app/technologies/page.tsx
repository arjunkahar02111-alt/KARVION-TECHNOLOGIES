import Link from "next/link";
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
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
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
            <Link href="/vps-cloud/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              Open Interactive VPS Hub →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VPS_CLOUD_SKILLS.map((sk) => (
              <div key={sk.name} className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#89AACC]">
                  <span>{sk.category}</span>
                  <span>{sk.level}%</span>
                </div>
                <h3 className="text-sm font-semibold text-white">{sk.name}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{sk.detail}</p>
                <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full accent-gradient" style={{ width: `${sk.level}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICE_DIVISIONS.map((div) => (
            <div key={div.slug} className="liquid-glass rounded-3xl p-6 border border-white/10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl font-semibold tracking-tight text-white">{div.title}</h2>
                <Link href={`/services/${div.slug}/`} className="text-xs font-mono-tech text-[#89AACC] hover:underline">
                  Service →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {div.technologies.map((tech) => (
                  <span key={tech} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-200">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
