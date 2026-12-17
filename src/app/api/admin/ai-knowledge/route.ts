import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { extractSafeDocumentText, retrieveUnifiedKnowledge } from "@/lib/ai-concierge";
import {
  deleteAiKnowledgeDocument,
  deleteAiKnowledgeEntry,
  listAiKnowledgeDocuments,
  listAiKnowledgeEntries,
  logAudit,
  saveAiKnowledgeDocument,
  saveAiKnowledgeEntry,
} from "@/lib/db";
import {
  deleteAiKnowledgeFromMongo,
  ensureMongoHydrated,
  syncAiConciergeToMongo,
} from "@/lib/mongodb";
import { sanitizePopupCtaUrl, sanitizeRichInlineText } from "@/lib/popups";
import type { AiKnowledgeCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set<AiKnowledgeCategory>([
  "Company Info",
  "Services",
  "Products",
  "Technical",
  "Business & Process",
  "Guidelines",
  "FAQs",
]);

function normalizeCategory(raw: unknown): AiKnowledgeCategory {
  if (typeof raw === "string" && ALLOWED_CATEGORIES.has(raw as AiKnowledgeCategory)) {
    return raw as AiKnowledgeCategory;
  }
  return "Technical";
}

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const { searchParams } = new URL(req.url);
  const previewQuery = (searchParams.get("previewQuery") || "").trim();

  return NextResponse.json({
    ok: true,
    data: {
      entries: listAiKnowledgeEntries(false),
      documents: listAiKnowledgeDocuments(),
      previewMatches: previewQuery ? retrieveUnifiedKnowledge(previewQuery, "/", 6) : [],
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const ip = getClientIp(req);
  const contentType = req.headers.get("content-type") || "";

  // Branch 1: Multipart document upload (PDF, TXT, Markdown) -> extract & store for review
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ ok: false, error: { message: "Document file is required." } }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const extracted = extractSafeDocumentText(buf, file.name, file.type || "text/plain");
    if (!extracted.ok) {
      return NextResponse.json({ ok: false, error: { message: extracted.error } }, { status: 400 });
    }
    const doc = saveAiKnowledgeDocument({
      fileName: file.name.slice(0, 140),
      mimeType: extracted.mimeType,
      sizeBytes: buf.length,
      extractedText: extracted.text,
      status: "PendingReview",
    });
    await syncAiConciergeToMongo();
    logAudit(session.userId, "AI_DOC_UPLOAD", "AiKnowledge", doc.id, { fileName: doc.fileName }, ip);
    return NextResponse.json({ ok: true, data: { document: doc } });
  }

  // Branch 2: Create or update knowledge entry JSON
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const title = sanitizeRichInlineText(String(body?.title || "")).trim().slice(0, 160);
  const content = sanitizeRichInlineText(String(body?.content || "")).trim().slice(0, 8000);
  if (!title || content.length < 10) {
    return NextResponse.json(
      { ok: false, error: { message: "Title and knowledge content (min 10 chars) are required." } },
      { status: 400 }
    );
  }
  const urlCheck = sanitizePopupCtaUrl(body?.sourceUrl || "/");
  const entry = saveAiKnowledgeEntry({
    id: typeof body?.id === "string" ? body.id.trim() : undefined,
    category: normalizeCategory(body?.category),
    title,
    content,
    source: sanitizeRichInlineText(String(body?.source || "Admin Entry")).slice(0, 100),
    sourceUrl: urlCheck.ok && urlCheck.normalized ? urlCheck.normalized : "/",
    status: body?.status === "Inactive" ? "Inactive" : "Active",
  });

  await syncAiConciergeToMongo();
  logAudit(session.userId, "AI_KB_SAVE", "AiKnowledge", entry.id, { title: entry.title }, ip);
  return NextResponse.json({ ok: true, data: { entry } });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: { message: "Invalid payload." } }, { status: 400 });

  await ensureMongoHydrated({ forceRefresh: true });
  const ip = getClientIp(req);

  // Approve uploaded document into active Knowledge Entry
  if (body.action === "approveDocument" && typeof body.docId === "string") {
    const doc = listAiKnowledgeDocuments().find((d) => d.id === body.docId);
    if (!doc) return NextResponse.json({ ok: false, error: { message: "Document not found." } }, { status: 404 });

    const reviewedText = sanitizeRichInlineText(String(body.extractedText || doc.extractedText)).trim().slice(0, 12000);
    const title = sanitizeRichInlineText(String(body.title || doc.fileName.replace(/\.[^.]+$/, ""))).trim().slice(0, 160);
    const urlCheck = sanitizePopupCtaUrl(body.sourceUrl || "/docs/");

    const entry = saveAiKnowledgeEntry({
      id: doc.entryId || undefined,
      category: normalizeCategory(body.category),
      title,
      content: reviewedText,
      source: `Document: ${doc.fileName}`,
      sourceUrl: urlCheck.ok && urlCheck.normalized ? urlCheck.normalized : "/docs/",
      docId: doc.id,
      status: "Active",
    });

    const updatedDoc = saveAiKnowledgeDocument({
      id: doc.id,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
      extractedText: reviewedText,
      status: "Approved",
      entryId: entry.id,
    });

    await syncAiConciergeToMongo();
    logAudit(session.userId, "AI_DOC_APPROVED", "AiKnowledge", entry.id, { docId: doc.id }, ip);
    return NextResponse.json({ ok: true, data: { entry, document: updatedDoc } });
  }

  // Toggle status or update entry
  const entryId = typeof body.id === "string" ? body.id.trim() : "";
  const existing = listAiKnowledgeEntries(false).find((e) => e.id === entryId);
  if (!existing) {
    return NextResponse.json({ ok: false, error: { message: "Knowledge entry not found." } }, { status: 404 });
  }

  const urlCheck = sanitizePopupCtaUrl(body.sourceUrl ?? existing.sourceUrl);
  const updated = saveAiKnowledgeEntry({
    id: existing.id,
    category: body.category ? normalizeCategory(body.category) : existing.category,
    title: typeof body.title === "string" ? sanitizeRichInlineText(body.title).trim().slice(0, 160) : existing.title,
    content: typeof body.content === "string" ? sanitizeRichInlineText(body.content).trim().slice(0, 8000) : existing.content,
    source: typeof body.source === "string" ? sanitizeRichInlineText(body.source).slice(0, 100) : existing.source,
    sourceUrl: urlCheck.ok && urlCheck.normalized ? urlCheck.normalized : existing.sourceUrl,
    docId: existing.docId,
    status: body.status === "Inactive" ? "Inactive" : body.status === "Active" ? "Active" : existing.status,
  });

  await syncAiConciergeToMongo();
  logAudit(session.userId, "AI_KB_UPDATE", "AiKnowledge", updated.id, { status: updated.status }, ip);
  return NextResponse.json({ ok: true, data: { entry: updated } });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  const kind = (searchParams.get("kind") || "entry").trim();
  if (!id) return NextResponse.json({ ok: false, error: { message: "id required." } }, { status: 400 });

  await ensureMongoHydrated();
  if (kind === "doc") {
    const ok = deleteAiKnowledgeDocument(id);
    await syncAiConciergeToMongo();
    return NextResponse.json({ ok });
  }

  const ok = deleteAiKnowledgeEntry(id);
  if (!ok) return NextResponse.json({ ok: false, error: { message: "Entry not found." } }, { status: 404 });
  await deleteAiKnowledgeFromMongo(id);
  logAudit(session.userId, "AI_KB_DELETE", "AiKnowledge", id, undefined, getClientIp(req));
  return NextResponse.json({ ok: true });
}
