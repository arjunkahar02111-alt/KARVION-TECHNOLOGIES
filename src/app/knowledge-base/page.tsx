import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Knowledge Base | Client & Technical Resources | Karvion Technologies",
  description: "Onboarding guides, security testing authorization steps, API integration notes, and support documentation.",
  path: "/knowledge-base/",
});

export default function KnowledgeBasePage() {
  const sections = [
    {
      title: "Project Onboarding & Scoping",
      items: [
        "Preparing requirements for a fixed-price or retainer quotation",
        "NDA & intellectual property ownership workflow",
        "Communication channels & milestone reviews",
      ],
      href: "/how-we-work/",
    },
    {
      title: "Cybersecurity Testing Authorization",
      items: [
        "Written permission & Rules of Engagement requirements",
        "Defining in-scope domains, IPs, and staging environments",
        "Remediation reporting & verification re-testing",
      ],
      href: "/service-agreement/",
    },
    {
      title: "Support & Maintenance Requests",
      items: [
        "Opening a support ticket with reference tracking",
        "Reporting server or deployment incidents",
        "Requesting post-launch enhancements",
      ],
      href: "/support/",
    },
  ];

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// KNOWLEDGE BASE"
        title="Client"
        accentTitle="knowledge base"
        description="Structured documentation on onboarding, authorized security testing, and ongoing technical support."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Knowledge Base", path: "/knowledge-base/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {sections.map((sec) => (
          <div key={sec.title} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-display italic text-white mb-4">{sec.title}</h2>
              <ul className="space-y-2.5 text-xs text-neutral-300 list-disc pl-4">
                {sec.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
            <Link href={sec.href} className="mt-6 text-xs font-mono-tech text-[#89AACC] hover:underline">
              Open Resource →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
