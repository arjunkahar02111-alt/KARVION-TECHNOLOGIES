import { PageHeader } from "@/components/PageHeader";
import { ServicesDirectoryClient } from "@/components/ServicesDirectoryClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllServices } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Services Directory | 14 Divisions | Karvion Technologies",
  description:
    "Explore 14 engineering & security divisions: custom software, APIs, Telegram & Discord bots, AI agents, cybersecurity, VPS hosting, and mobile apps.",
  path: "/services/",
});

export default async function ServicesDirectoryPage() {
  await ensurePublicCmsHydrated();
  const allServices = getAllServices();

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "KARVION TECHNOLOGIES Services Directory",
    url: canonicalUrl("/services/"),
    about: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: SERVICE_DIVISIONS.length,
      itemListElement: SERVICE_DIVISIONS.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: d.title,
        url: canonicalUrl(`/services/${d.slug}/`),
      })),
    },
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <PageHeader
        eyebrow="// COMPLETE SERVICES DIRECTORY"
        title="Technology"
        accentTitle="services"
        description="Fourteen specialized engineering and cybersecurity divisions built to take projects from scoping and architecture through hardened deployment."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
        ]}
      />
      <ServicesDirectoryClient divisions={SERVICE_DIVISIONS} services={allServices} />
    </div>
  );
}
