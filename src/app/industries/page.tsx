import Link from "next/link";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { INDUSTRIES_LIST } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Industries We Serve | Global Sectors | Karvion Technologies",
  description:
    "Karvion Technologies builds custom software, websites, AI workflows, APIs, and security solutions across 18 global industries.",
  path: "/industries/",
});

export default function IndustriesPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// INDUSTRIES WE SERVE"
        title="Cross-industry"
        accentTitle="capabilities"
        description="Adapting software architecture, cybersecurity controls, and automation engineering to diverse global business sectors."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-neutral-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
          <span>
            Note: We engineer security-conscious applications tailored to each client&apos;s operational requirements without claiming formal industry regulatory certifications (such as HIPAA or PCI-DSS) unless explicitly audited and obtained by the client.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {INDUSTRIES_LIST.map((ind) => (
            <div key={ind.name} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-display italic text-white mb-2">{ind.name}</h2>
                <p className="text-xs text-neutral-300 font-light leading-relaxed">{ind.focus}</p>
              </div>
              <Link href="/contact/" className="mt-4 text-xs font-mono-tech text-[#89AACC] hover:underline">
                Discuss Sector Project →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
