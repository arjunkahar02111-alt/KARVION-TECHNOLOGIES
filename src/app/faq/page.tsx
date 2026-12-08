import { FaqExplorer } from "@/components/FaqExplorer";
import { PageHeader } from "@/components/PageHeader";
import { getAllFaqs } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Frequently Asked Questions (FAQ) | Karvion Technologies",
  description:
    "Answers about Karvion Technologies services, custom software, cybersecurity authorization, mobile/AI/API builds, quotations, and support.",
  path: "/faq/",
});

export default async function FaqPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const faqs = getAllFaqs();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageHeader
        eyebrow="// SEARCHABLE FAQ"
        title="Frequently asked"
        accentTitle="questions"
        description="Search or filter answers covering services, project scoping, authorized security testing, and international engagements."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq/" },
        ]}
      />
      <div className="max-w-[1000px] mx-auto px-6 md:px-12 pt-12">
        <FaqExplorer faqs={faqs} initialQuery={sp.q || ""} />
      </div>
    </div>
  );
}
