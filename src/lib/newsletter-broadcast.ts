import crypto from "node:crypto";
import { getAnnouncementLifecycleStatus } from "@/lib/announcements";
import {
  getAllAnnouncements,
  getAllBlogPosts,
  getConfirmedSubscribersForTopic,
  getNewsletterDeliveryByKey,
  getSiteConfig,
  recordNewsletterDelivery,
  type NewsletterTopicPreference,
} from "@/lib/db";
import { sendRichEmailBatch, type RichBroadcastEmailPayload } from "@/lib/email";
import { isReservedTestEmailDomain } from "@/lib/email-design";
import { syncNewsletterToMongo } from "@/lib/mongodb";
import type { AnnouncementItem, BlogPost } from "@/lib/types";

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || "karvion-dev-ip-salt";
}

export function signSubscriberActionToken(
  email: string,
  action: "unsubscribe" | "prefs",
  topic?: NewsletterTopicPreference
): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      action,
      ...(topic ? { topic } : {}),
    }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySubscriberActionToken(
  token: string
): { email: string; action: "unsubscribe" | "prefs"; topic?: NewsletterTopicPreference } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: string;
      action?: string;
      topic?: NewsletterTopicPreference;
    };
    if (!parsed.email || (parsed.action !== "unsubscribe" && parsed.action !== "prefs")) return null;
    return {
      email: parsed.email.trim().toLowerCase(),
      action: parsed.action,
      topic: parsed.topic,
    };
  } catch {
    return null;
  }
}

function buildSubscriberLinks(domain: string, email: string) {
  const cleanDomain = domain.replace(/\/$/, "");
  const unsubSig = signSubscriberActionToken(email, "unsubscribe");
  const prefSig = signSubscriberActionToken(email, "prefs");
  return {
    unsubscribeUrl: `${cleanDomain}/api/newsletter/unsubscribe/?sig=${encodeURIComponent(unsubSig)}`,
    preferencesUrl: `${cleanDomain}/api/newsletter/preferences/?sig=${encodeURIComponent(prefSig)}`,
  };
}

function toAbsoluteUrl(domain: string, pathOrUrl?: string): string | undefined {
  if (!pathOrUrl) return undefined;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) return pathOrUrl;
  const cleanDomain = domain.replace(/\/$/, "");
  return `${cleanDomain}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export async function sendWelcomeDigestToSubscriber(subscriber: {
  email: string;
  subscriberName?: string;
  topics: NewsletterTopicPreference;
}) {
  const cfg = getSiteConfig();
  const cleanDomain = cfg.domain.replace(/\/$/, "");
  const latestPost = getAllBlogPosts()[0];
  const latestAnnouncement = getAllAnnouncements().find((a) => a.isActive);

  const highlights: string[] = [
    `Active Alert Scope: ${
      subscriber.topics === "all"
        ? "All Blog Guides, Security Advisories & Website Updates"
        : subscriber.topics === "blog"
          ? "New Engineering Blog Articles & Tutorials"
          : "Website Updates, Product Releases & Security Advisories"
    }`,
  ];
  if (latestPost) {
    highlights.push(`Latest Article: ${latestPost.title} (${latestPost.readingTime})`);
  }
  if (latestAnnouncement) {
    highlights.push(`Latest Website Update: ${latestAnnouncement.title} — ${latestAnnouncement.message}`);
  }

  const imageUrl =
    latestPost?.imageUrl && !latestPost.imageUrl.endsWith(".svg")
      ? toAbsoluteUrl(cleanDomain, latestPost.imageUrl)
      : toAbsoluteUrl(cleanDomain, "/images/karvion-og.png");

  const payload: RichBroadcastEmailPayload = {
    eyebrow: "SUBSCRIPTION ACTIVE · INSTANT ALERTS ENABLED",
    badge: "CONFIRMED",
    title: latestPost ? `Welcome! Latest Guide: ${latestPost.title}` : "Welcome to Karvion Engineering Briefings",
    subtitle: "Your email is verified and connected to instant blog & website update alerts.",
    summary: latestPost
      ? `Thank you for confirming your subscription. Whenever we publish new technical guides, security research, or platform updates, you will receive an instant briefing in your inbox. Start with our newest guide: "${latestPost.excerpt}"`
      : "Thank you for confirming your subscription. Whenever we publish new engineering guides, cybersecurity advisories, or platform updates, you will receive them immediately.",
    metaTags: latestPost ? [latestPost.category, latestPost.contentType, latestPost.readingTime] : ["Engineering Digest"],
    highlights,
    imageUrl,
    imageAlt: latestPost?.imageAlt || "Karvion Technologies Engineering Hub",
    ctaLabel: latestPost ? "Read Latest Article" : "Explore Engineering Blog",
    ctaUrl: latestPost ? `${cleanDomain}/blog/${latestPost.slug}/` : `${cleanDomain}/blog/`,
    secondaryLinks: [
      { label: "All Blog Articles", url: `${cleanDomain}/blog/` },
      { label: "VPS & Cloud Hub", url: `${cleanDomain}/vps-cloud/` },
      { label: "Free Dev Tools", url: `${cleanDomain}/free-tools/` },
    ],
  };

  const links = buildSubscriberLinks(cleanDomain, subscriber.email);
  const res = await sendRichEmailBatch(
    "newsletter_welcome_digest",
    `Confirmed: ${payload.title}`,
    [{ email: subscriber.email, name: subscriber.subscriberName, ...links }],
    payload
  );
  await syncNewsletterToMongo();
  return res;
}

export async function notifySubscribersOfBlogPost(
  post: BlogPost,
  options?: { force?: boolean }
): Promise<{
  dispatched: boolean;
  skippedReason?: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  loggedOnly?: boolean;
}> {
  if (post.status !== "Published") {
    return { dispatched: false, skippedReason: "Article is not Published.", recipientCount: 0, sentCount: 0, failedCount: 0 };
  }

  const eventKey = `blog:${post.slug}`;
  const existing = getNewsletterDeliveryByKey(eventKey);
  if (!options?.force && existing && (existing.status === "SENT" || existing.status === "LOGGED_NO_SMTP")) {
    return {
      dispatched: false,
      skippedReason: "Subscribers were already notified for this article.",
      recipientCount: existing.recipient_count,
      sentCount: existing.sent_count,
      failedCount: existing.failed_count,
    };
  }

  const subscribers = getConfirmedSubscribersForTopic("blog").filter((s) => !isReservedTestEmailDomain(s.email));
  if (subscribers.length === 0) {
    return {
      dispatched: false,
      skippedReason: "No confirmed subscribers matched blog notifications.",
      recipientCount: 0,
      sentCount: 0,
      failedCount: 0,
    };
  }

  const cfg = getSiteConfig();
  const cleanDomain = cfg.domain.replace(/\/$/, "");
  const articleUrl = `${cleanDomain}/blog/${post.slug}/`;

  // Many email clients (Gmail/Outlook) block inline SVG; fall back to karvion-og.png when post cover is SVG
  const emailImageUrl =
    post.imageUrl && !post.imageUrl.toLowerCase().endsWith(".svg")
      ? toAbsoluteUrl(cleanDomain, post.imageUrl)
      : toAbsoluteUrl(cleanDomain, "/images/karvion-og.png");

  const sectionHeadings = post.sections.slice(0, 4).map((s) => s.heading);
  const payload: RichBroadcastEmailPayload = {
    eyebrow: "NEW TECHNICAL ARTICLE PUBLISHED",
    badge: post.category,
    title: post.title,
    subtitle: post.subtitle,
    summary: post.excerpt,
    metaTags: [post.contentType, post.readingTime, `By ${post.authorName}`],
    highlights: sectionHeadings.length > 0 ? sectionHeadings.map((h) => `Inside this guide: ${h}`) : undefined,
    imageUrl: emailImageUrl,
    imageAlt: post.imageAlt || post.title,
    ctaLabel: "Read Full Article",
    ctaUrl: articleUrl,
    secondaryLinks: [
      { label: "All Engineering Articles", url: `${cleanDomain}/blog/` },
      { label: "Technical Guides", url: `${cleanDomain}/guides/` },
      { label: "Free Tools", url: `${cleanDomain}/free-tools/` },
    ],
  };

  const recipients = subscribers.map((s) => ({
    email: s.email,
    name: s.subscriber_name || undefined,
    ...buildSubscriberLinks(cleanDomain, s.email),
  }));

  const subject = `New Guide: ${post.title} — ${cfg.companyName}`;
  const batchRes = await sendRichEmailBatch("blog_post_notification", subject, recipients, payload);

  const deliveryStatus = batchRes.loggedOnly
    ? "LOGGED_NO_SMTP"
    : batchRes.failedCount > 0 && batchRes.sentCount === 0
      ? "FAILED"
      : batchRes.failedCount > 0
        ? "PARTIAL"
        : "SENT";

  recordNewsletterDelivery({
    eventKey,
    eventType: "blog_post",
    title: post.title,
    targetUrl: articleUrl,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    status: deliveryStatus,
  });
  await syncNewsletterToMongo();

  return {
    dispatched: true,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    loggedOnly: batchRes.loggedOnly,
  };
}

export async function notifySubscribersOfAnnouncement(
  ann: AnnouncementItem,
  options?: { force?: boolean }
): Promise<{
  dispatched: boolean;
  skippedReason?: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  loggedOnly?: boolean;
}> {
  if (!ann.isActive) {
    return { dispatched: false, skippedReason: "Announcement is inactive.", recipientCount: 0, sentCount: 0, failedCount: 0 };
  }

  if (!options?.force && getAnnouncementLifecycleStatus(ann) !== "active") {
    return {
      dispatched: false,
      skippedReason: "Announcement is expired or scheduled for the future (not currently live).",
      recipientCount: 0,
      sentCount: 0,
      failedCount: 0,
    };
  }

  const eventKey = `announcement:${ann.id}`;
  const existing = getNewsletterDeliveryByKey(eventKey);
  if (!options?.force && existing && (existing.status === "SENT" || existing.status === "LOGGED_NO_SMTP")) {
    return {
      dispatched: false,
      skippedReason: "Subscribers were already notified for this update.",
      recipientCount: existing.recipient_count,
      sentCount: existing.sent_count,
      failedCount: existing.failed_count,
    };
  }

  const subscribers = getConfirmedSubscribersForTopic("updates").filter((s) => !isReservedTestEmailDomain(s.email));
  if (subscribers.length === 0) {
    return {
      dispatched: false,
      skippedReason: "No confirmed subscribers matched website update notifications.",
      recipientCount: 0,
      sentCount: 0,
      failedCount: 0,
    };
  }

  const cfg = getSiteConfig();
  const cleanDomain = cfg.domain.replace(/\/$/, "");
  const targetUrl = toAbsoluteUrl(cleanDomain, ann.ctaUrl || "/") || `${cleanDomain}/`;

  const payload: RichBroadcastEmailPayload = {
    eyebrow: "WEBSITE & PLATFORM UPDATE",
    badge: ann.category,
    title: ann.title,
    subtitle: `${ann.priorityLevel} Priority Notification · ${cfg.companyName}`,
    summary: ann.message,
    metaTags: [ann.category, ann.priorityLevel],
    imageUrl: toAbsoluteUrl(cleanDomain, "/images/karvion-og.png"),
    imageAlt: ann.title,
    ctaLabel: ann.ctaText || "View Update on Website",
    ctaUrl: targetUrl,
    secondaryLinks: [
      { label: "Engineering Blog", url: `${cleanDomain}/blog/` },
      { label: "Services Directory", url: `${cleanDomain}/services/` },
      { label: "Trust Center", url: `${cleanDomain}/trust-center/` },
    ],
  };

  const recipients = subscribers.map((s) => ({
    email: s.email,
    name: s.subscriber_name || undefined,
    ...buildSubscriberLinks(cleanDomain, s.email),
  }));

  const subject = `[Website Update] ${ann.title} — ${cfg.companyName}`;
  const batchRes = await sendRichEmailBatch("website_update_notification", subject, recipients, payload);

  const deliveryStatus = batchRes.loggedOnly
    ? "LOGGED_NO_SMTP"
    : batchRes.failedCount > 0 && batchRes.sentCount === 0
      ? "FAILED"
      : batchRes.failedCount > 0
        ? "PARTIAL"
        : "SENT";

  recordNewsletterDelivery({
    eventKey,
    eventType: "website_update",
    title: ann.title,
    targetUrl,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    status: deliveryStatus,
  });
  await syncNewsletterToMongo();

  return {
    dispatched: true,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    loggedOnly: batchRes.loggedOnly,
  };
}

export async function sendCustomSubscriberBroadcast(input: {
  title: string;
  eyebrow?: string;
  summary: string;
  highlights?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  topicFilter?: "all" | "blog" | "updates";
}) {
  const subscribers = getConfirmedSubscribersForTopic(input.topicFilter || "all").filter((s) => !isReservedTestEmailDomain(s.email));
  if (subscribers.length === 0) {
    return { dispatched: false, skippedReason: "No confirmed subscribers available.", recipientCount: 0, sentCount: 0, failedCount: 0 };
  }

  const cfg = getSiteConfig();
  const cleanDomain = cfg.domain.replace(/\/$/, "");
  const targetUrl = toAbsoluteUrl(cleanDomain, input.ctaUrl || "/blog/") || `${cleanDomain}/blog/`;

  const payload: RichBroadcastEmailPayload = {
    eyebrow: input.eyebrow || "KARVION ENGINEERING DISPATCH",
    badge: "UPDATE",
    title: input.title,
    summary: input.summary,
    highlights: input.highlights?.filter(Boolean),
    imageUrl: toAbsoluteUrl(cleanDomain, "/images/karvion-og.png"),
    imageAlt: input.title,
    ctaLabel: input.ctaLabel || "Explore on Karvion",
    ctaUrl: targetUrl,
    secondaryLinks: [
      { label: "Latest Articles", url: `${cleanDomain}/blog/` },
      { label: "Services", url: `${cleanDomain}/services/` },
      { label: "Contact Team", url: `${cleanDomain}/contact/` },
    ],
  };

  const recipients = subscribers.map((s) => ({
    email: s.email,
    name: s.subscriber_name || undefined,
    ...buildSubscriberLinks(cleanDomain, s.email),
  }));

  const batchRes = await sendRichEmailBatch("custom_subscriber_broadcast", `${input.title} — ${cfg.companyName}`, recipients, payload);
  const deliveryStatus = batchRes.loggedOnly
    ? "LOGGED_NO_SMTP"
    : batchRes.failedCount > 0 && batchRes.sentCount === 0
      ? "FAILED"
      : batchRes.failedCount > 0
        ? "PARTIAL"
        : "SENT";

  recordNewsletterDelivery({
    eventKey: `custom:${Date.now()}:${crypto.randomBytes(4).toString("hex")}`,
    eventType: "custom_broadcast",
    title: input.title,
    targetUrl,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    status: deliveryStatus,
  });
  await syncNewsletterToMongo();

  return {
    dispatched: true,
    recipientCount: batchRes.recipientCount,
    sentCount: batchRes.sentCount,
    failedCount: batchRes.failedCount,
    loggedOnly: batchRes.loggedOnly,
  };
}
