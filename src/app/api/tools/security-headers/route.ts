import dns from "node:dns/promises";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth";

const DOMAIN_REGEX = /^(?!-)[a-zA-Z0-9-]{1,63}(?<!-)(\.(?!-)[a-zA-Z0-9-]{1,63}(?<!-))+$/;

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && parts[2] === 0) return true;
  if (a === 192 && b === 0 && parts[2] === 2) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && parts[2] === 100) return true;
  if (a === 203 && b === 0 && parts[2] === 113) return true;
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) return isPrivateOrReservedIpv4(ip);
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1") return true;
    if (lower.startsWith("::ffff:")) {
      const mapped = lower.slice(7);
      if (net.isIPv4(mapped)) return isPrivateOrReservedIpv4(mapped);
    }
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // ULA
    if (lower.startsWith("fe8") || lower.startsWith("fe9") || lower.startsWith("fea") || lower.startsWith("feb")) {
      return true; // link-local
    }
    if (lower.startsWith("ff")) return true; // multicast
    return false;
  }
  return true;
}

interface HeaderRule {
  key: string;
  label: string;
  weight: number;
  recommendation: string;
}

const SECURITY_HEADER_RULES: HeaderRule[] = [
  {
    key: "strict-transport-security",
    label: "Strict-Transport-Security (HSTS)",
    weight: 20,
    recommendation: "Set max-age=63072000; includeSubDomains; preload to prevent SSL stripping.",
  },
  {
    key: "content-security-policy",
    label: "Content-Security-Policy (CSP)",
    weight: 22,
    recommendation: "Define a strict CSP limiting script-src, object-src 'none', and frame-ancestors.",
  },
  {
    key: "x-frame-options",
    label: "X-Frame-Options",
    weight: 14,
    recommendation: "Set DENY or SAMEORIGIN (alongside CSP frame-ancestors) to prevent clickjacking.",
  },
  {
    key: "x-content-type-options",
    label: "X-Content-Type-Options",
    weight: 14,
    recommendation: "Set to nosniff to block MIME-type confusion attacks.",
  },
  {
    key: "referrer-policy",
    label: "Referrer-Policy",
    weight: 10,
    recommendation: "Set strict-origin-when-cross-origin or no-referrer to protect sensitive URL paths.",
  },
  {
    key: "permissions-policy",
    label: "Permissions-Policy",
    weight: 10,
    recommendation: "Restrict unused browser APIs such as camera=(), microphone=(), geolocation=().",
  },
  {
    key: "cross-origin-opener-policy",
    label: "Cross-Origin-Opener-Policy (COOP)",
    weight: 10,
    recommendation: "Set same-origin or same-origin-allow-popups to isolate browsing contexts.",
  },
];

function gradeFromScore(score: number): "A+" | "A" | "B" | "C" | "D" | "F" {
  if (score >= 95) return "A+";
  if (score >= 82) return "A";
  if (score >= 68) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

function inspectTlsAndHttp(
  hostname: string,
  targetIp: string,
  port: number,
  pathName: string
): Promise<{
  statusCode: number;
  headers: Record<string, string>;
  tlsInfo: {
    authorized: boolean;
    authorizationError: string | null;
    protocol: string | null;
    cipher: string | null;
    subjectCN: string | null;
    issuer: string | null;
    validFrom: string | null;
    validTo: string | null;
    daysRemaining: number | null;
    sanCount: number;
  };
}> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({
      host: targetIp,
      port,
      servername: hostname,
      rejectUnauthorized: false,
      timeout: 7000,
    });

    let settled = false;
    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(err);
    };

    socket.setTimeout(7000, () => fail(new Error("TLS connection timed out after 7 seconds.")));
    socket.on("error", fail);

    socket.on("secureConnect", () => {
      const cert = socket.getPeerCertificate(false);
      const cipher = socket.getCipher();
      const protocol = socket.getProtocol();
      const authorized = socket.authorized;
      const authorizationError = socket.authorizationError ? String(socket.authorizationError) : null;

      let daysRemaining: number | null = null;
      if (cert?.valid_to) {
        const expMs = Date.parse(cert.valid_to);
        if (!Number.isNaN(expMs)) {
          daysRemaining = Math.floor((expMs - Date.now()) / (1000 * 60 * 60 * 24));
        }
      }

      const sanRaw = typeof cert?.subjectaltname === "string" ? cert.subjectaltname : "";
      const sanCount = sanRaw ? sanRaw.split(",").length : 0;

      const tlsInfo = {
        authorized,
        authorizationError,
        protocol: protocol || null,
        cipher: cipher ? `${cipher.name} (${cipher.version})` : null,
        subjectCN: cert?.subject?.CN ? String(cert.subject.CN) : null,
        issuer: cert?.issuer?.O ? String(cert.issuer.O) : cert?.issuer?.CN ? String(cert.issuer.CN) : null,
        validFrom: cert?.valid_from || null,
        validTo: cert?.valid_to || null,
        daysRemaining,
        sanCount,
      };

      const req = https.request(
        {
          createConnection: () => socket,
          hostname,
          port,
          path: pathName || "/",
          method: "HEAD",
          headers: {
            Host: hostname,
            "User-Agent": "Karvion-SecurityHeaderChecker/1.0 (+https://www.karviontechnologies.in/free-tools/)",
            Accept: "*/*",
            Connection: "close",
          },
          timeout: 7000,
        },
        (res) => {
          const normalized: Record<string, string> = {};
          for (const [k, v] of Object.entries(res.headers)) {
            if (typeof v === "string") normalized[k.toLowerCase()] = v;
            else if (Array.isArray(v)) normalized[k.toLowerCase()] = v.join("; ");
          }
          res.resume();
          if (!settled) {
            settled = true;
            resolve({
              statusCode: res.statusCode || 0,
              headers: normalized,
              tlsInfo,
            });
          }
        }
      );

      req.on("timeout", () => fail(new Error("HTTP header request timed out.")));
      req.on("error", fail);
      req.end();
    });
  });
}

async function resolvePublicTarget(rawInput: string): Promise<{
  hostname: string;
  targetIp: string;
  targetPath: string;
  canonicalUrl: string;
}> {
  let parsedUrl: URL;
  try {
    const withScheme = /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`;
    parsedUrl = new URL(withScheme);
  } catch {
    throw new Error("Invalid domain or URL format.");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("Only HTTPS targets are permitted for security inspection.");
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  if (
    !hostname ||
    hostname.length > 253 ||
    net.isIP(hostname) !== 0 ||
    !DOMAIN_REGEX.test(hostname) ||
    hostname === "localhost" ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    throw new Error("Only valid public domain names are permitted.");
  }

  const port = parsedUrl.port ? Number(parsedUrl.port) : 443;
  if (port !== 443) {
    throw new Error("Only standard HTTPS port 443 targets are permitted.");
  }

  let resolvedIps: string[] = [];
  try {
    const records = await dns.lookup(hostname, { all: true, verbatim: true });
    resolvedIps = records.map((r) => r.address);
  } catch {
    throw new Error(`Could not resolve public DNS records for ${hostname}.`);
  }

  if (resolvedIps.length === 0 || resolvedIps.some((addr) => isPrivateOrReservedIp(addr))) {
    throw new Error("Resolved target points to a private or reserved network range.");
  }

  const targetPath = `${parsedUrl.pathname || "/"}${parsedUrl.search || ""}`;
  return {
    hostname,
    targetIp: resolvedIps[0],
    targetPath,
    canonicalUrl: `https://${hostname}${targetPath}`,
  };
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`sec-headers:${ip}`, 20, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Security checker rate limit exceeded. Try again in a few minutes." } },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const rawInput = (searchParams.get("target") || "").trim();
  if (!rawInput || rawInput.length > 300) {
    return NextResponse.json(
      { ok: false, error: { message: "Enter a public domain or HTTPS URL (e.g. karviontechnologies.in)." } },
      { status: 400 }
    );
  }

  let current: Awaited<ReturnType<typeof resolvePublicTarget>>;
  try {
    current = await resolvePublicTarget(rawInput);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid domain or URL format.";
    return NextResponse.json({ ok: false, error: { message } }, { status: 400 });
  }

  try {
    const redirects: Array<{ status: number; from: string; to: string }> = [];
    let result = await inspectTlsAndHttp(current.hostname, current.targetIp, 443, current.targetPath);

    for (let hop = 0; hop < 5; hop++) {
      const location = result.headers["location"];
      if (!location || ![301, 302, 303, 307, 308].includes(result.statusCode)) break;

      const nextUrl = new URL(location, current.canonicalUrl).toString();
      const nextTarget = await resolvePublicTarget(nextUrl);
      redirects.push({
        status: result.statusCode,
        from: current.canonicalUrl,
        to: nextTarget.canonicalUrl,
      });
      current = nextTarget;
      result = await inspectTlsAndHttp(current.hostname, current.targetIp, 443, current.targetPath);
    }

    let score = 0;
    const headerChecks = SECURITY_HEADER_RULES.map((rule) => {
      const value = result.headers[rule.key] || null;
      let status: "pass" | "warn" | "missing" = value ? "pass" : "missing";
      if (rule.key === "x-content-type-options" && value && value.toLowerCase() !== "nosniff") {
        status = "warn";
      }
      if (status === "pass") score += rule.weight;
      else if (status === "warn") score += Math.floor(rule.weight / 2);

      return {
        header: rule.key,
        label: rule.label,
        status,
        value,
        recommendation: status === "pass" ? null : rule.recommendation,
      };
    });

    const warnings: string[] = [];
    if (!result.tlsInfo.authorized) {
      score = Math.max(0, score - 25);
      warnings.push(`TLS trust issue: ${result.tlsInfo.authorizationError || "untrusted certificate chain"}`);
    }
    if (result.tlsInfo.daysRemaining !== null && result.tlsInfo.daysRemaining < 14) {
      warnings.push(`Certificate expires soon (${result.tlsInfo.daysRemaining} days remaining).`);
    }
    if (result.headers["x-powered-by"]) {
      score = Math.max(0, score - 5);
      warnings.push(`X-Powered-By header exposes stack details (${result.headers["x-powered-by"]}). Remove at proxy.`);
    }

    return NextResponse.json({
      ok: true,
      data: {
        target: current.canonicalUrl,
        hostname: current.hostname,
        resolvedIp: current.targetIp,
        httpStatus: result.statusCode,
        redirects,
        score,
        grade: gradeFromScore(score),
        tls: result.tlsInfo,
        headers: headerChecks,
        exposedHeaders: {
          server: result.headers["server"] || null,
          xPoweredBy: result.headers["x-powered-by"] || null,
        },
        warnings,
        checkedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Live HTTPS inspection failed.";
    return NextResponse.json({ ok: false, error: { message } }, { status: 502 });
  }
}
