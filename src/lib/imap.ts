import tls from "node:tls";

export interface InboxMailItem {
  uid: number;
  fromName: string;
  fromEmail: string;
  replyToEmail: string;
  subject: string;
  date: string;
  preview: string;
  seen: boolean;
  referenceCode: string | null;
}

export interface InboxSyncResult {
  configured: boolean;
  host: string | null;
  userMasked: string | null;
  totalInbox: number;
  messages: InboxMailItem[];
  error?: string;
}

export function resolveImapConfig() {
  const smtpHost = (process.env.SMTP_HOST || "").trim().toLowerCase();
  const explicitHost = (process.env.IMAP_HOST || "").trim();
  const host =
    explicitHost ||
    (smtpHost.includes("secureserver.net")
      ? "imap.secureserver.net"
      : smtpHost.includes("titan.email")
        ? "imap.titan.email"
        : smtpHost.startsWith("smtp.")
          ? `imap.${smtpHost.slice(5)}`
          : "");

  const port = Number(process.env.IMAP_PORT || 993);
  const user = (process.env.IMAP_USER || process.env.SMTP_USER || "").trim();
  const pass = (process.env.IMAP_PASS || process.env.SMTP_PASS || "").trim();

  return {
    configured: Boolean(host && user && pass),
    host: host || null,
    port,
    user,
    pass,
    userMasked: user ? `${user.slice(0, 3)}***@${user.split("@")[1] || ""}` : null,
  };
}

function quoteImapString(val: string): string {
  return `"${val.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function decodeRfc2047(input: string): string {
  return input.replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_, charset, enc, data) => {
    try {
      const upper = String(enc).toUpperCase();
      if (upper === "B") {
        return Buffer.from(data, "base64").toString("utf8");
      }
      const qp = String(data)
        .replace(/_/g, " ")
        .replace(/=([0-9A-Fa-f]{2})/g, (__, hex) => String.fromCharCode(parseInt(hex, 16)));
      return Buffer.from(qp, "latin1").toString(String(charset).toLowerCase().includes("iso") ? "latin1" : "utf8");
    } catch {
      return data;
    }
  });
}

function unfoldHeaders(rawHeader: string): Record<string, string> {
  const unfolded = rawHeader.replace(/\r?\n[ \t]+/g, " ");
  const out: Record<string, string> = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = decodeRfc2047(line.slice(idx + 1).trim());
    if (!out[key]) out[key] = val;
  }
  return out;
}

function parseAddressField(raw: string): { name: string; email: string } {
  const trimmed = (raw || "").trim();
  const bracket = trimmed.match(/^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/);
  if (bracket) {
    return {
      name: bracket[1].replace(/^["']|["']$/g, "").trim() || bracket[2],
      email: bracket[2].trim().toLowerCase(),
    };
  }
  const emailOnly = trimmed.match(/([^\s<>]+@[^\s<>]+)/);
  if (emailOnly) {
    return { name: emailOnly[1], email: emailOnly[1].toLowerCase() };
  }
  return { name: trimmed || "Unknown Sender", email: "" };
}

function decodeQuotedPrintable(str: string): string {
  return str
    .replace(/=\r?\n/g, "")
    .replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => {
      try {
        return String.fromCharCode(parseInt(hex, 16));
      } catch {
        return "";
      }
    });
}

function extractReadablePreview(rawTextBody: string): string {
  if (!rawTextBody) return "";
  let chunk = rawTextBody;

  const plainMarker = chunk.search(/Content-Type:\s*text\/plain/i);
  if (plainMarker !== -1) {
    const afterPlain = chunk.slice(plainMarker);
    const blankIdx = afterPlain.search(/\r?\n\r?\n/);
    if (blankIdx !== -1) {
      let section = afterPlain.slice(blankIdx + (afterPlain[blankIdx] === "\r" ? 4 : 2));
      const nextBoundary = section.search(/\r?\n--[A-Za-z0-9'()+_,-./:=?]+/);
      if (nextBoundary !== -1) section = section.slice(0, nextBoundary);
      if (/Content-Transfer-Encoding:\s*base64/i.test(afterPlain.slice(0, blankIdx))) {
        try {
          section = Buffer.from(section.replace(/\s+/g, ""), "base64").toString("utf8");
        } catch {
          // keep raw
        }
      } else if (/Content-Transfer-Encoding:\s*quoted-printable/i.test(afterPlain.slice(0, blankIdx))) {
        section = decodeQuotedPrintable(section);
      }
      chunk = section;
    }
  } else {
    chunk = decodeQuotedPrintable(chunk);
    chunk = chunk.replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  }

  return chunk
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 420);
}

function parseImapFetchBlock(rawBuf: Buffer): InboxMailItem[] {
  const items: InboxMailItem[] = [];
  const rawAscii = rawBuf.toString("latin1");
  const fetchStarts: number[] = [];
  const startRe = /\* \d+ FETCH \(/g;
  let m: RegExpExecArray | null;
  while ((m = startRe.exec(rawAscii)) !== null) {
    fetchStarts.push(m.index);
  }

  for (let i = 0; i < fetchStarts.length; i++) {
    const segStart = fetchStarts[i];
    const segEnd = fetchStarts[i + 1] ?? rawBuf.length;
    const segAscii = rawAscii.slice(segStart, segEnd);
    const uidMatch = segAscii.match(/UID\s+(\d+)/i);
    const uid = uidMatch ? Number(uidMatch[1]) : i + 1;
    const seen = /\\Seen/i.test(segAscii.slice(0, 220));

    const literals: string[] = [];
    const litRe = /\{(\d+)\}\r?\n/g;
    let lm: RegExpExecArray | null;
    while ((lm = litRe.exec(segAscii)) !== null) {
      const byteLen = Number(lm[1]);
      const absStart = segStart + lm.index + lm[0].length;
      literals.push(rawBuf.subarray(absStart, absStart + byteLen).toString("utf8"));
      litRe.lastIndex = lm.index + lm[0].length + byteLen;
    }

    const headerRaw = literals[0] || "";
    const bodyRaw = literals[1] || "";
    const headers = unfoldHeaders(headerRaw);
    const fromParsed = parseAddressField(headers["from"] || "");
    const replyParsed = headers["reply-to"] ? parseAddressField(headers["reply-to"]) : fromParsed;
    const subject = headers["subject"] || "(No Subject)";
    const date = headers["date"] || "";
    const preview = extractReadablePreview(bodyRaw);
    const refMatch = `${subject} ${preview}`.match(/\b(KT-(?:ENQ|TKT)-\d{4}-\d{3,6})\b/i);

    items.push({
      uid,
      fromName: fromParsed.name,
      fromEmail: fromParsed.email,
      replyToEmail: replyParsed.email || fromParsed.email,
      subject,
      date,
      preview,
      seen,
      referenceCode: refMatch ? refMatch[1].toUpperCase() : null,
    });
  }

  return items.sort((a, b) => b.uid - a.uid);
}

export async function fetchRecentInboxMessages(limit = 20): Promise<InboxSyncResult> {
  const cfg = resolveImapConfig();
  if (!cfg.configured || !cfg.host) {
    return {
      configured: false,
      host: cfg.host,
      userMasked: cfg.userMasked,
      totalInbox: 0,
      messages: [],
      error: "IMAP/SMTP credentials are not configured.",
    };
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let step: "GREETING" | "LOGIN" | "EXAMINE" | "FETCH" | "DONE" = "GREETING";
    let totalInbox = 0;
    let settled = false;
    let fetchByteStartOffset = 0;

    const finish = (result: InboxSyncResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket.destroy();
      } catch {
        // ignore
      }
      resolve(result);
    };

    const socket = tls.connect({
      host: cfg.host!,
      port: cfg.port,
      servername: cfg.host!,
      timeout: 8000,
    });

    const timer = setTimeout(() => {
      finish({
        configured: true,
        host: cfg.host,
        userMasked: cfg.userMasked,
        totalInbox,
        messages: [],
        error: "IMAP connection timed out.",
      });
    }, 9500);

    socket.on("error", (err) => {
      finish({
        configured: true,
        host: cfg.host,
        userMasked: cfg.userMasked,
        totalInbox: 0,
        messages: [],
        error: err.message || "IMAP connection error.",
      });
    });

    socket.on("data", (buf) => {
      chunks.push(buf);
      const rawAll = Buffer.concat(chunks);
      const text = rawAll.toString("latin1");

      if (step === "GREETING" && /\* OK /i.test(text)) {
        step = "LOGIN";
        socket.write(`A1 LOGIN ${quoteImapString(cfg.user)} ${quoteImapString(cfg.pass)}\r\n`);
        return;
      }

      if (step === "LOGIN") {
        if (/^A1 OK /m.test(text)) {
          step = "EXAMINE";
          socket.write("A2 EXAMINE INBOX\r\n");
        } else if (/^A1 (NO|BAD) /m.test(text)) {
          finish({
            configured: true,
            host: cfg.host,
            userMasked: cfg.userMasked,
            totalInbox: 0,
            messages: [],
            error: "IMAP authentication rejected for mailbox.",
          });
        }
        return;
      }

      if (step === "EXAMINE") {
        if (/^A2 OK /m.test(text)) {
          const existsMatch = text.match(/\* (\d+) EXISTS/i);
          totalInbox = existsMatch ? Number(existsMatch[1]) : 0;
          if (totalInbox === 0) {
            step = "DONE";
            socket.write("A4 LOGOUT\r\n");
            finish({
              configured: true,
              host: cfg.host,
              userMasked: cfg.userMasked,
              totalInbox: 0,
              messages: [],
            });
            return;
          }
          const start = Math.max(1, totalInbox - limit + 1);
          step = "FETCH";
          fetchByteStartOffset = rawAll.length;
          socket.write(
            `A3 FETCH ${start}:${totalInbox} (UID FLAGS BODY.PEEK[HEADER.FIELDS (FROM REPLY-TO SUBJECT DATE)] BODY.PEEK[TEXT]<0.4096>)\r\n`
          );
        } else if (/^A2 (NO|BAD) /m.test(text)) {
          finish({
            configured: true,
            host: cfg.host,
            userMasked: cfg.userMasked,
            totalInbox: 0,
            messages: [],
            error: "Could not examine INBOX folder.",
          });
        }
        return;
      }

      if (step === "FETCH") {
        const fetchBuf = rawAll.subarray(fetchByteStartOffset);
        const fetchText = fetchBuf.toString("latin1");
        if (/^A3 OK /m.test(fetchText)) {
          step = "DONE";
          socket.write("A4 LOGOUT\r\n");
          const messages = parseImapFetchBlock(fetchBuf);
          finish({
            configured: true,
            host: cfg.host,
            userMasked: cfg.userMasked,
            totalInbox,
            messages,
          });
        } else if (/^A3 (NO|BAD) /m.test(fetchText)) {
          finish({
            configured: true,
            host: cfg.host,
            userMasked: cfg.userMasked,
            totalInbox: 0,
            messages: [],
            error: "IMAP FETCH rejected.",
          });
        }
      }
    });
  });
}
