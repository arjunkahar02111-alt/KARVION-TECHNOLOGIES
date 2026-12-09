import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About Us | Karvion Technologies",
  description:
    "Learn about Karvion Technologies — our mission, engineering standards, security-first principles, and global software, AI, and cybersecurity capabilities.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// ABOUT KARVION TECHNOLOGIES"
        title="Engineering secure,"
        accentTitle="intelligent systems"
        description={COMPANY_ABOUT.intro}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="text-2xl font-display italic text-white">Who We Are</h2>
            {COMPANY_ABOUT.overviewParagraphs.map((p, i) => (
              <p key={i} className="text-sm text-neutral-300 font-light leading-relaxed">
                {p}
              </p>
            ))}
            <div className="pt-4 flex flex-wrap gap-3">
              <Link href="/services/" className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold">
                Explore Services
              </Link>
              <Link href="/company-profile/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white">
                Company Profile Brief
              </Link>
              <Link href="/contact/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white inline-flex items-center gap-1.5">
                Start a Conversation <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC] mb-2">Mission</div>
              <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
            </div>
            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC] mb-2">Vision</div>
              <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
            </div>
          </div>
        </div>

        <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10">
          <h2 className="text-2xl font-display italic text-white mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#89AACC]" /> Our Core Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMPANY_ABOUT.coreValues.map((v) => (
              <div key={v.title} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <h3 className="text-sm font-semibold text-white mb-1">{v.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{v.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
