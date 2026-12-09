import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  addEnquiryNote,
  deleteEnquiry,
  getEnquiryNotes,
  listEnquiries,
  logAudit,
  updateEnquiryStatus,
} from "@/lib/db";
import type { EnquiryStatus } from "@/lib/types";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;
  const q = searchParams.get("q") || undefined;
  const rows = listEnquiries(status, q).map((r) => ({
    ...r,
    notes: getEnquiryNotes(String(r.id)),
  }));
  return NextResponse.json({ ok: true, data: rows });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !body.id) return NextResponse.json({ ok: false }, { status: 400 });

  if (body.status) {
    updateEnquiryStatus(body.id, body.status as EnquiryStatus, body.followUpAt ?? null);
    logAudit(session.userId, "ENQUIRY_STATUS_UPDATED", "Enquiry", body.id, { status: body.status }, getClientIp(req));
  }
  if (body.noteText && String(body.noteText).trim()) {
    addEnquiryNote(body.id, session.email, String(body.noteText).trim());
    logAudit(session.userId, "ENQUIRY_NOTE_ADDED", "Enquiry", body.id, undefined, getClientIp(req));
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });

  deleteEnquiry(id);
  logAudit(session.userId, "ENQUIRY_DELETED", "Enquiry", id, undefined, getClientIp(req));
  return NextResponse.json({ ok: true });
}
