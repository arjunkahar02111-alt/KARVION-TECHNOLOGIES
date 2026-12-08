import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { WHY_CHOOSE_POINTS } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Why Choose Karvion Technologies | Engineering Principles",
  description:
    "Discover why startups, agencies, and businesses choose Karvion Technologies for customized software, security-first engineering, and flexible engagement models.",
  path: "/why-choose-us/",
});

export default function WhyChooseUsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// WORKING PRINCIPLES"
        title="Why choose"
        accentTitle="Karvion"
        description="Honest engineering execution focused on maintainability, security, and practical business outcomes."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Why Choose Us", path: "/why-choose-us/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {WHY_CHOOSE_POINTS.map((p) => (
          <div key={p.title} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-[#89AACC]" />
            <h2 className="text-lg font-semibold text-white">{p.title}</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{p.description}</p>
          </div>
        ))}
      </div>
      <div className="text-center pt-10">
        <Link href="/contact/" className="inline-flex px-7 py-3.5 rounded-full bg-white text-black font-semibold text-sm">
          Request a Project Quote
        </Link>
      </div>
    </div>
  );
}
