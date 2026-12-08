import { FreeSeoToolsClient } from "@/components/FreeSeoToolsClient";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free SEO Tools for Website Owners | Karvion Technologies",
  description:
    "Free SEO utilities: Meta Tag & SERP preview, Robots.txt generator, XML sitemap validator, JSON-LD schema generator, heading/alt checker, and structural SEO checklist.",
  path: "/free-seo-tools/",
});

export default function FreeSeoToolsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// FREE SEO UTILITIES"
        title="Free SEO"
        accentTitle="tools"
        description="Practical, zero-cost technical SEO tools for generating metadata, validating sitemaps, building JSON-LD schema, and auditing HTML headings."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Free SEO Tools", path: "/free-seo-tools/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10">
        <FreeSeoToolsClient />
      </div>
    </div>
  );
}
