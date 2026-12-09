import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { createTeamUser, listUsersForAdmin, logAudit, setTeamUserActive } from "@/lib/db";

const CreateUserSchema = z.object({
  email: z.string().email().max(160),
  fullName: z.string().min(2).max(120),
  password: z.string().min(8).max(120),
  role: z.enum(["ADMIN", "EDITOR", "CLIENT"]),
});

const ToggleUserSchema = z.object({
  userId: z.string().min(4),
  isActive: z.boolean(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: { message: "Admin privileges required." } }, { status: 403 });
  }
  return NextResponse.json({ ok: true, data: listUsersForAdmin() });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: { message: "Only Admin or Super Admin can manage users." } }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid user fields." } },
      { status: 400 }
    );
  }

  const result = createTeamUser(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: { message: result.reason } }, { status: 409 });
  }

  logAudit(session.userId, "ADMIN_USER_CREATED", "User", result.id, { email: parsed.data.email, role: parsed.data.role }, getClientIp(req));
  return NextResponse.json({ ok: true, data: { id: result.id } });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: { message: "Admin privileges required." } }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ToggleUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid update payload." } }, { status: 400 });
  }
  if (parsed.data.userId === session.userId) {
    return NextResponse.json({ ok: false, error: { message: "You cannot deactivate your own session account." } }, { status: 400 });
  }

  setTeamUserActive(parsed.data.userId, parsed.data.isActive);
  logAudit(session.userId, "ADMIN_USER_STATUS_CHANGED", "User", parsed.data.userId, { isActive: parsed.data.isActive }, getClientIp(req));
  return NextResponse.json({ ok: true });
}
