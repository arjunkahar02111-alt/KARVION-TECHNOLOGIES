import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SOLUTIONS_FOR_EVERY_NEED } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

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
        eyebrow="// SOLUTIONS FOR EVERY NEED"
        title="Start with your"
        accentTitle="requirement"
        description="Not sure which technical category fits best? Select the business or infrastructure goal closest to your need."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SOLUTIONS_FOR_EVERY_NEED.map((sol) => (
          <div key={sol.need} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-medium text-white mb-2">&ldquo;{sol.need}&rdquo;</h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-5">{sol.summary}</p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
              <Link href={`/services/${sol.targetServiceSlug}/`} className="text-xs text-[#89AACC] hover:underline">
                View Service Details
              </Link>
              <Link
                href={`/contact/?service=${encodeURIComponent(sol.enquiryService)}`}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-semibold"
              >
                Enquire <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
