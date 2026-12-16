import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, validateAttachmentBuffer, verifySameOrigin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ ok: false, error: { message: "No file uploaded." } }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const check = validateAttachmentBuffer(buf, file.type || "application/octet-stream");
  if (!check.valid) {
    return NextResponse.json({ ok: false, error: { message: check.reason || "Invalid file." } }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const safeExt = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, "").slice(0, 10) || ".bin";
  const storageKey = `${id}${safeExt}`;
  const preferredDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "karvion-uploads")
    : path.join(process.cwd(), "uploads");
  let uploadDir = preferredDir;
  try {
    fs.mkdirSync(preferredDir, { recursive: true });
    fs.accessSync(preferredDir, fs.constants.W_OK);
  } catch {
    uploadDir = path.join(os.tmpdir(), "karvion-uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadDir, storageKey), buf);

  getDb()
    .prepare(
      "INSERT INTO uploaded_files (id, original_name, storage_key, mime_type, size_bytes, sha256, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(id, file.name.slice(0, 160), storageKey, file.type || "application/octet-stream", buf.length, sha256, new Date().toISOString());

  logAudit(session.userId, "ADMIN_PORTAL_DOCUMENT_UPLOADED", "UploadedFile", id, { name: file.name }, getClientIp(req));

  return NextResponse.json({
    ok: true,
    data: { id, originalName: file.name, sizeBytes: buf.length },
  });
}
