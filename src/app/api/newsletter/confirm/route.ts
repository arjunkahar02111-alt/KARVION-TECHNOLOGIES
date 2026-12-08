import { NextResponse } from "next/server";
import { confirmNewsletter } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  if (!token || !confirmNewsletter(token)) {
    return NextResponse.json({ ok: false, message: "Invalid or expired confirmation token." }, { status: 400 });
  }
  return NextResponse.redirect(new URL("/blog/?subscribed=1", req.url));
}
