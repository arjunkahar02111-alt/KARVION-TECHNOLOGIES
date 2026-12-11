import tls from "node:tls";

export interface InboxMailItem {
  uid: number;
  messageId: string | null;
  fromName: string;
  fromEmail: string;
  replyToEmail: string;
  toEmail: string;
  subject: string;
  date: string;
  receivedAtIso: string;
  preview: string;
  bodyText: string;
  bodyHtml: string | null;
  seen: boolean;
  referenceCode: string | null;
  hasAttachment: boolean;
  attachmentNames: string[];
  headerPriority: string;
  autoSubmitted: string;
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
      const cs = String(charset).toLowerCase();
      if (upper === "B") {
        return Buffer.from(data, "base64").toString(cs.includes("iso") || cs.includes("latin") ? "latin1" : "utf8");
      }
      const bytes: number[] = [];
      const cleaned = String(data).replace(/_/g, " ");
      for (let i = 0; i < cleaned.length; i++) {
        if (cleaned[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(cleaned.slice(i + 1, i + 3))) {
          bytes.push(parseInt(cleaned.slice(i + 1, i + 3), 16));
          i += 2;
        } else {
          bytes.push(cleaned.charCodeAt(i));
        }
      }
      return Buffer.from(bytes).toString(cs.includes("iso") || cs.includes("latin") ? "latin1" : "utf8");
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

function decodeQuotedPrintableUtf8(str: string, charset = "utf-8"): string {
  const softUnwrapped = str.replace(/=\r?\n/g, "");
  const bytes: number[] = [];
  for (let i = 0; i < softUnwrapped.length; i++) {
    if (softUnwrapped[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(softUnwrapped.slice(i + 1, i + 3))) {
      bytes.push(parseInt(softUnwrapped.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(softUnwrapped.charCodeAt(i) & 0xff);
    }
  }
  const enc = charset.toLowerCase().includes("iso-8859") || charset.toLowerCase().includes("latin") ? "latin1" : "utf8";
  return Buffer.from(bytes).toString(enc);
}

function decodeBodyPart(rawBody: string, encodingHeader?: string, contentTypeHeader?: string): string {
  const enc = (encodingHeader || "").toLowerCase();
  const charsetMatch = (contentTypeHeader || "").match(/charset\s*=\s*"?([^";\s]+)"?/i);
  const charset = charsetMatch ? charsetMatch[1].toLowerCase() : "utf-8";
  const targetEnc = charset.includes("iso-8859") || charset.includes("latin") ? "latin1" : "utf8";

  if (enc.includes("base64")) {
    try {
      return Buffer.from(rawBody.replace(/\s+/g, ""), "base64").toString(targetEnc);
    } catch {
      return Buffer.from(rawBody, "latin1").toString(targetEnc);
    }
  }
  if (enc.includes("quoted-printable")) {
    return decodeQuotedPrintableUtf8(rawBody, charset);
  }
  return Buffer.from(rawBody, "latin1").toString(targetEnc);
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function htmlToReadableText(html: string): string {
  const stripped = html
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h1|h2|h3|h4|h5|h6|blockquote)>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "");
  return decodeHtmlEntities(stripped)
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseMimeEntity(
  rawPart: string,
  outerHeaders?: Record<string, string>
): { plainParts: string[]; htmlParts: string[]; attachmentNames: string[] } {
  const plainParts: string[] = [];
  const htmlParts: string[] = [];
  const attachmentNames: string[] = [];

  let headers = outerHeaders;
  let body = rawPart;

  if (!headers) {
    const splitMatch = rawPart.match(/\r?\n\r?\n/);
    if (!splitMatch || splitMatch.index === undefined) {
      return { plainParts: [Buffer.from(rawPart, "latin1").toString("utf8").trim()], htmlParts: [], attachmentNames: [] };
    }
    headers = unfoldHeaders(rawPart.slice(0, splitMatch.index));
    body = rawPart.slice(splitMatch.index + splitMatch[0].length);
  }

  const ct = headers["content-type"] || "text/plain";
  const cte = headers["content-transfer-encoding"] || "";
  const disp = headers["content-disposition"] || "";

  const filenameMatch = `${disp};${ct}`.match(/(?:filename|name)\s*\*?=\s*(?:UTF-8''|"?)([^";\r\n]+)"?/i);
  if (disp.toLowerCase().includes("attachment") || (filenameMatch && !ct.toLowerCase().includes("text/"))) {
    if (filenameMatch?.[1]) {
      attachmentNames.push(decodeRfc2047(filenameMatch[1].replace(/^"|"$/g, "").trim()));
    } else {
      attachmentNames.push("Attachment");
    }
    return { plainParts, htmlParts, attachmentNames };
  }

  const boundaryMatch = ct.match(/boundary\s*=\s*"?([^";\s]+)"?/i);
  if (boundaryMatch) {
    const boundary = boundaryMatch[1];
    const segments = body.split(`--${boundary}`);
    for (let i = 1; i < segments.length; i++) {
      const seg = segments[i];
      if (!seg || seg.startsWith("--")) continue;
      const trimmed = seg.replace(/^\r?\n/, "").replace(/\r?\n$/, "");
      if (!trimmed) continue;
      const sub = parseMimeEntity(trimmed);
      plainParts.push(...sub.plainParts);
      htmlParts.push(...sub.htmlParts);
      attachmentNames.push(...sub.attachmentNames);
    }
    return { plainParts, htmlParts, attachmentNames };
  }

  const decoded = decodeBodyPart(body, cte, ct);
  if (ct.toLowerCase().includes("text/html")) {
    htmlParts.push(decoded);
  } else if (ct.toLowerCase().includes("text/plain") || !ct.toLowerCase().includes("multipart/")) {
    plainParts.push(decoded);
  }

  return { plainParts, htmlParts, attachmentNames };
}

function extractMimeContent(headers: Record<string, string>, rawBody: string) {
  let parsed = parseMimeEntity(rawBody, headers);

  if (parsed.plainParts.length === 0 && parsed.htmlParts.length === 0 && /--[A-Za-z0-9'()+_,-./:=?]{4,}/.test(rawBody)) {
    const boundaryGuess = rawBody.match(/^--([A-Za-z0-9'()+_,-./:=?]{4,})\r?\n/m);
    if (boundaryGuess) {
      parsed = parseMimeEntity(rawBody, {
        ...headers,
        "content-type": `multipart/mixed; boundary="${boundaryGuess[1]}"`,
      });
    }
  }

  const rawPlain = parsed.plainParts
    .map((p) => p.replace(/\r\n/g, "\n").trim())
    .filter(Boolean)
    .join("\n\n");
  const rawHtml = parsed.htmlParts.map((h) => h.trim()).filter(Boolean).join("\n");

  const bodyText = rawPlain
    ? decodeHtmlEntities(rawPlain).replace(/\n{3,}/g, "\n\n").trim()
    : rawHtml
      ? htmlToReadableText(rawHtml)
      : decodeHtmlEntities(decodeQuotedPrintableUtf8(rawBody)).replace(/\r\n/g, "\n").trim();

  const preview = bodyText.replace(/\s+/g, " ").trim().slice(0, 260);
  const uniqueAttachments = Array.from(new Set(parsed.attachmentNames));

  return {
    bodyText,
    bodyHtml: rawHtml || null,
    preview,
    attachmentNames: uniqueAttachments,
    hasAttachment: uniqueAttachments.length > 0,
  };
}

function parseReceivedIso(rawDate: string): string {
  if (rawDate) {
    const d = new Date(rawDate);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date().toISOString();
}

function parseImapFetchBlock(rawBuf: Buffer, singleFullRfc822 = false): InboxMailItem[] {
  const items: InboxMailItem[] = [];
  const rawAscii = rawBuf.toString("latin1");
  const fetchStarts: number[] = [];
  const startRe = /^\* \d+ FETCH \(/gm;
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
    const seen = /\\Seen/i.test(segAscii.slice(0, 260));

    const literals: Array<{ tag: string; data: string }> = [];
    const litRe = /(BODY\[[^\]]*\])(?:<\d+>)?\s*\{(\d+)\}\r?\n/gi;
    let lm: RegExpExecArray | null;
    while ((lm = litRe.exec(segAscii)) !== null) {
      const byteLen = Number(lm[2]);
      const absStart = segStart + lm.index + lm[0].length;
      literals.push({
        tag: lm[1].toLowerCase(),
        data: rawBuf.subarray(absStart, absStart + byteLen).toString("latin1"),
      });
      litRe.lastIndex = lm.index + lm[0].length + byteLen;
    }

    let headerRaw = "";
    let bodyRaw = "";
    if (singleFullRfc822 && literals.length >= 1) {
      const fullLit = literals.find((l) => l.tag === "body[]") || literals[0];
      const fullMsg = fullLit.data;
      const split = fullMsg.match(/\r?\n\r?\n/);
      if (split && split.index !== undefined) {
        headerRaw = fullMsg.slice(0, split.index);
        bodyRaw = fullMsg.slice(split.index + split[0].length);
      } else {
        headerRaw = fullMsg;
      }
    } else {
      const hdrLit = literals.find((l) => l.tag.includes("header"));
      const txtLit = literals.find((l) => l.tag.includes("text"));
      headerRaw = hdrLit ? hdrLit.data : literals[0]?.data || "";
      bodyRaw = txtLit ? txtLit.data : literals[1]?.data || "";
    }

    const headers = unfoldHeaders(headerRaw);
    const fromParsed = parseAddressField(headers["from"] || "");
    const replyParsed = headers["reply-to"] ? parseAddressField(headers["reply-to"]) : fromParsed;
    const toParsed = headers["to"] ? parseAddressField(headers["to"]) : { name: "", email: "" };
    const subject = headers["subject"] || "(No Subject)";
    const date = headers["date"] || "";
    const receivedAtIso = parseReceivedIso(date);
    const extracted = extractMimeContent(headers, bodyRaw);
    const refMatch = `${subject} ${extracted.bodyText}`.match(/\b(KT-(?:ENQ|TKT)-\d{4}-\d{3,6})\b/i);

    items.push({
      uid,
      messageId: headers["message-id"] || null,
      fromName: fromParsed.name,
      fromEmail: fromParsed.email,
      replyToEmail: replyParsed.email || fromParsed.email,
      toEmail: toParsed.email,
      subject,
      date,
      receivedAtIso,
      preview: extracted.preview,
      bodyText: extracted.bodyText,
      bodyHtml: extracted.bodyHtml,
      seen,
      referenceCode: refMatch ? refMatch[1].toUpperCase() : null,
      hasAttachment: extracted.hasAttachment,
      attachmentNames: extracted.attachmentNames,
      headerPriority: headers["x-priority"] || headers["importance"] || "",
      autoSubmitted: headers["auto-submitted"] || headers["x-auto-response-suppress"] || "",
    });
  }

  return items.sort(
    (a, b) => new Date(b.receivedAtIso).getTime() - new Date(a.receivedAtIso).getTime() || b.uid - a.uid
  );
}

export async function fetchRecentInboxMessages(limit = 25): Promise<InboxSyncResult> {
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
      timeout: 20000,
    });

    const timer = setTimeout(() => {
      finish({
        configured: true,
        host: cfg.host,
        userMasked: cfg.userMasked,
        totalInbox,
        messages: [],
        error: "IMAP connection timed out (22s).",
      });
    }, 22000);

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
            `A3 FETCH ${start}:${totalInbox} (UID FLAGS BODY.PEEK[HEADER.FIELDS (FROM TO REPLY-TO SUBJECT DATE MESSAGE-ID X-PRIORITY IMPORTANCE AUTO-SUBMITTED X-AUTO-RESPONSE-SUPPRESS CONTENT-TYPE)] BODY.PEEK[TEXT]<0.65536>)\r\n`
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
        if (/^A3 OK [^\r\n]*\r?\n/m.test(fetchText)) {
          step = "DONE";
          socket.write("A4 LOGOUT\r\n");
          const messages = parseImapFetchBlock(fetchBuf, false);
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

export async function fetchFullInboxMessageByUid(uid: number): Promise<InboxMailItem | null> {
  const cfg = resolveImapConfig();
  if (!cfg.configured || !cfg.host || !Number.isFinite(uid) || uid <= 0) return null;

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let step: "GREETING" | "LOGIN" | "EXAMINE" | "FETCH" | "DONE" = "GREETING";
    let settled = false;
    let fetchByteStartOffset = 0;

    const finish = (item: InboxMailItem | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket.destroy();
      } catch {
        // ignore
      }
      resolve(item);
    };

    const socket = tls.connect({
      host: cfg.host!,
      port: cfg.port,
      servername: cfg.host!,
      timeout: 20000,
    });

    const timer = setTimeout(() => finish(null), 22000);
    socket.on("error", () => finish(null));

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
          finish(null);
        }
        return;
      }

      if (step === "EXAMINE") {
        if (/^A2 OK /m.test(text)) {
          step = "FETCH";
          fetchByteStartOffset = rawAll.length;
          socket.write(`A3 UID FETCH ${Math.floor(uid)} (UID FLAGS BODY.PEEK[]<0.1048576>)\r\n`);
        } else if (/^A2 (NO|BAD) /m.test(text)) {
          finish(null);
        }
        return;
      }

      if (step === "FETCH") {
        const fetchBuf = rawAll.subarray(fetchByteStartOffset);
        const fetchText = fetchBuf.toString("latin1");
        if (/^A3 OK [^\r\n]*\r?\n/m.test(fetchText)) {
          step = "DONE";
          socket.write("A4 LOGOUT\r\n");
          const parsed = parseImapFetchBlock(fetchBuf, true);
          finish(parsed[0] || null);
        } else if (/^A3 (NO|BAD) /m.test(fetchText)) {
          finish(null);
        }
      }
    });
  });
}
