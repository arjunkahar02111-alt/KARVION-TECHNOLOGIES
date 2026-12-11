import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getCustomer360Profile, listCustomersFiltered, updateCustomerRecord } from "@/lib/crm-db";
import { logAudit } from "@/lib/db";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import type { EnquiryStatus } from "@/lib/types";

const CustomerPatchSchema = z.object({
  customerId: z.string().min(1),
  status: z.string().min(2).max(40).optional(),
  phone: z.string().max(48).optional(),
  companyName: z.string().max(140).optional(),
  noteText: z.string().max(2000).optional(),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated();

  const { searchParams } = new URL(req.url);
  const idOrEmail = searchParams.get("id") || searchParams.get("email");
  if (idOrEmail) {
    const profile = getCustomer360Profile(idOrEmail);
    if (!profile) {
      return NextResponse.json({ ok: false, error: { message: "Customer not found." } }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: profile });
  }

  const list = listCustomersFiltered({
    status: searchParams.get("status") || "All",
    q: searchParams.get("q") || undefined,
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 30),
  });
  return NextResponse.json({ ok: true, data: list });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = CustomerPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid customer update payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();

  const ok = updateCustomerRecord({
    customerId: parsed.data.customerId,
    status: parsed.data.status as EnquiryStatus | undefined,
    phone: parsed.data.phone,
    companyName: parsed.data.companyName,
    noteText: parsed.data.noteText,
    actorEmail: session.email,
  });

  if (!ok) {
    return NextResponse.json({ ok: false, error: { message: "Customer record not found." } }, { status: 404 });
  }

  logAudit(
    session.userId,
    "CRM_CUSTOMER_UPDATED",
    "Customer",
    parsed.data.customerId,
    { status: parsed.data.status, noteAdded: Boolean(parsed.data.noteText) },
    getClientIp(req)
  );

  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true });
}
