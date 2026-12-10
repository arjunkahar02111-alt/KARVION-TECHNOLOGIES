import { HomeClient } from "@/components/HomeClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllBlogPosts, getAllProducts, getAllProjects, getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Karvion Technologies | Software, AI, APIs, Bots, VPS & Cybersecurity",
  description:
    "Custom software, REST APIs, Telegram & Discord bots, AI systems, cybersecurity, VPS selling & management, and third-party commerce built worldwide.",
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
