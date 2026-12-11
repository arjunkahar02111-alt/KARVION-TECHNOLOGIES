import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listEnquiriesFiltered } from "@/lib/crm-db";
import { ensureMongoHydrated } from "@/lib/mongodb";

function csvCell(val: unknown): string {
  const raw = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatIstForCsv(iso?: unknown): string {
  if (!iso) return "";
  const d = new Date(String(iso));
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(d);
}

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated();

  const { searchParams } = new URL(req.url);
  const result = listEnquiriesFiltered({
    status: searchParams.get("status") || undefined,
    category: searchParams.get("category") || undefined,
    archived: (searchParams.get("archived") as "active" | "archived" | "all") || "all",
    datePreset: searchParams.get("datePreset") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    sort: searchParams.get("sort") === "oldest" ? "oldest" : "newest",
    q: searchParams.get("q") || undefined,
    page: 1,
    pageSize: 100,
  });

  const headers = [
    "reference_code",
    "kind",
    "category",
    "full_name",
    "organization_name",
    "email",
    "phone",
    "country",
    "client_type",
    "required_service",
    "project_title",
    "project_description",
    "estimated_budget",
    "expected_timeline",
    "preferred_channel",
    "status",
    "is_important",
    "is_archived",
    "received_at_ist",
    "created_at_utc",
  ];

  const lines = [
    headers.join(","),
    ...result.items.map((r) => {
      const rec = r as Record<string, unknown>;
      const phone = [rec.phone_country_code, rec.phone_number].filter(Boolean).join(" ").trim();
      const values: Record<string, unknown> = {
        ...rec,
        category: rec.category || "Inquiry",
        phone,
        is_important: Number(rec.is_important) === 1 ? "Yes" : "No",
        is_archived: Number(rec.is_archived) === 1 ? "Yes" : "No",
        received_at_ist: formatIstForCsv(rec.received_at || rec.created_at),
        created_at_utc: rec.created_at,
      };
      return headers.map((h) => csvCell(values[h])).join(",");
    }),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="karvion-enquiries.csv"',
    },
  });
}
