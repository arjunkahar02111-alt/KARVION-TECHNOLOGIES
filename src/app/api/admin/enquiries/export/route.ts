import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listEnquiries } from "@/lib/db";

function csvCell(val: unknown): string {
  const raw = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const rows = listEnquiries();
  const headers = [
    "reference_code",
    "kind",
    "full_name",
    "organization_name",
    "email",
    "country",
    "client_type",
    "required_service",
    "project_title",
    "estimated_budget",
    "status",
    "created_at",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(",")),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="karvion-enquiries.csv"',
    },
  });
}
