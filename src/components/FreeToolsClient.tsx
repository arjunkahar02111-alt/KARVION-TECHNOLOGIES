"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Key, Shield, Wrench } from "lucide-react";

import { SecurityHeaderChecker } from "@/components/SecurityHeaderChecker";
import { ToolAiAdvisorBox } from "@/components/ToolAiAdvisorBox";

type ToolId =
  | "security-headers"
  | "password"
  | "json"
  | "jwt"
  | "encoding"
  | "hash"
  | "subnet"
  | "regex"
  | "minify"
  | "timestamp"
  | "cron"
  | "csv"
  | "dns";

const TOOL_TABS: Array<{ id: ToolId; label: string }> = [
  { id: "security-headers", label: "Security Headers & TLS" },
  { id: "password", label: "Password Strength & Gen" },
  { id: "json", label: "JSON Formatter" },
  { id: "jwt", label: "JWT Decoder" },
  { id: "encoding", label: "Base64 & URL" },
  { id: "hash", label: "Hash & UUID" },
  { id: "subnet", label: "IP Subnet Calc" },
  { id: "regex", label: "Regex Tester" },
  { id: "minify", label: "Code Minifier" },
  { id: "timestamp", label: "Timestamp" },
  { id: "cron", label: "Cron Builder" },
  { id: "csv", label: "CSV → JSON" },
  { id: "dns", label: "Public DNS Lookup" },
];

const SECURITY_NETWORK_IDS: ToolId[] = ["security-headers", "dns", "password", "subnet"];

const TOOL_GROUPS: Array<{ title: string; items: Array<{ id: ToolId; label: string }> }> = [
  {
    title: "Security & Network Diagnostics",
    items: TOOL_TABS.filter((t) => SECURITY_NETWORK_IDS.includes(t.id)),
  },
  {
    title: "Developer Formatters & Cryptography",
    items: TOOL_TABS.filter((t) => !SECURITY_NETWORK_IDS.includes(t.id)),
  },
];

function evaluatePassword(pw: string) {
  let score = 0;
  const checks = {
    length12: pw.length >= 12,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  Object.values(checks).forEach((v) => v && score++);
  if (pw.length >= 16) score++;
  const label = score >= 5 ? "Strong" : score >= 3 ? "Moderate" : pw.length > 0 ? "Weak" : "Empty";
  return { score, label, checks };
}

function decodeBase64Url(str: string) {
  const pad = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = pad + "=".repeat((4 - (pad.length % 4)) % 4);
  return decodeURIComponent(
    Array.prototype.map
      .call(atob(padded), (c: string) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
}

function calcSubnet(cidrInput: string) {
  const [ipStr, prefixStr] = cidrInput.trim().split("/");
  const prefix = Number(prefixStr);
  const parts = (ipStr || "").split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => isNaN(n) || n < 0 || n > 255) || isNaN(prefix) || prefix < 0 || prefix > 32) {
    return null;
  }
  const ipNum = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const net = (ipNum & mask) >>> 0;
  const bcast = (net | (~mask >>> 0)) >>> 0;
  const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, total - 2);
  return {
    network: toIp(net),
    mask: toIp(mask),
    broadcast: toIp(bcast),
    firstHost: prefix >= 31 ? toIp(net) : toIp(net + 1),
    lastHost: prefix >= 31 ? toIp(bcast) : toIp(bcast - 1),
    usableHosts: usable,
  };
}

export function FreeToolsClient() {
  const [active, setActive] = useState<ToolId>("security-headers");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("tool");
    if (param && TOOL_TABS.some((t) => t.id === param)) {
      setActive(param as ToolId);
    }
  }, []);

  const selectTool = (id: ToolId) => {
    setActive(id);
    const url = new URL(window.location.href);
    if (id === "security-headers") url.searchParams.delete("tool");
    else url.searchParams.set("tool", id);
    window.history.replaceState({}, "", url.pathname + url.search);
  };

  // Password
  const [pw, setPw] = useState("");
  const [pwLen, setPwLen] = useState(18);

  // JSON
  const [jsonIn, setJsonIn] = useState('{"company":"Karvion Technologies","services":["Cybersecurity","AI","APIs"]}');
  const [jsonOut, setJsonOut] = useState("");
  const [jsonErr, setJsonErr] = useState("");

  // JWT (constructed dynamically as an unsigned demo payload without static token literals)
  const [jwtIn, setJwtIn] = useState(() => {
    if (typeof window === "undefined") return "";
    const enc = (obj: object) => btoa(JSON.stringify(obj)).replace(/=+$/, "");
    return `${enc({ alg: "HS256", typ: "JWT" })}.${enc({ sub: "demo_user", org: "Karvion" })}.demo_signature`;
  });

  // Encoding
  const [encIn, setEncIn] = useState("Karvion Technologies · https://www.karviontechnologies.in/");
  const [encOut, setEncOut] = useState("");

  // Hash & UUID
  const [hashIn, setHashIn] = useState("karvion-technologies");
  const [hashOut, setHashOut] = useState("");
  const [uuidVal, setUuidVal] = useState("");

  // Subnet
  const [cidr, setCidr] = useState("192.168.10.24/24");

  // Regex
  const [rxPat, setRxPat] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
  const [rxFlags, setRxFlags] = useState("g");
  const [rxText, setRxText] = useState("Contact admin@karviontechnologies.in or dev@example.org");

  // Minifier
  const [minIn, setMinIn] = useState("<div class=\"card\">\n  <!-- sample -->\n  <h1>Karvion</h1>\n</div>");
  const [minOut, setMinOut] = useState("");

  // Timestamp
  const [tsIn, setTsIn] = useState("");
  useEffect(() => {
    setTsIn((prev) => prev || String(Math.floor(Date.now() / 1000)));
  }, []);

  // Cron
  const [cronParts, setCronParts] = useState({ min: "0", hour: "2", dom: "*", mon: "*", dow: "*" });

  // CSV -> JSON
  const [csvIn, setCsvIn] = useState("service,division,status\nPentesting,Cybersecurity,Available\nAPI Gateway,APIs,In Development");
  const [csvOut, setCsvOut] = useState("");

  // DNS
  const [dnsDomain, setDnsDomain] = useState("karviontechnologies.in");
  const [dnsData, setDnsData] = useState<Record<string, unknown> | null>(null);
  const [dnsErr, setDnsErr] = useState("");
  const [dnsLoading, setDnsLoading] = useState(false);

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const generatePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+";
    const arr = new Uint32Array(pwLen);
    crypto.getRandomValues(arr);
    setPw(Array.from(arr, (x) => chars[x % chars.length]).join(""));
  };

  const computeSha = async (alg: "SHA-256" | "SHA-512" | "SHA-1") => {
    const buf = new TextEncoder().encode(hashIn);
    const digest = await crypto.subtle.digest(alg, buf);
    setHashOut(Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(""));
  };

  const pwEval = evaluatePassword(pw);
  const subnet = calcSubnet(cidr);

  let jwtParsed: { header?: string; payload?: string; error?: string } = {};
  try {
    const parts = jwtIn.trim().split(".");
    if (parts.length < 2) throw new Error("JWT must contain header.payload[.signature]");
    jwtParsed = {
      header: JSON.stringify(JSON.parse(decodeBase64Url(parts[0])), null, 2),
      payload: JSON.stringify(JSON.parse(decodeBase64Url(parts[1])), null, 2),
    };
  } catch (err) {
    jwtParsed = { error: err instanceof Error ? err.message : "Invalid JWT" };
  }

  let rxMatches: string[] = [];
  let rxErr = "";
  try {
    const re = new RegExp(rxPat, rxFlags);
    rxMatches = rxText.match(re) || [];
  } catch (err) {
    rxErr = err instanceof Error ? err.message : "Invalid regex";
  }

  const tsNum = Number(tsIn);
  const tsIso = !isNaN(tsNum) ? new Date(tsNum < 1e12 ? tsNum * 1000 : tsNum).toISOString() : "Invalid timestamp";

  return (
    <div className="space-y-8">
      <div className="p-4 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/25 text-xs text-neutral-200 flex items-center gap-2.5">
        <Shield className="w-4 h-4 text-[#89AACC] shrink-0" />
        <span>
          Privacy-First Architecture: Password checks, hashing, JWT decoding, JSON, Regex, and subnet utilities execute{" "}
          <strong>100% locally in your browser</strong>—no secrets or inputs leave your device. Only Public DNS Lookup queries public DNS records.
        </span>
      </div>

      <div className="space-y-4">
        {TOOL_GROUPS.map((grp) => (
          <div key={grp.title} className="space-y-2">
            <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              {grp.title}
            </div>
            <div className="flex flex-wrap gap-2">
              {grp.items.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTool(t.id)}
                  className={`px-3.5 py-2 rounded-full text-xs cursor-pointer transition-colors ${
                    active === t.id
                      ? "bg-white text-black font-semibold"
                      : "liquid-glass text-neutral-300 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
        {active === "password" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-[#89AACC]" /> Browser-Side Password Strength &amp; Generator
            </h2>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                aria-label="Password to check or generate"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="Type or generate a password (stays local)..."
                className="flex-1 bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-base sm:text-xs font-mono-tech text-white placeholder-neutral-400 min-w-[240px]"
              />
              <input
                type="number"
                aria-label="Generated password length"
                min={8}
                max={64}
                value={pwLen}
                onChange={(e) => setPwLen(Number(e.target.value))}
                className="w-20 bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white"
              />
              <button type="button" onClick={generatePassword} className="px-4 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                Generate CSPRNG
              </button>
              {pw ? (
                <button type="button" onClick={() => copyText(pw)} className="px-4 py-2.5 rounded-full liquid-glass text-xs text-white cursor-pointer">
                  {copied ? "Copied" : "Copy"}
                </button>
              ) : null}
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs space-y-2">
              <div>
                Strength Rating: <strong className="text-[#89AACC]">{pwEval.label}</strong> ({pw.length} characters)
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                {Object.entries(pwEval.checks).map(([k, ok]) => (
                  <span key={k} className={`px-2.5 py-1 rounded-full border ${ok ? "border-emerald-500/40 text-emerald-300" : "border-white/10 text-neutral-400"}`}>
                    {k}: {ok ? "Yes" : "No"}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {active === "json" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">JSON Formatter, Validator &amp; Minifier</h2>
            <textarea rows={6} aria-label="JSON input" value={jsonIn} onChange={(e) => setJsonIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3.5 text-base sm:text-xs font-mono-tech text-white" />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  try {
                    setJsonOut(JSON.stringify(JSON.parse(jsonIn), null, 2));
                    setJsonErr("");
                  } catch (e) {
                    setJsonErr(e instanceof Error ? e.message : "Invalid JSON");
                  }
                }}
                className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                Format (2-space)
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    setJsonOut(JSON.stringify(JSON.parse(jsonIn)));
                    setJsonErr("");
                  } catch (e) {
                    setJsonErr(e instanceof Error ? e.message : "Invalid JSON");
                  }
                }}
                className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer"
              >
                Minify JSON
              </button>
              {jsonOut ? (
                <button type="button" onClick={() => copyText(jsonOut)} className="px-4 py-2 rounded-full liquid-glass text-xs text-[#89AACC] cursor-pointer">
                  {copied ? "Copied" : "Copy Output"}
                </button>
              ) : null}
            </div>
            {jsonErr ? <p className="text-xs text-red-400">{jsonErr}</p> : null}
            {jsonOut ? <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-emerald-300 overflow-x-auto">{jsonOut}</pre> : null}
          </div>
        )}

        {active === "jwt" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Local JWT Decoder</h2>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Important: Decoding inspects Base64URL header &amp; payload claims locally. It does NOT verify cryptographic signatures.</span>
            </div>
            <textarea rows={3} aria-label="JWT token input" value={jwtIn} onChange={(e) => setJwtIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            {jwtParsed.error ? (
              <p className="text-xs text-red-400">{jwtParsed.error}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-[#89AACC] overflow-x-auto">{jwtParsed.header}</pre>
                <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-emerald-300 overflow-x-auto">{jwtParsed.payload}</pre>
              </div>
            )}
          </div>
        )}

        {active === "encoding" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Base64 &amp; URL Encoder / Decoder</h2>
            <textarea rows={3} aria-label="Text to encode or decode" value={encIn} onChange={(e) => setEncIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setEncOut(btoa(unescape(encodeURIComponent(encIn))))} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">Base64 Encode</button>
              <button type="button" onClick={() => { try { setEncOut(decodeURIComponent(escape(atob(encIn)))); } catch { setEncOut("Invalid Base64"); } }} className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer">Base64 Decode</button>
              <button type="button" onClick={() => setEncOut(encodeURIComponent(encIn))} className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer">URL Encode</button>
              <button type="button" onClick={() => { try { setEncOut(decodeURIComponent(encIn)); } catch { setEncOut("Invalid URL encoding"); } }} className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer">URL Decode</button>
            </div>
            {encOut ? <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-neutral-200 overflow-x-auto">{encOut}</pre> : null}
          </div>
        )}

        {active === "hash" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Web Crypto Hash &amp; UUID Generator</h2>
            <input type="text" aria-label="Input text to hash" value={hashIn} onChange={(e) => setHashIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono-tech text-white" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => computeSha("SHA-256")} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">SHA-256</button>
              <button type="button" onClick={() => computeSha("SHA-512")} className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer">SHA-512</button>
              <button type="button" onClick={() => setUuidVal(crypto.randomUUID())} className="px-4 py-2 rounded-full liquid-glass text-xs text-[#89AACC] cursor-pointer">Generate UUID v4</button>
            </div>
            {hashOut ? <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech break-all text-emerald-300">{hashOut}</div> : null}
            {uuidVal ? <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-[#89AACC]">UUID: {uuidVal}</div> : null}
          </div>
        )}

        {active === "subnet" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">IPv4 CIDR / Subnet Calculator</h2>
            <input type="text" aria-label="IPv4 CIDR block" value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="192.168.1.0/24" className="w-full max-w-sm bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono-tech text-white" />
            {subnet ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {Object.entries(subnet).map(([k, v]) => (
                  <div key={k} className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="text-[10px] font-mono-tech uppercase text-neutral-400">{k}</div>
                    <div className="text-sm font-mono-tech text-[#89AACC] mt-0.5">{String(v)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-red-400">Enter valid IPv4 CIDR notation (e.g. 10.0.0.0/24).</p>
            )}
          </div>
        )}

        {active === "regex" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">JavaScript Regex Tester</h2>
            <div className="flex gap-2">
              <input type="text" aria-label="Regex pattern" value={rxPat} onChange={(e) => setRxPat(e.target.value)} className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono-tech text-white" />
              <input type="text" aria-label="Regex flags" value={rxFlags} onChange={(e) => setRxFlags(e.target.value)} className="w-20 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white" />
            </div>
            <textarea rows={3} aria-label="Test text for regex" value={rxText} onChange={(e) => setRxText(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            {rxErr ? <p className="text-xs text-red-400">{rxErr}</p> : (
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-emerald-300">
                Matches ({rxMatches.length}): {JSON.stringify(rxMatches)}
              </div>
            )}
          </div>
        )}

        {active === "minify" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Local HTML / CSS / JS Minifier</h2>
            <textarea rows={4} aria-label="Code input to minify" value={minIn} onChange={(e) => setMinIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            <button
              type="button"
              onClick={() => setMinOut(minIn.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/>\s+</g, "><").trim())}
              className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
            >
              Minify Code
            </button>
            {minOut ? <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-neutral-200 overflow-x-auto">{minOut}</pre> : null}
          </div>
        )}

        {active === "timestamp" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Unix Timestamp Converter</h2>
            <div className="flex gap-2">
              <input type="text" aria-label="Unix timestamp" value={tsIn} onChange={(e) => setTsIn(e.target.value)} className="flex-1 max-w-xs bg-white/5 border border-white/15 rounded-xl px-4 py-2 text-xs font-mono-tech text-white" />
              <button type="button" onClick={() => setTsIn(String(Math.floor(Date.now() / 1000)))} className="px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer">Now</button>
            </div>
            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-[#89AACC]">UTC / ISO-8601: {tsIso}</div>
          </div>
        )}

        {active === "cron" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Cron Schedule Builder</h2>
            <div className="grid grid-cols-5 gap-2 max-w-lg">
              {(["min", "hour", "dom", "mon", "dow"] as const).map((k) => (
                <div key={k}>
                  <label className="block text-[10px] font-mono-tech uppercase text-neutral-400 mb-1">{k}</label>
                  <input
                    type="text"
                    aria-label={`Cron ${k}`}
                    value={cronParts[k]}
                    onChange={(e) => setCronParts({ ...cronParts, [k]: e.target.value })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white text-center"
                  />
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-sm font-mono-tech text-emerald-300">
              {`${cronParts.min} ${cronParts.hour} ${cronParts.dom} ${cronParts.mon} ${cronParts.dow}`}
            </div>
          </div>
        )}

        {active === "csv" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">CSV to JSON Converter</h2>
            <textarea rows={4} aria-label="CSV input" value={csvIn} onChange={(e) => setCsvIn(e.target.value)} className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs font-mono-tech text-white" />
            <button
              type="button"
              onClick={() => {
                const lines = csvIn.trim().split(/\r?\n/);
                if (lines.length < 2) return setCsvOut("[]");
                const hdrs = lines[0].split(",").map((s) => s.trim());
                const rows = lines.slice(1).map((line) => {
                  const vals = line.split(",");
                  const obj: Record<string, string> = {};
                  hdrs.forEach((h, i) => (obj[h] = (vals[i] || "").trim()));
                  return obj;
                });
                setCsvOut(JSON.stringify(rows, null, 2));
              }}
              className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
            >
              Convert to JSON
            </button>
            {csvOut ? <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-emerald-300 overflow-x-auto">{csvOut}</pre> : null}
          </div>
        )}

        {active === "security-headers" && <SecurityHeaderChecker />}

        {active === "dns" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Public DNS Record Inspector</h2>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Public domain for DNS lookup"
                value={dnsDomain}
                onChange={(e) => setDnsDomain(e.target.value)}
                placeholder="example.com"
                className="flex-1 max-w-md bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono-tech text-white"
              />
              <button
                type="button"
                disabled={dnsLoading}
                onClick={async () => {
                  setDnsLoading(true);
                  setDnsErr("");
                  try {
                    const res = await fetch(`/api/tools/dns/?domain=${encodeURIComponent(dnsDomain)}`);
                    const d = await res.json();
                    if (!res.ok || !d.ok) setDnsErr(d.error?.message || "Lookup failed");
                    else setDnsData(d.data);
                  } catch {
                    setDnsErr("DNS lookup failed.");
                  } finally {
                    setDnsLoading(false);
                  }
                }}
                className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                {dnsLoading ? "Resolving..." : "Lookup DNS"}
              </button>
            </div>
            {dnsErr ? <p className="text-xs text-red-400">{dnsErr}</p> : null}
            {dnsData ? (
              <>
                <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono-tech text-[#89AACC] overflow-x-auto">
                  {JSON.stringify(dnsData, null, 2)}
                </pre>
                <ToolAiAdvisorBox kind="dns" target={dnsDomain} reportData={dnsData} />
              </>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 liquid-glass rounded-2xl p-5 border border-white/10 text-xs">
        <span className="text-neutral-300 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-[#89AACC]" /> Looking for website metadata, sitemap, and schema utilities?
        </span>
        <div className="flex gap-3">
          <Link href="/free-seo-tools/" className="text-[#89AACC] hover:underline">Open Free SEO Tools →</Link>
          <Link href="/resources/" className="text-white hover:underline">Developer Resources →</Link>
        </div>
      </div>
    </div>
  );
}
