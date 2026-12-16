import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { getClientIp, getPortalSession } from "@/lib/auth";
import { getClientEngagements, getDb, logAudit } from "@/lib/db";
import { listClientInvoices } from "@/lib/ecosystem-db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const fileId = (searchParams.get("id") || "").trim();
  if (!fileId) {
    return NextResponse.json({ ok: false, error: { message: "Missing document id." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });

  // Strict IDOR verification: ensure requested fileId belongs to one of the client's own engagements or invoices
  const myEngagements = getClientEngagements(session.email, false);
  const myInvoices = listClientInvoices(session.email, false);

  const allowedFileIds = new Set<string>();
  for (const eng of myEngagements) {
    for (const deliv of eng.details.deliverables || []) {
      if (deliv.fileId) allowedFileIds.add(deliv.fileId);
    }
  }
  for (const inv of myInvoices) {
    if (inv.documentId) allowedFileIds.add(inv.documentId);
  }

  if (!allowedFileIds.has(fileId)) {
    logAudit(
      session.userId,
      "IDOR_BLOCKED_PORTAL_DOCUMENT",
      "UploadedFile",
      fileId,
      { email: session.email },
      getClientIp(req)
    );
    return NextResponse.json({ ok: false, error: { message: "Access denied for this document." } }, { status: 403 });
  }

  const row = getDb()
    .prepare("SELECT original_name, storage_key, mime_type FROM uploaded_files WHERE id = ?")
    .get(fileId) as { original_name: string; storage_key: string; mime_type: string } | undefined;

  if (!row) {
    return NextResponse.json({ ok: false, error: { message: "Document record not found." } }, { status: 404 });
  }

  const safeKey = path.basename(row.storage_key);
  const candidates = [
    path.join(process.cwd(), "uploads", safeKey),
    path.join(os.tmpdir(), "karvion-uploads", safeKey),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    return NextResponse.json(
      { ok: false, error: { message: "Document binary is unavailable on current ephemeral storage." } },
      { status: 404 }
    );
  }

  const bytes = fs.readFileSync(filePath);
  const safeName = row.original_name.replace(/["\r\n]/g, "_");
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": row.mime_type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
