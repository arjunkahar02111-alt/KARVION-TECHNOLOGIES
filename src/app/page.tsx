import { HomeClient } from "@/components/HomeClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllBlogPosts, getAllProducts, getAllProjects, getSiteConfig } from "@/lib/db";
import { buildMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "KARVION TECHNOLOGIES | Software, AI, APIs & Cybersecurity",
  description:
    "KARVION TECHNOLOGIES delivers custom software development, AI solutions, REST APIs, bots, cybersecurity, and managed VPS cloud infrastructure worldwide.",
  path: "/",
});

export default function HomePage() {
  const products = getAllProducts();
  const projects = getAllProjects();
  const posts = getAllBlogPosts();
  const config = getSiteConfig();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([organizationJsonLd(), websiteJsonLd()]),
        }}
      />
      <HomeClient
        divisions={SERVICE_DIVISIONS}
        products={products}
        projects={projects}
        posts={posts}
        officialEmail={config.officialEmail}
      />
    </>
  );
}
