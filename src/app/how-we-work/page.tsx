import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { DELIVERY_PROCESS_STEPS } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "How We Work | 7-Step Engineering Delivery Process | Karvion Technologies",
  description:
    "See how Karvion Technologies takes projects from initial discussion and requirement analysis through QA testing, deployment, and ongoing support.",
  path: "/how-we-work/",
});

export default function HowWeWorkPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// DELIVERY METHODOLOGY"
        title="How we"
        accentTitle="work"
        description="A transparent, milestone-driven 7-step software and security delivery lifecycle."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "How We Work", path: "/how-we-work/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-5">
        {DELIVERY_PROCESS_STEPS.map((st) => (
          <div key={st.step} className="liquid-glass rounded-3xl p-6 sm:p-7 border border-white/10 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="text-3xl sm:text-4xl font-display italic accent-text-gradient shrink-0 w-20">
              {st.step}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-1">{st.title}</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{st.description}</p>
            </div>
          </div>
        ))}
        <div className="pt-6 text-center">
          <Link href="/contact/" className="inline-flex px-8 py-3.5 rounded-full accent-gradient text-black font-semibold text-sm">
            Start Step 01 — Initial Discussion
          </Link>
        </div>
      </div>
    </div>
  );
}
