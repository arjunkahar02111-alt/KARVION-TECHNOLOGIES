import { NextResponse } from "next/server";
import { getPopupMediaBinaryById } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

const SAFE_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !/^[a-zA-Z0-9-]{8,80}$/.test(id)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await ensureMongoHydrated();
  let asset = getPopupMediaBinaryById(id);
  if (!asset) {
    await ensureMongoHydrated({ forceRefresh: true });
    asset = getPopupMediaBinaryById(id);
  }

  if (!asset || !SAFE_IMAGE_MIMES.has(asset.mimeType)) {
    return NextResponse.json({ ok: false, error: { message: "Image not found." } }, { status: 404 });
  }

  const etag = `"${asset.sha256}"`;
  if (req.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304 });
  }

  return new NextResponse(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.buffer.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${asset.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
    },
  });
}
