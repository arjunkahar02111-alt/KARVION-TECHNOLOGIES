import { HomeClient } from "@/components/HomeClient";
import { HOME_ENTITY_FAQS } from "@/data/company";
import { SERVICE_DIVISIONS } from "@/data/services";
import {
  getActiveAnnouncements,
  getAllBlogPosts,
  getAllProducts,
  getAllProjects,
  getSiteConfig,
  getVerifiedTestimonials,
} from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, pageGraphJsonLd } from "@/lib/seo";

export const revalidate = 3600;

const HOME_TITLE = "KARVION TECHNOLOGIES | Software, AI, APIs & Cybersecurity";
const HOME_DESCRIPTION =
  "KARVION TECHNOLOGIES delivers custom software development, AI solutions, REST APIs, bots, cybersecurity, and managed VPS cloud infrastructure worldwide.";

export const metadata = buildMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

export default async function HomePage() {
  await ensurePublicCmsHydrated();
  const products = getAllProducts();
  const projects = getAllProjects();
  const posts = getAllBlogPosts();
  const config = getSiteConfig();
  const testimonials = getVerifiedTestimonials();
  const announcements = getActiveAnnouncements();

  const homeFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_ENTITY_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            pageGraphJsonLd({
              name: HOME_TITLE,
              description: HOME_DESCRIPTION,
              path: "/",
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqSchema) }}
      />
      <HomeClient
        divisions={SERVICE_DIVISIONS}
        products={products}
        projects={projects}
        posts={posts}
        testimonials={testimonials}
        announcements={announcements}
        officialEmail={config.officialEmail}
      />
    </>
  );
}
