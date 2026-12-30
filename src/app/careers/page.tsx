import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Careers & Engineering Roles | Karvion Technologies",
  description:
    "Explore engineering, cybersecurity, and product collaboration opportunities at Karvion Technologies.",
  path: "/careers/",
});

const TRACKS = [
  {
    title: "Full-Stack TypeScript & Backend Engineers",
    detail:
      "Architecting Next.js App Router platforms, REST/JSON API gateways, PostgreSQL/MongoDB schemas, and multi-tenant SaaS applications with clean automated tests.",
  },
  {
    title: "Authorized AppSec & Security Researchers",
    detail:
      "Executing manual web and API assessments aligned with OWASP WSTG/API Top 10 strictly under signed client authorization and reproducible remediation reporting.",
  },
  {
    title: "Linux VPS, Docker & DevOps Specialists",
    detail:
      "Managing hardened Ubuntu/Debian servers, Nginx TLS reverse proxies, private container networks, automated security patching, and encrypted off-site backups.",
  },
  {
    title: "Applied AI & RAG Automation Engineers",
    detail:
      "Building Python/FastAPI document ingestion pipelines, pgvector retrieval layers, and tool-calling agents integrated cleanly with business CRMs.",
  },
];

export default function CareersPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Careers & Talent"
        title="Build with"
        accentTitle="Karvion"
        description="We welcome inquiries from disciplined full-stack developers, security researchers, AI engineers, and DevOps specialists."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers/" },
        ]}
      />
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <MotionReveal>
          <div className="liquid-glass rounded-2xl p-7 sm:p-8 border border-white/10 space-y-4">
            <div className="text-[11px] font-medium uppercase tracking-wider text-sky-300 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" /> Open Collaboration &amp; Applications
            </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Engineering Culture &amp; Standards</h2>
          <p className="text-sm text-neutral-300 font-light leading-relaxed">
            Karvion Technologies engages specialists across TypeScript/Next.js, Python/FastAPI, PostgreSQL, Linux/Docker, and authorized security assessment workflows. We prioritize clean architecture, strict ethical boundaries, reproducible engineering documentation, and calm execution over hype.
          </p>
          <p className="text-sm text-neutral-300 font-light leading-relaxed">
            To introduce your work, send your portfolio, GitHub profile, security write-ups, or CV directly to{" "}
            <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] underline">
              admin@karviontechnologies.in
            </a>{" "}
            or submit an introduction through our contact portal.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/contact/" className="inline-flex px-6 py-3 rounded-full accent-gradient text-black font-semibold text-xs">
              Submit Profile / Inquiry
            </Link>
            <Link href="/about/" className="inline-flex px-5 py-3 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]">
              About Karvion Technologies
            </Link>
          </div>
          </div>
        </MotionReveal>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Core Engineering Disciplines</h2>
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {TRACKS.map((t) => (
              <StaggerItem key={t.title}>
                <div className="liquid-glass kinetic-card rounded-2xl p-6 border border-white/10 space-y-2 h-full">
                  <h3 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{t.title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">{t.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <span className="text-neutral-300 leading-relaxed">
            Explore our engineering divisions, stack matrix, and working principles before reaching out.
          </span>
          <div className="flex flex-wrap gap-x-4 gap-y-2 shrink-0">
            <Link href="/technologies/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline whitespace-nowrap">
              Technology Stack <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <Link href="/mission-vision/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline whitespace-nowrap">
              Mission &amp; Governance <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
