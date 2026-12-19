import type { Metadata } from "next";
import { FaqExplorer } from "@/components/FaqExplorer";
import { PageHeader } from "@/components/PageHeader";
import { getAllFaqs } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

const FAQ_TITLE = "Frequently Asked Questions (FAQ) | Karvion Technologies";
const FAQ_DESCRIPTION =
  "Answers about Karvion Technologies services, custom software, cybersecurity authorization, mobile/AI/API builds, quotations, and support.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; s?: string; search?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  await ensurePublicCmsHydrated();
  const hasSearchQuery = typeof sp.q === "string" || typeof sp.s === "string" || typeof sp.search === "string";
  return buildMetadata({
    title: FAQ_TITLE,
    description: FAQ_DESCRIPTION,
    path: "/faq/",
    ...(hasSearchQuery ? { noindex: true, follow: true, omitCanonical: true } : {}),
  });
}

export default async function FaqPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; s?: string; search?: string }>;
}) {
  const sp = await searchParams;
  await ensurePublicCmsHydrated();
  const hasSearchQuery = typeof sp.q === "string" || typeof sp.s === "string" || typeof sp.search === "string";
  const rawQuery = (sp.q ?? sp.s ?? sp.search ?? "").trim();
  const safeInitialQuery = /\{?search_term_string\}?/i.test(rawQuery) ? "" : rawQuery;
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
      {!hasSearchQuery ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}
      <PageHeader
        eyebrow="// SEARCHABLE FAQ"
        title="Frequently asked"
        accentTitle="questions"
        description="Search or filter answers covering services, project scoping, authorized security testing, and international engagements."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq/" },
        ]}
        omitStructuredData={hasSearchQuery}
      />
      <div className="max-w-[1000px] mx-auto px-6 md:px-12 pt-12">
        <FaqExplorer faqs={faqs} initialQuery={safeInitialQuery} />
      </div>
    </div>
  );
}
