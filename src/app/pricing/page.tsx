import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ENGAGEMENT_MODELS } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Pricing & Engagement Models | Karvion Technologies",
  description:
    "Flexible commercial engagement models from Karvion Technologies: Fixed-Price Projects, Hourly Development, Dedicated Teams, Monthly Retainers, and Consultations.",
  path: "/pricing/",
});

export default function PricingPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// ENGAGEMENT MODELS"
        title="Transparent"
        accentTitle="engagement"
        description="Because every software build, API platform, and security audit differs in scope, we provide tailored quotations rather than artificial flat-rate pricing."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Pricing & Engagement", path: "/pricing/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ENGAGEMENT_MODELS.map((m) => (
          <div key={m.name} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] mb-2">{m.bestFor}</div>
              <h2 className="text-2xl font-display italic text-white mb-3">{m.name}</h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-6">{m.description}</p>
            </div>
            <Link
              href={`/contact/?kind=Quote&service=${encodeURIComponent(m.name)}`}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-full accent-gradient text-black font-semibold text-xs"
            >
              Request Quotation <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
