import { NextResponse } from "next/server";
import {
  getSiteConfig,
  unsubscribeNewsletterByEmail,
  updateNewsletterPreferences,
  type NewsletterTopicPreference,
} from "@/lib/db";
import { ensureMongoHydrated, syncNewsletterToMongo } from "@/lib/mongodb";
import { verifySubscriberActionToken } from "@/lib/newsletter-broadcast";

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderPreferencesHtml(opts: {
  email: string;
  sig: string;
  domain: string;
  savedMessage?: string;
  activeTopic?: string;
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Notification Preferences | Karvion Technologies</title>
</head>
<body style="margin:0;padding:32px 16px;background:#0a0a0a;color:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#11151f;border:1px solid #243045;border-radius:24px;padding:32px;">
    <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#89aacc;margin-bottom:8px;">// NOTIFICATION PREFERENCES</div>
    <h1 style="margin:0 0 8px 0;font-size:24px;color:#ffffff;">Manage Your Karvion Alerts</h1>
    <p style="margin:0 0 20px 0;font-size:13px;color:#9ca3af;">Subscriber: <strong style="color:#ffffff;">${escapeHtml(opts.email)}</strong></p>
    ${
      opts.savedMessage
        ? `<div style="margin-bottom:18px;padding:12px 14px;border-radius:14px;background:#0f2920;border:1px solid #1e5b45;color:#6ee7b7;font-size:13px;">${escapeHtml(opts.savedMessage)}</div>`
        : ""
    }
    <form method="POST" action="/api/newsletter/preferences/?sig=${encodeURIComponent(opts.sig)}" style="display:flex;flex-direction:column;gap:12px;">
      <label style="display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:#0b0e15;border:1px solid #222c3f;cursor:pointer;">
        <input type="radio" name="topics" value="all" ${opts.activeTopic === "all" || !opts.activeTopic ? "checked" : ""} />
        <span><strong style="display:block;font-size:13.5px;color:#fff;">All Updates (Recommended)</strong><span style="font-size:12px;color:#9ca3af;">Instant emails for new blog guides, security advisories, and website updates.</span></span>
      </label>
      <label style="display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:#0b0e15;border:1px solid #222c3f;cursor:pointer;">
        <input type="radio" name="topics" value="blog" ${opts.activeTopic === "blog" ? "checked" : ""} />
        <span><strong style="display:block;font-size:13.5px;color:#fff;">Blog Articles &amp; Technical Guides Only</strong><span style="font-size:12px;color:#9ca3af;">Notified whenever a new engineering article or tutorial is published.</span></span>
      </label>
      <label style="display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:#0b0e15;border:1px solid #222c3f;cursor:pointer;">
        <input type="radio" name="topics" value="updates" ${opts.activeTopic === "updates" ? "checked" : ""} />
        <span><strong style="display:block;font-size:13.5px;color:#fff;">Website &amp; Platform Updates Only</strong><span style="font-size:12px;color:#9ca3af;">Announcements, new tools, and important service updates.</span></span>
      </label>
      <label style="display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:#190e12;border:1px solid #4d1f2a;cursor:pointer;">
        <input type="radio" name="topics" value="unsubscribe" ${opts.activeTopic === "unsubscribe" ? "checked" : ""} />
        <span><strong style="display:block;font-size:13.5px;color:#fca5a5;">Unsubscribe From All Emails</strong></span>
      </label>
      <button type="submit" style="margin-top:8px;padding:12px 20px;border-radius:999px;border:none;background:linear-gradient(90deg,#89aacc,#38bdf8);color:#06080c;font-weight:700;font-size:13.5px;cursor:pointer;">Save Preferences</button>
    </form>
    <div style="margin-top:20px;font-size:12px;">
      <a href="${escapeHtml(opts.domain.replace(/\/$/, ""))}/blog/" style="color:#89aacc;text-decoration:none;">&larr; Return to Karvion Blog</a>
    </div>
  </div>
</body>
</html>`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sig = (searchParams.get("sig") || "").trim();
  const verified = sig ? verifySubscriberActionToken(sig) : null;
  if (!verified || verified.action !== "prefs") {
    return NextResponse.json({ ok: false, message: "Invalid or expired preference link." }, { status: 400 });
  }
  const cfg = getSiteConfig();
  return new Response(renderPreferencesHtml({ email: verified.email, sig, domain: cfg.domain }), {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const sig = (searchParams.get("sig") || "").trim();
  const verified = sig ? verifySubscriberActionToken(sig) : null;
  if (!verified || verified.action !== "prefs") {
    return NextResponse.json({ ok: false, message: "Invalid or expired preference link." }, { status: 400 });
  }

  const formData = await req.formData().catch(() => null);
  const choice = String(formData?.get("topics") || "all");
  await ensureMongoHydrated({ forceRefresh: true });

  let savedMessage = "Preferences saved!";
  if (choice === "unsubscribe") {
    unsubscribeNewsletterByEmail(verified.email);
    savedMessage = "You have been unsubscribed from all notifications.";
  } else {
    const topic: NewsletterTopicPreference =
      choice === "blog" || choice === "updates" || choice === "all" ? choice : "all";
    updateNewsletterPreferences(verified.email, topic);
    savedMessage = `Preferences updated (${topic === "all" ? "All Updates" : topic === "blog" ? "Blog Guides Only" : "Website Updates Only"}).`;
  }
  await syncNewsletterToMongo();

  const cfg = getSiteConfig();
  return new Response(
    renderPreferencesHtml({
      email: verified.email,
      sig,
      domain: cfg.domain,
      savedMessage,
      activeTopic: choice,
    }),
    { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } }
  );
}
