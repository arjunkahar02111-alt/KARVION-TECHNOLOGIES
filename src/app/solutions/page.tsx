import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { SOLUTIONS_FOR_EVERY_NEED } from "@/data/company";
import { contactHref } from "@/lib/links";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Solutions for Every Need | Karvion Technologies",
  description:
    "Find the right software, AI, cybersecurity, API, mobile app, game, or cloud infrastructure solution based on your exact business requirement.",
  path: "/solutions/",
});

export default function SolutionsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Solutions For Every Need"
        title="Start with your"
        accentTitle="requirement"
        description="Not sure which technical category fits best? Select the business or infrastructure goal closest to your need."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SOLUTIONS_FOR_EVERY_NEED.map((sol) => (
            <StaggerItem key={sol.need}>
              <div className="liquid-glass card-elevate rounded-2xl p-6 border border-white/10 flex flex-col justify-between h-full">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-1.5">
                    {sol.enquiryService}
                  </div>
                  <h2 className="text-lg font-semibold text-white mb-2 leading-snug">{sol.need}</h2>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-5">{sol.summary}</p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <Link href={`/services/${sol.targetServiceSlug}/`} className="text-xs font-medium text-[#89AACC] hover:underline">
                    View Service Scope →
                  </Link>
                  <Link
                    href={contactHref({ service: sol.enquiryService })}
                    className="interactive-press inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    Enquire <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <MotionReveal>
          <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Looking by Business Sector?</h2>
            <p className="text-xs text-neutral-300 mt-1">
              Explore architecture blueprints across 18 global industries or inspect our 14 engineering divisions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/industries/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]">
              Industries We Serve <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/services/" className="interactive-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs">
              All 14 Divisions <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        </MotionReveal>
      </div>
    </div>
  );
}
