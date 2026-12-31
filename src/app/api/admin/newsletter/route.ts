import { NextResponse } from "next/server";
import { getAnnouncementLifecycleStatus } from "@/lib/announcements";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  clearFailedNewsletterDeliveries,
  confirmNewsletterSubscriberByAdmin,
  deleteNewsletterDelivery,
  deleteNewsletterSubscriber,
  getAllAnnouncements,
  getAllBlogPosts,
  getAnnouncementById,
  getBlogPostBySlug,
  listNewsletterDeliveries,
  listNewsletterSubscribers,
  logAudit,
} from "@/lib/db";
import { getSmtpStatus, inspectEmailDeliverabilityDns, sendRichEmailBatch } from "@/lib/email";
import {
  clearFailedNewsletterDeliveriesFromMongo,
  deleteNewsletterDeliveryFromMongo,
  deleteNewsletterSubscriberFromMongo,
  ensureMongoHydrated,
  syncNewsletterToMongo,
} from "@/lib/mongodb";
import {
  notifySubscribersOfAnnouncement,
  notifySubscribersOfBlogPost,
  sendCustomSubscriberBroadcast,
} from "@/lib/newsletter-broadcast";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const url = new URL(req.url);
  const hardRefresh = url.searchParams.get("fresh") === "1";
  await ensureMongoHydrated({ forceRefresh: true, hardRefresh });
  const subscribers = listNewsletterSubscribers();
  const deliveries = listNewsletterDeliveries(40);
  const smtp = getSmtpStatus();
  const dnsAudit = await inspectEmailDeliverabilityDns().catch(() => null);

  return NextResponse.json({
    ok: true,
    data: {
      subscribers,
      deliveries,
      counts: {
        total: subscribers.length,
        confirmed: subscribers.filter((s) => s.status === "Confirmed").length,
        pending: subscribers.filter((s) => s.status === "Pending").length,
        unsubscribed: subscribers.filter((s) => s.status === "Unsubscribed").length,
      },
      smtpConfigured: smtp.configured,
      smtpHost: smtp.host,
      adminEmail: smtp.adminNotificationEmail,
      dnsAudit,
      blogPosts: getAllBlogPosts().map((p) => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        publishedAt: p.publishedAt,
      })),
      announcements: getAllAnnouncements()
        .filter((a) => getAnnouncementLifecycleStatus(a) === "active")
        .map((a) => ({
          id: a.id,
          title: a.title,
          category: a.category,
        })),
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.action !== "string") {
    return NextResponse.json({ ok: false, error: { message: "Invalid request." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const ip = getClientIp(req);

  switch (body.action) {
    case "broadcastBlog": {
      const slug = typeof body.slug === "string" ? body.slug.trim() : "";
      const post = slug ? getBlogPostBySlug(slug) : null;
      if (!post) {
        return NextResponse.json({ ok: false, error: { message: "Blog article not found." } }, { status: 404 });
      }
      const res = await notifySubscribersOfBlogPost(post, { force: Boolean(body.force) });
      logAudit(session.userId, "NEWSLETTER_BLOG_BROADCAST", "Newsletter", post.slug, res, ip);
      return NextResponse.json({ ok: true, data: res });
    }
    case "broadcastAnnouncement": {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      const ann = id ? getAnnouncementById(id) : null;
      if (!ann) {
        return NextResponse.json({ ok: false, error: { message: "Announcement not found." } }, { status: 404 });
      }
      const res = await notifySubscribersOfAnnouncement(ann, { force: Boolean(body.force) });
      logAudit(session.userId, "NEWSLETTER_UPDATE_BROADCAST", "Newsletter", ann.id, res, ip);
      return NextResponse.json({ ok: true, data: res });
    }
    case "broadcastCustom": {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      const summary = typeof body.summary === "string" ? body.summary.trim() : "";
      if (!title || !summary) {
        return NextResponse.json({ ok: false, error: { message: "Title and message summary are required." } }, { status: 400 });
      }
      const highlights = Array.isArray(body.highlights)
        ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
        : typeof body.highlights === "string"
          ? body.highlights
              .split("\n")
              .map((h) => h.trim())
              .filter(Boolean)
          : [];
      const topicFilter =
        body.topicFilter === "blog" || body.topicFilter === "updates" ? body.topicFilter : "all";
      const res = await sendCustomSubscriberBroadcast({
        title,
        eyebrow: typeof body.eyebrow === "string" ? body.eyebrow.trim() : undefined,
        summary,
        highlights,
        ctaLabel: typeof body.ctaLabel === "string" ? body.ctaLabel.trim() : undefined,
        ctaUrl: typeof body.ctaUrl === "string" ? body.ctaUrl.trim() : undefined,
        topicFilter,
      });
      logAudit(session.userId, "NEWSLETTER_CUSTOM_BROADCAST", "Newsletter", title, res, ip);
      return NextResponse.json({ ok: true, data: res });
    }
    case "confirmSubscriber": {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      if (!id || !confirmNewsletterSubscriberByAdmin(id)) {
        return NextResponse.json({ ok: false, error: { message: "Subscriber not found." } }, { status: 404 });
      }
      await syncNewsletterToMongo();
      logAudit(session.userId, "NEWSLETTER_SUBSCRIBER_CONFIRMED", "Newsletter", id, undefined, ip);
      return NextResponse.json({ ok: true });
    }
    case "deleteSubscriber": {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      if (!id || !deleteNewsletterSubscriber(id)) {
        return NextResponse.json({ ok: false, error: { message: "Subscriber not found." } }, { status: 404 });
      }
      await deleteNewsletterSubscriberFromMongo(id);
      logAudit(session.userId, "NEWSLETTER_SUBSCRIBER_DELETED", "Newsletter", id, undefined, ip);
      return NextResponse.json({ ok: true });
    }
    case "deleteDelivery": {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      if (!id || !deleteNewsletterDelivery(id)) {
        return NextResponse.json({ ok: false, error: { message: "Delivery record not found." } }, { status: 404 });
      }
      await deleteNewsletterDeliveryFromMongo(id);
      logAudit(session.userId, "NEWSLETTER_DELIVERY_DELETED", "Newsletter", id, undefined, ip);
      return NextResponse.json({ ok: true, data: { message: "Delivery log removed." } });
    }
    case "clearFailedDeliveries": {
      const removed = clearFailedNewsletterDeliveries();
      await clearFailedNewsletterDeliveriesFromMongo();
      logAudit(session.userId, "NEWSLETTER_FAILED_CLEARED", "Newsletter", "failed", { removed }, ip);
      return NextResponse.json({
        ok: true,
        data: { removed, message: `Cleared ${removed} failed broadcast log${removed === 1 ? "" : "s"}.` },
      });
    }
    case "sendTestBroadcast": {
      const smtp = getSmtpStatus();
      const rawTarget =
        typeof body.toEmail === "string" && body.toEmail.trim()
          ? body.toEmail.trim()
          : smtp.adminNotificationEmail;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawTarget)) {
        return NextResponse.json({ ok: false, error: { message: "Enter a valid test recipient email." } }, { status: 400 });
      }
      const res = await sendRichEmailBatch(
        "newsletter_admin_test",
        "Newsletter Relay Test — KARVION TECHNOLOGIES",
        [
          {
            email: rawTarget,
            name: session.fullName || "Administrator",
            unsubscribeUrl: "https://www.karviontechnologies.in/blog/",
          },
        ],
        {
          eyebrow: "DELIVERABILITY VERIFICATION TEST",
          badge: "SMTP DIAGNOSTIC",
          title: "Newsletter Broadcast Relay Check",
          subtitle: "Sent using the exact same HTML renderer, MIME structure, and GoDaddy SMTP relay as live subscriber alerts.",
          summary:
            "If this message landed in Spam, Promotions, or Updates instead of Primary Inbox, mark it as Not Spam and add admin@karviontechnologies.in to your contacts.",
          highlights: [
            "Sender authentication uses GoDaddy secureserver1 DKIM, SPF, and DMARC.",
            "RFC 2606 test/example domains are automatically blocked to prevent bounce penalties.",
          ],
          ctaLabel: "Open Engineering Blog",
          ctaUrl: "https://www.karviontechnologies.in/blog/",
        }
      );
      logAudit(session.userId, "NEWSLETTER_TEST_SENT", "Newsletter", rawTarget, res, ip);
      return NextResponse.json({
        ok: true,
        data: {
          ...res,
          recipient: rawTarget,
          message: res.loggedOnly
            ? "SMTP unconfigured — test logged only."
            : res.sentCount > 0
              ? `Test accepted by SMTP relay for ${rawTarget}. Check Inbox, Promotions, or Spam.`
              : `Test failed for ${rawTarget}: ${res.errors[0] || "Check SMTP logs."}`,
        },
      });
    }
    default:
      return NextResponse.json({ ok: false, error: { message: "Unknown action." } }, { status: 400 });
  }
}
