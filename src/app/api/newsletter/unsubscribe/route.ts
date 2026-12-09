import { NextResponse } from "next/server";
import { z } from "zod";
import { unsubscribeNewsletterByEmail, unsubscribeNewsletterByToken } from "@/lib/db";

const UnsubSchema = z.object({
  email: z.string().trim().email("Valid email required.").max(160),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  if (!token || !unsubscribeNewsletterByToken(token)) {
    return NextResponse.json({ ok: false, message: "Invalid or expired unsubscribe token." }, { status: 400 });
  }
  return NextResponse.redirect(new URL("/blog/?unsubscribed=1", req.url));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = UnsubSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid email." } },
      { status: 400 }
    );
  }
  unsubscribeNewsletterByEmail(parsed.data.email);
  return NextResponse.json({ ok: true, data: { message: "If subscribed, your email has been unsubscribed." } });
}
