import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Careers & Engineering Roles | Karvion Technologies",
  description:
    "Explore engineering, cybersecurity, and product collaboration opportunities at Karvion Technologies.",
  path: "/careers/",
});

export default function CareersPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// CAREERS & TALENT"
        title="Build with"
        accentTitle="Karvion"
        description="We welcome inquiries from disciplined full-stack developers, security researchers, AI engineers, and DevOps specialists."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers/" },
        ]}
      />
      <div className="max-w-3xl mx-auto px-6 md:px-12 pt-12">
        <div className="liquid-glass rounded-3xl p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-display italic text-white">Open Collaboration &amp; Applications</h2>
          <p className="text-sm text-neutral-300 font-light leading-relaxed">
            Karvion Technologies engages specialists across TypeScript/Next.js, Python/FastAPI, PostgreSQL, Linux/Docker,
            and ethical security assessment workflows. To introduce your work, send your portfolio, GitHub profile,
            or CV directly to <span className="text-[#89AACC]">admin@karviontechnologies.in</span> or submit via our
            contact portal.
          </p>
          <Link href="/contact/" className="inline-flex px-6 py-3 rounded-full accent-gradient text-black font-semibold text-xs">
            Submit Profile / Inquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
