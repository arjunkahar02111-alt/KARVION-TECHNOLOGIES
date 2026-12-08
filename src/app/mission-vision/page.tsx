import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Our Mission, Vision & Values | Karvion Technologies",
  description:
    "Discover Karvion Technologies' mission, global technology vision, and core engineering principles: security first, transparency, reliability, and responsible engineering.",
  path: "/mission-vision/",
});

export default function MissionVisionPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// MISSION & VISION"
        title="Purpose-driven"
        accentTitle="engineering"
        description="Building long-term international partnerships grounded in security, transparency, and reliable software craftsmanship."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Mission & Vision", path: "/mission-vision/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="liquid-glass rounded-3xl p-8 border border-white/10">
            <span className="text-xs font-mono-tech uppercase text-[#89AACC]">Our Mission</span>
            <h2 className="text-3xl font-display italic text-white mt-2 mb-4">Empowering through technology</h2>
            <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
          </div>
          <div className="liquid-glass rounded-3xl p-8 border border-white/10">
            <span className="text-xs font-mono-tech uppercase text-[#89AACC]">Our Vision</span>
            <h2 className="text-3xl font-display italic text-white mt-2 mb-4">Trusted global partner</h2>
            <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPANY_ABOUT.coreValues.map((v) => (
            <div key={v.title} className="liquid-glass rounded-2xl p-5 border border-white/10">
              <h3 className="text-base font-semibold text-white mb-1.5">{v.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{v.detail}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link href="/contact/" className="inline-flex px-7 py-3.5 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm">
            Discuss Your Requirements
          </Link>
        </div>
      </div>
    </div>
  );
}
