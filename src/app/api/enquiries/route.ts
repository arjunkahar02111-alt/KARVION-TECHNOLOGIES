import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/auth";
import { createEnquiry, getDb, getSiteConfig, recordAnalyticsEvent } from "@/lib/db";
import { recordCrmActivity, syncEnquiryToCrmEmail } from "@/lib/crm-db";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import { buildEnquiryTrackingUrl, generateEnquiryTrackingToken } from "@/lib/tracking";

const EnquirySchema = z.object({
  kind: z.string().min(2).max(40).default("Project"),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  organizationName: z.string().trim().max(140).optional().default(""),
  email: z.string().trim().email("Valid email address is required.").max(160),
  phoneCountryCode: z.string().trim().max(12).optional().default(""),
  phoneNumber: z.string().trim().max(32).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  clientType: z.string().trim().min(2).max(50),
  requiredService: z.string().trim().min(2).max(160),
  projectTitle: z.string().trim().min(2, "Project title is required.").max(180),
  projectDescription: z.string().trim().min(4, "Please describe your project requirement (at least 4 characters).").max(6000),
  estimatedBudget: z.string().trim().max(120).optional().default(""),
  expectedTimeline: z.string().trim().max(120).optional().default(""),
  preferredChannel: z.string().trim().min(2).max(40).default("Email"),
  attachmentId: z
    .string()
    .uuid()
    .nullish()
    .or(z.literal(""))
    .transform((v) => v || undefined),
  privacyConsent: z.literal(true, { error: () => "Privacy policy consent is required." }),
  additionalRequirements: z
    .record(z.string().max(60), z.string().trim().max(300))
    .optional(),
  utmSource: z.string().trim().max(80).optional().default(""),
  utmMedium: z.string().trim().max(80).optional().default(""),
  utmCampaign: z.string().trim().max(120).optional().default(""),
  sourcePath: z.string().trim().max(200).optional().default("/contact/"),
  websiteHp: z.string().optional().default(""),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`enq:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many enquiries. Please try again later." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = EnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "Invalid enquiry input.",
        },
      },
      { status: 400 }
    );
  }

  // Honeypot trap: silently accept bot spam without storing
  if (parsed.data.websiteHp && parsed.data.websiteHp.trim().length > 0) {
    return NextResponse.json({ ok: true, data: { referenceCode: "KT-ENQ-FILTERED" } });
  }

  // Short-window duplicate submission prevention (same sender + project title within 2 minutes)
  const dedupKey = `enq-dup:${parsed.data.email.toLowerCase()}:${parsed.data.projectTitle.toLowerCase()}`;
  if (!checkRateLimit(dedupKey, 1, 2 * 60 * 1000)) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "DUPLICATE_ENQUIRY",
          message: "This enquiry was just submitted. Please wait a couple of minutes before resubmitting.",
        },
      },
      { status: 409 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });

  const extraPairs = Object.entries(parsed.data.additionalRequirements || {})
    .map(([k, v]) => [k.trim(), String(v || "").trim()] as const)
    .filter(([k, v]) => k.length > 0 && v.length > 0)
    .slice(0, 10);

  const enrichedDescription =
    extraPairs.length > 0
      ? `${parsed.data.projectDescription}\n\nService-Specific Technical Parameters:\n${extraPairs
          .map(([k, v]) => `- ${k}: ${v}`)
          .join("\n")}`
      : parsed.data.projectDescription;

  const created = createEnquiry({
    kind: parsed.data.kind,
    fullName: parsed.data.fullName,
    organizationName: parsed.data.organizationName,
    email: parsed.data.email.toLowerCase(),
    phoneCountryCode: parsed.data.phoneCountryCode,
    phoneNumber: parsed.data.phoneNumber,
    country: parsed.data.country,
    clientType: parsed.data.clientType,
    requiredService: parsed.data.requiredService,
    projectTitle: parsed.data.projectTitle,
    projectDescription: enrichedDescription,
    estimatedBudget: parsed.data.estimatedBudget,
    expectedTimeline: parsed.data.expectedTimeline,
    preferredChannel: parsed.data.preferredChannel,
    attachmentId: parsed.data.attachmentId,
    additionalRequirements: extraPairs.length > 0 ? Object.fromEntries(extraPairs) : undefined,
    utmSource: parsed.data.utmSource,
    utmMedium: parsed.data.utmMedium,
    utmCampaign: parsed.data.utmCampaign,
    privacyConsent: parsed.data.privacyConsent,
    sourcePath: parsed.data.sourcePath,
    ipHash: hashIp(ip),
  });

  recordAnalyticsEvent("ENQUIRY_SUBMIT", parsed.data.sourcePath || "/contact/");

  try {
    const enqRow = getDb().prepare("SELECT * FROM enquiries WHERE id = ?").get(created.id) as
      | Record<string, unknown>
      | undefined;
    if (enqRow) {
      const synced = syncEnquiryToCrmEmail(enqRow as Parameters<typeof syncEnquiryToCrmEmail>[0]);
      recordCrmActivity({
        customerId: synced.customerId,
        enquiryId: created.id,
        emailId: synced.emailId,
        actorEmail: parsed.data.email.toLowerCase(),
        activityType: "ENQUIRY_SUBMITTED",
        title: `Submitted ${parsed.data.kind} enquiry (${created.referenceCode})`,
        detail: `${parsed.data.projectTitle} — ${parsed.data.requiredService}`,
        createdAt: created.createdAt,
      });
    }
  } catch {
    // Non-blocking CRM projection; enquiry row is already persisted
  }

  const cfg = getSiteConfig();
  const trackingToken = generateEnquiryTrackingToken({
    enquiryId: created.id,
    referenceCode: created.referenceCode,
    email: parsed.data.email.toLowerCase(),
  });
  const trackingUrl = buildEnquiryTrackingUrl(cfg.domain, created.referenceCode, trackingToken);

  const tplKey =
    parsed.data.kind === "Quote"
      ? "quote_acknowledgement"
      : parsed.data.kind === "Consultation"
        ? "consultation_acknowledgement"
        : "enquiry_acknowledgement";

  const clientMailRes = await sendTemplatedEmail(
    tplKey,
    parsed.data.email,
    {
      referenceCode: created.referenceCode,
      fullName: parsed.data.fullName,
      projectTitle: parsed.data.projectTitle,
      requiredService: parsed.data.requiredService,
      estimatedBudget: parsed.data.estimatedBudget || "",
      preferredChannel: parsed.data.preferredChannel,
      submittedAt: created.createdAt,
      trackingUrl,
    },
    {
      triggerEvent: "ENQUIRY_ACK",
      referenceCode: created.referenceCode,
      idempotencyKey: `enq-ack:${created.id}`,
    }
  );

  const phoneFormatted = [parsed.data.phoneCountryCode, parsed.data.phoneNumber].filter(Boolean).join(" ").trim();
  const adminTargetEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || cfg.officialEmail || "admin@karviontechnologies.in").trim();

  const adminMailRes = await sendTemplatedEmail(
    "enquiry_admin_alert",
    adminTargetEmail,
    {
      referenceCode: created.referenceCode,
      fullName: parsed.data.fullName,
      organization: parsed.data.organizationName || "",
      clientType: parsed.data.clientType,
      email: parsed.data.email,
      phone: phoneFormatted,
      projectTitle: parsed.data.projectTitle,
      requiredService: parsed.data.requiredService,
      estimatedBudget: parsed.data.estimatedBudget || "",
      expectedTimeline: parsed.data.expectedTimeline || "",
      preferredChannel: parsed.data.preferredChannel,
      projectDescription: enrichedDescription,
      submittedAt: created.createdAt,
      adminUrl: getAdminPortalUrl(cfg.domain),
    },
    {
      replyTo: parsed.data.email,
      triggerEvent: "ENQUIRY_ADMIN_ALERT",
      referenceCode: created.referenceCode,
      idempotencyKey: `enq-admin:${created.id}`,
    }
  );

  await syncCrmSnapshotToMongo();

  return NextResponse.json(
    {
      ok: true,
      data: {
        ...created,
        emailDispatch: {
          adminAlertSent: Boolean(adminMailRes.sent),
          clientAckSent: Boolean(clientMailRes.sent),
        },
      },
    },
    { status: 201 }
  );
}
