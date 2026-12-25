import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { getEnquiryForTracking } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import {
  buildEnquiryTrackingTimeline,
  getEnquiryStatusPresentation,
  normalizeReferenceCode,
  verifyEnquiryTrackingToken,
} from "@/lib/tracking";

const TrackLookupSchema = z
  .object({
    referenceCode: z
      .string()
      .trim()
      .min(6, "Enter a valid enquiry reference number.")
      .max(64)
      .regex(/^KT-ENQ-\d{4}-\d{4}(?:-[A-F0-9]+)?$/i, "Reference number format must match KT-ENQ-YYYY-NNNN."),
    email: z.string().trim().email("Enter a valid email address.").max(160).optional().or(z.literal("")),
    token: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{32}$/i, "Invalid tracking token.")
      .optional()
      .or(z.literal("")),
  })
  .refine((d) => Boolean((d.email && d.email.length > 0) || (d.token && d.token.length > 0)), {
    message: "Provide either the email address used for submission or a valid tracking token.",
  });

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  Vary: "Origin",
};

const GENERIC_NOT_FOUND_MSG =
  "No matching enquiry was found. Please verify your reference number and email address or tracking link.";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`track-ip:${ip}`, 15, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many tracking lookups. Please wait a few minutes." } },
      { status: 429, headers: NO_CACHE_HEADERS }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = TrackLookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "Invalid tracking request.",
        },
      },
      { status: 400, headers: NO_CACHE_HEADERS }
    );
  }

  const normalizedRef = normalizeReferenceCode(parsed.data.referenceCode);
  if (!checkRateLimit(`track-ref:${ip}:${normalizedRef}`, 6, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many attempts for this reference number. Please wait before trying again." } },
      { status: 429, headers: NO_CACHE_HEADERS }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const row = getEnquiryForTracking(normalizedRef);
  if (!row) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: GENERIC_NOT_FOUND_MSG } },
      { status: 404, headers: NO_CACHE_HEADERS }
    );
  }

  const emailMatches =
    Boolean(parsed.data.email) &&
    parsed.data.email!.trim().toLowerCase() === String(row.email || "").trim().toLowerCase();
  const tokenMatches =
    Boolean(parsed.data.token) &&
    verifyEnquiryTrackingToken(
      {
        enquiryId: row.id,
        referenceCode: row.reference_code,
        email: row.email,
      },
      parsed.data.token!
    );

  if (!emailMatches && !tokenMatches) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: GENERIC_NOT_FOUND_MSG } },
      { status: 404, headers: NO_CACHE_HEADERS }
    );
  }

  const presentation = getEnquiryStatusPresentation(row.status);
  const timeline = buildEnquiryTrackingTimeline(row.status);

  // Return strictly minimal, non-sensitive tracking data (never expose internal notes, PII, or full brief)
  return NextResponse.json(
    {
      ok: true,
      data: {
        referenceCode: row.reference_code,
        submittedAt: row.created_at,
        lastUpdatedAt: row.updated_at,
        requiredService: row.required_service,
        projectTitle: row.project_title,
        status: presentation.label,
        tone: presentation.tone,
        summary: presentation.summary,
        nextSteps: presentation.nextSteps,
        timeline,
      },
    },
    { status: 200, headers: NO_CACHE_HEADERS }
  );
}
