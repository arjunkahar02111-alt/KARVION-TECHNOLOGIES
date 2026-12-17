import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { checkRateLimit, getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { deletePopupMediaById, listPopupMedia, logAudit, savePopupMedia } from "@/lib/db";
import { deletePopupMediaFromMongo, ensureMongoHydrated, syncPopupMediaToMongo } from "@/lib/mongodb";
import type { PopupMediaAsset } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024; // 3.5 MB safe serverless/MongoDB image limit

function detectSafeRasterImage(buf: Buffer): { valid: boolean; mimeType?: string; width: number; height: number; reason?: string } {
  if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) {
    return { valid: false, width: 0, height: 0, reason: "Image must be between 1 byte and 3.5 MB." };
  }

  const hex8 = buf.subarray(0, 8).toString("hex").toLowerCase();
  const ascii4 = buf.subarray(0, 4).toString("ascii");

  // PNG: 89 50 4E 47 0D 0A 1A 0A -> IHDR width/height at offsets 16..24
  if (hex8 === "89504e470d0a1a0a" && buf.length >= 24) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return { valid: true, mimeType: "image/png", width, height };
  }

  // JPEG: FF D8 FF
  if (hex8.startsWith("ffd8ff")) {
    let width = 0;
    let height = 0;
    let offset = 2;
    while (offset + 8 < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const len = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3 && offset + 9 < buf.length) {
        height = buf.readUInt16BE(offset + 5);
        width = buf.readUInt16BE(offset + 7);
        break;
      }
      if (len < 2) break;
      offset += 2 + len;
    }
    return { valid: true, mimeType: "image/jpeg", width, height };
  }

  // WEBP: RIFF....WEBP
  if (ascii4 === "RIFF" && buf.length >= 16 && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return { valid: true, mimeType: "image/webp", width: 0, height: 0 };
  }

  // GIF: GIF87a / GIF89a
  if ((ascii4 === "GIF8" && (buf.subarray(4, 6).toString("ascii") === "7a" || buf.subarray(4, 6).toString("ascii") === "9a")) && buf.length >= 10) {
    const width = buf.readUInt16LE(6);
    const height = buf.readUInt16LE(8);
    return { valid: true, mimeType: "image/gif", width, height };
  }

  return {
    valid: false,
    width: 0,
    height: 0,
    reason: "Unsupported image format. Upload PNG, JPG, WebP, or GIF only (SVG/scripts are blocked for security).",
  };
}

function listProjectPublicImages(): Array<{ url: string; name: string; folder: string }> {
  const root = path.join(process.cwd(), "public", "images");
  const out: Array<{ url: string; name: string; folder: string }> = [];
  const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);

  function walk(dir: string, relPrefix: string) {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (ent.name.startsWith(".")) continue;
      const abs = path.join(dir, ent.name);
      const rel = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
      if (ent.isDirectory()) {
        walk(abs, rel);
      } else if (allowedExts.has(path.extname(ent.name).toLowerCase())) {
        out.push({
          url: `/images/${rel.replace(/\\/g, "/")}`,
          name: ent.name,
          folder: relPrefix || "root",
        });
      }
    }
  }

  walk(root, "");
  return out;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  return NextResponse.json({
    ok: true,
    data: {
      uploaded: listPopupMedia(60),
      projectAssets: listProjectPublicImages(),
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const ip = getClientIp(req);
  if (!checkRateLimit(`popup-media:${ip}`, 40, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { message: "Upload rate limit reached." } }, { status: 429 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ ok: false, error: { message: "Invalid multipart form data." } }, { status: 400 });
  }

  const candidates: File[] = [];
  for (const [, value] of formData.entries()) {
    if (value instanceof File) candidates.push(value);
  }
  if (candidates.length === 0) {
    return NextResponse.json({ ok: false, error: { message: "Select one or more images to upload." } }, { status: 400 });
  }
  if (candidates.length > 8) {
    return NextResponse.json({ ok: false, error: { message: "Upload up to 8 images per batch." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const saved: PopupMediaAsset[] = [];

  for (const file of candidates) {
    const buf = Buffer.from(await file.arrayBuffer());
    const check = detectSafeRasterImage(buf);
    if (!check.valid || !check.mimeType) {
      return NextResponse.json(
        { ok: false, error: { message: `${file.name}: ${check.reason || "Invalid image."}` } },
        { status: 400 }
      );
    }
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    const safeName = (file.name || "popup-asset").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
    const asset = savePopupMedia({
      fileName: safeName,
      mimeType: check.mimeType,
      width: Number(formData.get("width")) || check.width,
      height: Number(formData.get("height")) || check.height,
      dataBase64: buf.toString("base64"),
      sizeBytes: buf.length,
      sha256,
    });
    saved.push(asset);
  }

  await syncPopupMediaToMongo();
  logAudit(
    session.userId,
    "POPUP_MEDIA_UPLOAD",
    "PopupMedia",
    saved.map((a) => a.id).join(","),
    { count: saved.length },
    ip
  );

  return NextResponse.json({
    ok: true,
    data: saved.length === 1 ? { asset: saved[0], assets: saved } : { asset: saved[0], assets: saved },
  });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: { message: "Media id is required." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const removed = deletePopupMediaById(id);
  if (!removed) {
    return NextResponse.json({ ok: false, error: { message: "Media asset not found." } }, { status: 404 });
  }
  await deletePopupMediaFromMongo(id);
  logAudit(session.userId, "POPUP_MEDIA_DELETE", "PopupMedia", id, undefined, getClientIp(req));
  return NextResponse.json({ ok: true });
}
