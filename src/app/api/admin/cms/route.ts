import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  deleteFaq,
  deleteTestimonial,
  getAllBlogPosts,
  getAllFaqs,
  getAllProducts,
  getAllProjects,
  getAllServices,
  getBlogPostBySlug,
  getDb,
  getKeywords,
  getSiteConfig,
  getVerifiedTestimonials,
  listAuditIssues,
  logAudit,
  updateSiteConfig,
  upsertBlogPost,
  upsertFaq,
  upsertKeyword,
  upsertProduct,
  upsertProject,
  upsertService,
  upsertTestimonial,
} from "@/lib/db";
import { submitIndexNow } from "@/lib/indexnow";
import { ensureMongoHydrated, deleteCmsDocFromMongo, syncCmsToMongo } from "@/lib/mongodb";
import { notifySubscribersOfBlogPost } from "@/lib/newsletter-broadcast";
import { canonicalUrl, runAutomatedSeoAudit } from "@/lib/seo";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const emailLogs = getDb().prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 25").all();
  const auditLogs = getDb().prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30").all();
  return NextResponse.json({
    ok: true,
    data: {
      config: getSiteConfig(),
      services: getAllServices(true),
      products: getAllProducts(true),
      projects: getAllProjects(true),
      posts: getAllBlogPosts(true),
      faqs: getAllFaqs(true),
      testimonials: getVerifiedTestimonials(true),
      keywords: getKeywords(),
      auditIssues: listAuditIssues(),
      emailLogs,
      auditLogs,
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !body.entity) return NextResponse.json({ ok: false }, { status: 400 });

  await ensureMongoHydrated();
  const ip = getClientIp(req);
  const autoPingUrls: string[] = [];
  let notificationResult: Record<string, unknown> | null = null;

  switch (body.entity) {
    case "siteConfig":
      updateSiteConfig(body.payload);
      logAudit(session.userId, "SITE_CONFIG_UPDATED", "SiteConfig", "default", undefined, ip);
      break;
    case "service":
      upsertService(body.payload);
      if (body.payload?.slug && body.payload?.isPublished !== false) {
        autoPingUrls.push(canonicalUrl(`/services/${body.payload.slug}/`), canonicalUrl("/services/"));
      }
      logAudit(session.userId, "SERVICE_SAVED", "Service", body.payload?.slug, undefined, ip);
      break;
    case "product":
      upsertProduct(body.payload);
      if (body.payload?.slug && body.payload?.isPublished) {
        autoPingUrls.push(canonicalUrl(`/products/${body.payload.slug}/`), canonicalUrl("/products/"));
      }
      logAudit(session.userId, "PRODUCT_SAVED", "Product", body.payload?.slug, undefined, ip);
      break;
    case "project":
      upsertProject(body.payload);
      if (body.payload?.slug && body.payload?.isPublished) {
        autoPingUrls.push(canonicalUrl(`/projects/${body.payload.slug}/`), canonicalUrl("/projects/"));
      }
      logAudit(session.userId, "PROJECT_SAVED", "Project", body.payload?.slug, undefined, ip);
      break;
    case "blog": {
      upsertBlogPost(body.payload);
      if (body.payload?.slug && body.payload?.status === "Published") {
        autoPingUrls.push(canonicalUrl(`/blog/${body.payload.slug}/`), canonicalUrl("/blog/"));
        if (body.notifySubscribers !== false) {
          const savedPost = getBlogPostBySlug(body.payload.slug);
          if (savedPost) {
            notificationResult = await notifySubscribersOfBlogPost(savedPost, {
              force: Boolean(body.forceNotify),
            });
          }
        }
      }
      logAudit(session.userId, "BLOG_POST_SAVED", "BlogPost", body.payload?.slug, { notificationResult }, ip);
      break;
    }
    case "faq":
      upsertFaq(body.payload);
      if (body.payload?.isPublished) autoPingUrls.push(canonicalUrl("/faq/"));
      logAudit(session.userId, "FAQ_SAVED", "FAQ", body.payload?.id, undefined, ip);
      break;
    case "deleteFaq":
      deleteFaq(body.id);
      await deleteCmsDocFromMongo("cms_faqs", String(body.id || ""));
      logAudit(session.userId, "FAQ_DELETED", "FAQ", body.id, undefined, ip);
      break;
    case "testimonial":
      if (!body.payload?.clientName?.trim() || !body.payload?.feedback?.trim()) {
        return NextResponse.json({ ok: false, error: { message: "Client name and feedback are required." } }, { status: 400 });
      }
      upsertTestimonial(body.payload);
      if (body.payload?.isPublished && body.payload?.isVerified && body.payload?.hasPermission) {
        autoPingUrls.push(canonicalUrl("/"));
      }
      logAudit(session.userId, "TESTIMONIAL_SAVED", "Testimonial", body.payload?.clientName, undefined, ip);
      break;
    case "deleteTestimonial":
      deleteTestimonial(body.id);
      await deleteCmsDocFromMongo("cms_testimonials", String(body.id || ""));
      logAudit(session.userId, "TESTIMONIAL_DELETED", "Testimonial", body.id, undefined, ip);
      break;
    case "keyword":
      upsertKeyword(body.payload);
      logAudit(session.userId, "SEO_KEYWORD_SAVED", "Keyword", body.payload?.keyword, undefined, ip);
      break;
    case "runSeoAudit": {
      const result = runAutomatedSeoAudit();
      logAudit(session.userId, "SEO_AUDIT_EXECUTED", "SEOAudit", result.runId, { count: result.count }, ip);
      return NextResponse.json({ ok: true, data: result });
    }
    case "pingIndexNow": {
      const urls: string[] = Array.isArray(body.payload?.urls) && body.payload.urls.length > 0
        ? body.payload.urls
        : [
            "/",
            "/about/",
            "/about/arjun-kahar/",
            "/company-profile/",
            "/trust-center/",
            "/contact/",
            "/docs/",
            "/services/",
            "/products/",
            "/projects/",
            "/blog/",
            "/faq/",
            ...getAllServices().map((s) => `/services/${s.slug}/`),
            ...getAllProducts().map((p) => `/products/${p.slug}/`),
            ...getAllProjects().map((pr) => `/projects/${pr.slug}/`),
            ...getAllBlogPosts().map((b) => `/blog/${b.slug}/`),
          ];
      const result = await submitIndexNow(urls);
      logAudit(session.userId, "INDEXNOW_PING", "SEO", `${result.submittedCount} URLs`, result, ip);
      return NextResponse.json({ ok: result.ok, data: result, error: result.ok ? undefined : { message: result.message } });
    }
    default:
      return NextResponse.json({ ok: false, error: { message: "Unknown entity" } }, { status: 400 });
  }

  await syncCmsToMongo();

  if (autoPingUrls.length > 0 && (process.env.VERCEL === "1" || process.env.INDEXNOW_AUTO === "1")) {
    void submitIndexNow(autoPingUrls);
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, ...(notificationResult ? { notification: notificationResult } : {}) });
}
