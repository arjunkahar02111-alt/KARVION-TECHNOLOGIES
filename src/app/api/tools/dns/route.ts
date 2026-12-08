import dns from "node:dns/promises";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth";

const DOMAIN_REGEX = /^(?!-)[a-zA-Z0-9-]{1,63}(?<!-)(\.(?!-)[a-zA-Z0-9-]{1,63}(?<!-))+$/;

export async function GET(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`dns:${ip}`, 30, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "DNS lookup rate limit exceeded. Try again shortly." } },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const domain = (searchParams.get("domain") || "").trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];

  if (!domain || domain.length > 253 || !DOMAIN_REGEX.test(domain)) {
    return NextResponse.json(
      { ok: false, error: { message: "Enter a valid public domain name (e.g. karviontechnologies.in)." } },
      { status: 400 }
    );
  }

  if (
    domain.endsWith(".local") ||
    domain.endsWith(".internal") ||
    domain.endsWith(".localhost") ||
    domain === "localhost"
  ) {
    return NextResponse.json(
      { ok: false, error: { message: "Internal or reserved domains cannot be queried." } },
      { status: 400 }
    );
  }

  const [a, aaaa, mx, txt, ns] = await Promise.allSettled([
    dns.resolve4(domain),
    dns.resolve6(domain),
    dns.resolveMx(domain),
    dns.resolveTxt(domain),
    dns.resolveNs(domain),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      domain,
      A: a.status === "fulfilled" ? a.value : [],
      AAAA: aaaa.status === "fulfilled" ? aaaa.value : [],
      MX: mx.status === "fulfilled" ? mx.value : [],
      TXT: txt.status === "fulfilled" ? txt.value.map((parts) => parts.join("")) : [],
      NS: ns.status === "fulfilled" ? ns.value : [],
    },
  });
}
