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
import { runAutomatedSeoAudit } from "@/lib/seo";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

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

  const ip = getClientIp(req);
  switch (body.entity) {
    case "siteConfig":
      updateSiteConfig(body.payload);
      logAudit(session.userId, "SITE_CONFIG_UPDATED", "SiteConfig", "default", undefined, ip);
      break;
    case "service":
      upsertService(body.payload);
      logAudit(session.userId, "SERVICE_SAVED", "Service", body.payload?.slug, undefined, ip);
      break;
    case "product":
      upsertProduct(body.payload);
      logAudit(session.userId, "PRODUCT_SAVED", "Product", body.payload?.slug, undefined, ip);
      break;
    case "project":
      upsertProject(body.payload);
      logAudit(session.userId, "PROJECT_SAVED", "Project", body.payload?.slug, undefined, ip);
      break;
    case "blog":
      upsertBlogPost(body.payload);
      logAudit(session.userId, "BLOG_POST_SAVED", "BlogPost", body.payload?.slug, undefined, ip);
      break;
    case "faq":
      upsertFaq(body.payload);
      logAudit(session.userId, "FAQ_SAVED", "FAQ", body.payload?.id, undefined, ip);
      break;
    case "deleteFaq":
      deleteFaq(body.id);
      logAudit(session.userId, "FAQ_DELETED", "FAQ", body.id, undefined, ip);
      break;
    case "testimonial":
      if (!body.payload?.clientName?.trim() || !body.payload?.feedback?.trim()) {
        return NextResponse.json({ ok: false, error: { message: "Client name and feedback are required." } }, { status: 400 });
      }
      upsertTestimonial(body.payload);
      logAudit(session.userId, "TESTIMONIAL_SAVED", "Testimonial", body.payload?.clientName, undefined, ip);
      break;
    case "deleteTestimonial":
      deleteTestimonial(body.id);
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
    default:
      return NextResponse.json({ ok: false, error: { message: "Unknown entity" } }, { status: 400 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
