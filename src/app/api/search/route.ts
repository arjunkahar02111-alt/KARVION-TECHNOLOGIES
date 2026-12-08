import { NextResponse } from "next/server";
import { globalSearch } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  if (q.trim().length < 2) {
    return NextResponse.json({ ok: true, data: [] });
  }
  return NextResponse.json({ ok: true, data: globalSearch(q) });
}
