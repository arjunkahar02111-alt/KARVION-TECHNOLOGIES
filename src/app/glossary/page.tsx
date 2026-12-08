import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Technical Glossary & Topic Clusters | Karvion Technologies",
  description:
    "Clear engineering definitions across cybersecurity, penetration testing, REST APIs, RAG AI systems, Docker DevOps, and authorized reverse engineering.",
  path: "/glossary/",
});

const TERMS = [
  {
    term: "Authorized Penetration Testing",
    definition: "Manual adversarial security testing performed strictly with signed written permission from the system owner to verify exploitability and prioritize fixes.",
    href: "/services/penetration-testing/",
  },
  {
    term: "Broken Object Level Authorization (BOLA / IDOR)",
    definition: "An API flaw where an authenticated user can access or modify another user's record simply by changing an ID parameter because server-side ownership checks are missing.",
    href: "/services/api-security/",
  },
  {
    term: "Retrieval-Augmented Generation (RAG)",
    definition: "An AI architecture that retrieves verified passages from an indexed knowledge base before invoking an LLM, reducing hallucinations and grounding answers in real data.",
    href: "/services/ai-development/",
  },
  {
    term: "Multi-Tenant SaaS Architecture",
    definition: "A software design serving multiple customer organizations from shared infrastructure while strictly isolating each tenant's database rows, sessions, and permissions.",
    href: "/services/saas-development/",
  },
  {
    term: "Reverse Proxy & TLS Termination",
    definition: "A server tier such as Nginx sitting in front of application containers to handle HTTPS encryption, security headers, rate limiting, and request forwarding.",
    href: "/services/cloud-computing/",
  },
  {
    term: "Authorized Reverse Engineering",
    definition: "Static and dynamic binary, file-format, or protocol analysis conducted strictly on owned or legally authorized software for interoperability, legacy recovery, or defensive research.",
    href: "/services/reverse-engineering/",
  },
];

export default function GlossaryPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// TECHNICAL GLOSSARY & TOPIC CLUSTERS"
        title="Engineering"
        accentTitle="glossary"
        description="Concise, factually accurate definitions linking core technical concepts to Karvion Technologies service pillars."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Glossary", path: "/glossary/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {TERMS.map((t) => (
          <div key={t.term} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-display italic text-white mb-2">{t.term}</h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-4">{t.definition}</p>
            </div>
            <Link href={t.href} className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              Explore Related Service Pillar →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
