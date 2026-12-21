import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Calendar, Clock, User } from "lucide-react";
import { BlogArticleAiCompanion } from "@/components/BlogArticleAiCompanion";
import { NewsletterBox } from "@/components/NewsletterBox";
import { PageHeader } from "@/components/PageHeader";
import { FOUNDER_PROFILE } from "@/data/company";
import { getAllBlogPosts, getAllServices, getBlogPostBySlug } from "@/lib/db";
import { contactHref } from "@/lib/links";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, FOUNDER_ID, ORGANIZATION_ID, SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const post = getBlogPostBySlug(slug);
  if (!post || post.status !== "Published") {
    return buildMetadata({ title: "Article Not Found", description: "", path: `/blog/${slug}/`, noindex: true });
  }
  return buildMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/blog/${post.slug}/`,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authors: [post.authorName],
    ...(post.imageUrl ? { image: post.imageUrl } : {}),
  });
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const post = getBlogPostBySlug(slug);
  if (!post || post.status !== "Published") notFound();

  const allPosts = getAllBlogPosts();
  const relatedServices = getAllServices().filter((s) => post.relatedServiceSlugs.includes(s.slug));
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .map((candidate) => {
      let score = candidate.category === post.category ? 3 : 0;
      for (const svcSlug of candidate.relatedServiceSlugs) {
        if (post.relatedServiceSlugs.includes(svcSlug)) score += 2;
      }
      for (const tag of candidate.tags) {
        if (post.tags.includes(tag)) score += 1;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.candidate);

  const isOrgAuthor = /karvion|team/i.test(post.authorName);
  const resolvedImageUrl = post.imageUrl
    ? post.imageUrl.startsWith("http")
      ? post.imageUrl
      : `${SITE_URL}${post.imageUrl.startsWith("/") ? "" : "/"}${post.imageUrl}`
    : `${SITE_URL}/images/karvion-og.png`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription,
    image: resolvedImageUrl,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    inLanguage: "en-US",
    author: isOrgAuthor
      ? { "@id": ORGANIZATION_ID }
      : /arjun\s+kahar/i.test(post.authorName)
        ? {
            "@type": "Person",
            "@id": FOUNDER_ID,
            name: FOUNDER_PROFILE.name,
            url: canonicalUrl("/about/arjun-kahar/"),
          }
        : { "@type": "Person", name: post.authorName, url: FOUNDER_PROFILE.website },
    publisher: {
      "@id": ORGANIZATION_ID,
    },
    mainEntityOfPage: canonicalUrl(`/blog/${post.slug}/`),
  };

  const faqSchema =
    post.faqs && post.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}
      <PageHeader
        eyebrow={`// ${post.category.toUpperCase()} · ${post.contentType.toUpperCase()}`}
        title={post.title}
        description={post.subtitle}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/blog/${post.slug}/` },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <article className="lg:col-span-8 space-y-6">
          <div className="liquid-glass rounded-2xl px-5 py-3.5 border border-white/10 flex flex-wrap items-center gap-4 text-xs text-neutral-300">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#89AACC]" />{" "}
              <Link href="/about/arjun-kahar/" className="hover:text-[#89AACC] transition-colors">
                {post.authorName}
              </Link>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#89AACC]" /> Published {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#89AACC]" /> {post.readingTime}
            </span>
          </div>

          {post.imageUrl ? (
            <figure className="liquid-glass rounded-3xl overflow-hidden border border-white/15 bg-[#0b0d12]">
              <img
                src={post.imageUrl}
                alt={post.imageAlt || `${post.title} — Karvion Technologies editorial visual`}
                width={1200}
                height={675}
                decoding="async"
                className="w-full max-h-[420px] object-cover"
              />
              {post.imageAlt ? (
                <figcaption className="px-5 py-3 text-[11px] font-mono-tech text-neutral-400 border-t border-white/10">
                  {post.imageAlt}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          <BlogArticleAiCompanion slug={post.slug} title={post.title} />

          <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-7">
            {post.sections.map((sec, idx) => (
              <section key={sec.heading} id={`sec-${idx}`} className="space-y-4">
                <h2 className="text-2xl font-display italic text-white">{sec.heading}</h2>
                {sec.paragraphs.map((para, pIdx) => (
                  <p key={pIdx} className="text-sm sm:text-base text-neutral-200 font-light leading-relaxed">
                    {para}
                  </p>
                ))}
                {sec.diagramUrl ? (
                  <figure className="rounded-2xl overflow-hidden border border-white/10 bg-[#0a0c10] mt-2">
                    <img
                      src={sec.diagramUrl}
                      alt={sec.diagramAlt || `${sec.heading} architecture diagram`}
                      width={1200}
                      height={630}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-contain"
                    />
                  </figure>
                ) : null}
                {sec.codeBlock ? (
                  <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#07090d]">
                    <div className="px-4 py-2 border-b border-white/10 bg-white/[0.03] text-[10px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
                      {sec.codeBlock.label}
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs font-mono-tech text-emerald-200/95 leading-relaxed">
                      <code>{sec.codeBlock.code}</code>
                    </pre>
                  </div>
                ) : null}
              </section>
            ))}

            {post.faqs && post.faqs.length > 0 && (
              <div className="pt-6 border-t border-white/10 space-y-3">
                <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
                {post.faqs.map((f) => (
                  <div key={f.q} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <h3 className="text-sm font-medium text-white mb-1">{f.q}</h3>
                    <p className="text-xs text-neutral-300 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <NewsletterBox />
        </article>

        <aside className="lg:col-span-4 space-y-6">
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
            <div className="text-xs font-mono-tech uppercase text-[#89AACC]">Table of Contents</div>
            <ul className="space-y-2 text-xs text-neutral-300">
              {post.sections.map((sec, idx) => (
                <li key={sec.heading}>
                  <a href={`#sec-${idx}`} className="hover:text-white transition-colors">
                    {idx + 1}. {sec.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {relatedServices.length > 0 && (
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC]">Related Services</div>
              {relatedServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}/`}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/10 text-xs text-neutral-200"
                >
                  <span>{s.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                </Link>
              ))}
            </div>
          )}

          {relatedPosts.length > 0 && (
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC]">More Articles</div>
              {relatedPosts.map((rp) => (
                <Link key={rp.slug} href={`/blog/${rp.slug}/`} className="block text-xs text-neutral-300 hover:text-white">
                  {rp.title}
                </Link>
              ))}
            </div>
          )}

          <div className="liquid-glass-strong rounded-3xl p-6 border border-white/20 space-y-3">
            <h3 className="text-lg font-display italic text-white">Need engineering help?</h3>
            <p className="text-xs text-neutral-300">Speak with our team about your architecture or security goals.</p>
            <div className="flex flex-col gap-2">
              <Link
                href={contactHref({ service: relatedServices[0]?.title || post.category })}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-full accent-gradient text-black font-semibold text-xs"
              >
                Start a Project <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/guides/"
                className="w-full inline-flex items-center justify-center py-2 px-4 rounded-full bg-white/5 border border-white/10 text-xs text-[#89AACC] hover:text-white"
              >
                Browse Technical Guides →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
