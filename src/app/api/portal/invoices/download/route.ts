import { NextResponse } from "next/server";
import { getClientIp, getPortalSession } from "@/lib/auth";
import { getSiteConfig, logAudit } from "@/lib/db";
import { getClientInvoiceById } from "@/lib/ecosystem-db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

function esc(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(req: Request) {
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: { message: "Missing invoice id." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const inv = getClientInvoiceById(id);
  if (!inv) {
    return NextResponse.json({ ok: false, error: { message: "Invoice not found." } }, { status: 404 });
  }

  // Strict IDOR protection
  if (inv.clientEmail.toLowerCase() !== session.email.toLowerCase()) {
    logAudit(session.userId, "IDOR_BLOCKED_INVOICE", "ClientInvoice", id, undefined, getClientIp(req));
    return NextResponse.json({ ok: false, error: { message: "Access denied for this invoice." } }, { status: 403 });
  }

  const cfg = getSiteConfig();
  const safeNum = inv.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(inv.invoiceNumber)} — ${esc(cfg.companyName)}</title>
<style>
  body { font-family: Inter, Arial, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 36px; }
  .sheet { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 36px; }
  .top { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; }
  .brand { font-size: 20px; font-weight: 700; }
  .muted { color: #64748b; font-size: 13px; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #e0f2fe; color: #0369a1; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; }
  th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
  .total { font-size: 22px; font-weight: 700; text-align: right; margin-top: 12px; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">${esc(cfg.companyName)}</div>
        <div class="muted">Karvion Technologies Pvt Ltd · ${esc(cfg.officialEmail)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:16px;">${esc(inv.invoiceNumber)}</div>
        <div class="badge">${esc(inv.status)}</div>
      </div>
    </div>
    <p class="muted"><strong>Billed To:</strong> ${esc(session.fullName)} (${esc(inv.clientEmail)})<br/>
    ${inv.projectCode ? `<strong>Project Code:</strong> ${esc(inv.projectCode)}<br/>` : ""}
    ${inv.dueDate ? `<strong>Due Date:</strong> ${esc(inv.dueDate)}<br/>` : ""}
    ${inv.paidAt ? `<strong>Paid Date:</strong> ${esc(inv.paidAt)}<br/>` : ""}
    ${inv.receiptRef ? `<strong>Receipt Ref:</strong> ${esc(inv.receiptRef)}` : ""}</p>
    <table>
      <thead><tr><th>Item / Milestone</th><th>Description</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        <tr>
          <td><strong>${esc(inv.title)}</strong></td>
          <td>${esc(inv.description || "Verified milestone billing record")}</td>
          <td style="text-align:right;"><strong>${esc(inv.amountDisplay)}</strong></td>
        </tr>
      </tbody>
    </table>
    <div class="total">Total: ${esc(inv.amountDisplay)}</div>
    <p class="muted" style="margin-top:28px;">Verified administrative record from Karvion Client Portal. For billing inquiries contact ${esc(cfg.officialEmail)}.</p>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeNum}.html"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
