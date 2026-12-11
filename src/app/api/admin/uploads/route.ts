import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) return NextResponse.json({ ok: false, error: { message: "Missing attachment id." } }, { status: 400 });

  const row = getDb()
    .prepare("SELECT original_name, storage_key, mime_type FROM uploaded_files WHERE id = ?")
    .get(id) as { original_name: string; storage_key: string; mime_type: string } | undefined;

  if (!row) {
    return NextResponse.json({ ok: false, error: { message: "Attachment not found." } }, { status: 404 });
  }

  const safeKey = path.basename(row.storage_key);
  const candidates = [
    path.join(process.cwd(), "uploads", safeKey),
    path.join(os.tmpdir(), "karvion-uploads", safeKey),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    return NextResponse.json(
      { ok: false, error: { message: "Attachment file is no longer present on ephemeral storage." } },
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
    },
  });
}
