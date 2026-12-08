import { HomeClient } from "@/components/HomeClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllBlogPosts, getAllProducts, getAllProjects, getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Karvion Technologies | Software Development, Cybersecurity & AI Engineering",
  description:
    "Karvion Technologies delivers custom software development, authorized cybersecurity & penetration testing, AI engineering, API development, mobile apps, and cloud infrastructure worldwide.",
  path: "/",
});

export default function HomePage() {
  const products = getAllProducts();
  const projects = getAllProjects();
  const posts = getAllBlogPosts();
  const config = getSiteConfig();

  return (
    <HomeClient
      divisions={SERVICE_DIVISIONS}
      products={products}
      projects={projects}
      posts={posts}
      officialEmail={config.officialEmail}
    />
  );
}
