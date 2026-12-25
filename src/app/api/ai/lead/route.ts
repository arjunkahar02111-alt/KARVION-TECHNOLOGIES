import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/auth";
import { createEnquiry, getDb, getSiteConfig, recordAnalyticsEvent, updateAiConversationLead } from "@/lib/db";
import { recordCrmActivity, syncEnquiryToCrmEmail } from "@/lib/crm-db";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncAiConciergeToMongo, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import { buildEnquiryTrackingUrl, generateEnquiryTrackingToken } from "@/lib/tracking";

const AiLeadSchema = z.object({
  mode: z.enum(["project_brief", "human_handoff"]).default("project_brief"),
  conversationId: z.string().trim().max(80).optional().default(""),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email address is required.").max(160),
  phoneNumber: z.string().trim().max(32).optional().default(""),
  preferredChannel: z.enum(["Email", "Phone", "Telegram", "WhatsApp"]).default("Email"),
  projectName: z.string().trim().min(2, "Project or topic title is required.").max(180),
  projectType: z.string().trim().max(120).optional().default("Custom Software / AI"),
  targetPlatform: z.string().trim().max(120).optional().default("Web / API"),
  techPreferences: z.string().trim().max(240).optional().default(""),
  features: z.array(z.string().max(80)).max(15).optional().default([]),
  projectDescription: z.string().trim().min(6, "Please include brief requirement details.").max(5000),
  estimatedBudget: z.string().trim().max(120).optional().default("To be discussed"),
  expectedTimeline: z.string().trim().max(120).optional().default("Flexible"),
  conversationSummary: z.string().trim().max(1500).optional().default(""),
  sourcePath: z.string().trim().max(180).optional().default("/"),
  privacyConsent: z.literal(true, { error: () => "Explicit privacy consent is required to submit." }),
  websiteHp: z.string().optional().default(""),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-lead:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Too many lead submissions. Please try again later." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = AiLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid inquiry data." } },
      { status: 400 }
    );
  }

  if (parsed.data.websiteHp && parsed.data.websiteHp.trim().length > 0) {
    return NextResponse.json({ ok: true, data: { referenceCode: "KT-AI-FILTERED" } });
  }

  const dedupKey = `ai-lead-dup:${parsed.data.email.toLowerCase()}:${parsed.data.projectName.toLowerCase()}`;
  if (!checkRateLimit(dedupKey, 1, 2 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "This inquiry was already submitted moments ago." } },
      { status: 409 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const ipHash = hashIp(ip);

  const fullDescription = [
    parsed.data.projectDescription,
    parsed.data.features.length > 0 ? `\nSelected Capabilities:\n- ${parsed.data.features.join("\n- ")}` : "",
    parsed.data.targetPlatform ? `\nTarget Platform: ${parsed.data.targetPlatform}` : "",
    parsed.data.techPreferences ? `Preferred Tech Stack: ${parsed.data.techPreferences}` : "",
    parsed.data.conversationSummary ? `\nAI Concierge Summary:\n${parsed.data.conversationSummary}` : "",
    "\nNote: Generated via KARVION AI Concierge. Indicative discussion brief only; formal quote follows review.",
  ]
    .filter(Boolean)
    .join("\n");

  const { id: enquiryId, referenceCode, createdAt } = createEnquiry({
    kind: parsed.data.mode === "human_handoff" ? "Support & Human Handoff" : "AI Concierge Project Brief",
    fullName: parsed.data.fullName,
    organizationName: "",
    email: parsed.data.email.toLowerCase(),
    phoneCountryCode: "",
    phoneNumber: parsed.data.phoneNumber,
    country: "",
    clientType: "Website Visitor",
    requiredService: parsed.data.projectType,
    projectTitle: parsed.data.projectName,
    projectDescription: fullDescription,
    estimatedBudget: parsed.data.estimatedBudget,
    expectedTimeline: parsed.data.expectedTimeline,
    preferredChannel: parsed.data.preferredChannel,
    privacyConsent: true,
    additionalRequirements: {
      source: "karvion_ai_concierge",
      mode: parsed.data.mode,
      conversationId: parsed.data.conversationId || "",
    },
    sourcePath: parsed.data.sourcePath,
    ipHash,
  });

  if (parsed.data.conversationId) {
    const store = await cookies();
    const sid = store.get("karvion_ai_sid")?.value || "";
    if (sid || true) {
      updateAiConversationLead(
        parsed.data.conversationId,
        parsed.data.mode === "human_handoff" ? "Handoff" : "Submitted",
        referenceCode
      );
    }
  }

  recordAnalyticsEvent("AI_CONCIERGE_LEAD", parsed.data.sourcePath);
  try {
    const enqRow = getDb().prepare("SELECT * FROM enquiries WHERE id = ?").get(enquiryId) as
      | Record<string, unknown>
      | undefined;
    if (enqRow) {
      const synced = syncEnquiryToCrmEmail(enqRow as Parameters<typeof syncEnquiryToCrmEmail>[0]);
      recordCrmActivity({
        customerId: synced.customerId,
        enquiryId,
        emailId: synced.emailId,
        actorEmail: parsed.data.email.toLowerCase(),
        activityType: "AI_CONCIERGE_LEAD",
        title: `AI Concierge ${parsed.data.mode === "human_handoff" ? "Human Handoff" : "Project Brief"} (${referenceCode})`,
        detail: parsed.data.projectName,
        createdAt,
      });
    }
  } catch {
    // Non-fatal CRM secondary index sync
  }

  const cfg = getSiteConfig();
  const trackingToken = generateEnquiryTrackingToken({
    enquiryId,
    referenceCode,
    email: parsed.data.email.toLowerCase(),
  });
  const trackingUrl = buildEnquiryTrackingUrl(cfg.domain, referenceCode, trackingToken);
  const adminTargetEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || cfg.officialEmail || "admin@karviontechnologies.in").trim();

  await Promise.all([
    sendTemplatedEmail(
      "enquiry_acknowledgement",
      parsed.data.email,
      {
        fullName: parsed.data.fullName,
        referenceCode,
        requiredService: parsed.data.projectType,
        projectTitle: parsed.data.projectName,
        preferredChannel: parsed.data.preferredChannel,
        submittedAt: createdAt,
        trackingUrl,
      },
      {
        triggerEvent: "AI_CONCIERGE_ACK",
        referenceCode,
        idempotencyKey: `ai-ack:${enquiryId}`,
      }
    ),
    sendTemplatedEmail(
      "enquiry_admin_alert",
      adminTargetEmail,
      {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phoneNumber || "",
        clientType: "Website Visitor",
        referenceCode,
        requiredService: parsed.data.projectType,
        projectTitle: parsed.data.projectName,
        estimatedBudget: parsed.data.estimatedBudget,
        expectedTimeline: parsed.data.expectedTimeline,
        preferredChannel: parsed.data.preferredChannel,
        projectDescription: fullDescription,
        submittedAt: createdAt,
        adminUrl: getAdminPortalUrl(cfg.domain),
      },
      {
        replyTo: parsed.data.email,
        triggerEvent: "AI_CONCIERGE_ADMIN_ALERT",
        referenceCode,
        idempotencyKey: `ai-admin:${enquiryId}`,
      }
    ),
  ]).catch(() => {});

  await Promise.all([syncCrmSnapshotToMongo(), syncAiConciergeToMongo()]);

  return NextResponse.json({
    ok: true,
    data: {
      referenceCode,
      message:
        parsed.data.mode === "human_handoff"
          ? `Your handoff request has been logged cleanly (Reference: ${referenceCode}). Our human team will review your conversation summary and respond via ${parsed.data.preferredChannel}.`
          : `Project brief submitted to KARVION TECHNOLOGIES (Reference: ${referenceCode}). Note: submitting this brief is for scope review and does not automatically constitute a binding quotation.`,
    },
  });
}
