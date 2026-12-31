export const BRAND_COLORS = {
  midnightBlack: "#080D16",
  deepNavy: "#0B1424",
  electricBlue: "#087CFF",
  cyan: "#00C8FF",
  metallicSilver: "#C8D1DC",
  pureWhite: "#FFFFFF",
  primaryText: "#172033",
  secondaryText: "#667085",
  subtleBorder: "#E5EAF1",
  lightSurface: "#F5F7FA",
  success: "#16865B",
  successBg: "#ECFDF5",
  successBorder: "#A7F3D0",
  warning: "#B7791F",
  warningBg: "#FFFBEB",
  warningBorder: "#FDE68A",
  error: "#C83B45",
  errorBg: "#FEF2F2",
  errorBorder: "#FECACA",
  infoBg: "#EFF6FF",
  infoBorder: "#BFDBFE",
} as const;

export const EMAIL_FONT_STACK =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, Helvetica, sans-serif";
export const EMAIL_MONO_STACK =
  "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

export function escapeHtml(value: unknown): string {
  const str = safeString(value, 20000);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeString(value: unknown, maxLen = 4000): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim().slice(0, maxLen);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

export function sanitizeHeaderValue(value: unknown, maxLen = 240): string {
  return safeString(value, maxLen)
    .replace(/[\r\n\0\u0001-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidEmailAddress(email: string): boolean {
  const clean = sanitizeHeaderValue(email, 160);
  if (!clean || clean.length > 160) return false;
  return /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/.test(clean);
}

/**
 * RFC 2606 / RFC 6761 reserved dummy/test domains that cannot accept real mail.
 * Skipping these prevents permanent MTA bounces (e.g., GoDaddy 530 via 127.0.0.1)
 * and protects domain sender reputation.
 */
export function isReservedTestEmailDomain(email: string): boolean {
  const clean = sanitizeHeaderValue(email, 160).toLowerCase();
  const atIdx = clean.lastIndexOf("@");
  if (atIdx < 0) return false;
  const domain = clean.slice(atIdx + 1).replace(/\.+$/, "");
  if (!domain) return false;
  if (
    domain === "example.com" ||
    domain === "example.org" ||
    domain === "example.net" ||
    domain === "localhost" ||
    domain === "test" ||
    domain === "invalid"
  ) {
    return true;
  }
  return (
    domain.endsWith(".example") ||
    domain.endsWith(".example.com") ||
    domain.endsWith(".example.org") ||
    domain.endsWith(".example.net") ||
    domain.endsWith(".test") ||
    domain.endsWith(".invalid") ||
    domain.endsWith(".localhost")
  );
}

export function sanitizeUrl(rawUrl: unknown, fallbackOrigin = "https://www.karviontechnologies.in"): string {
  const cleanFallback = fallbackOrigin.replace(/\/+$/, "");
  const raw = safeString(rawUrl, 1000);
  if (!raw) return `${cleanFallback}/`;
  if (raw.startsWith("/")) return `${cleanFallback}${raw}`;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return `${cleanFallback}/`;
    }
    return parsed.toString();
  } catch {
    return `${cleanFallback}/`;
  }
}

export function formatEmailTimestamp(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  const valid = Number.isNaN(date.getTime()) ? new Date() : date;
  const ist = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(valid);
  return `${ist} IST`;
}

export interface EmailInfoRow {
  label: string;
  value: string;
  monospace?: boolean;
}

export interface EmailCalloutStep {
  code: string;
  title: string;
  description: string;
}

export interface EmailStatusBadge {
  label: string;
  tone: "info" | "success" | "warning" | "error" | "neutral";
}

export interface EnterpriseEmailRenderSpec {
  eyebrow: string;
  heading: string;
  subject: string;
  preheader: string;
  leadParagraphs: string[];
  referenceCode?: string;
  referenceLabel?: string;
  statusBadge?: EmailStatusBadge;
  infoSectionTitle?: string;
  infoRows?: EmailInfoRow[];
  messageSectionTitle?: string;
  messageBody?: string;
  nextStepsTitle?: string;
  nextSteps?: EmailCalloutStep[];
  primaryCta?: { label: string; url: string };
  secondaryLink?: { label: string; url: string };
  companyName: string;
  officialEmail: string;
  domain: string;
  unsubscribeUrl?: string;
  preferencesUrl?: string;
  isInternalAdmin?: boolean;
  bannerImageUrl?: string;
  bannerImageAlt?: string;
  highlights?: string[];
}

function getToneStyles(tone: EmailStatusBadge["tone"]): {
  bg: string;
  border: string;
  text: string;
  prefix: string;
} {
  switch (tone) {
    case "success":
      return {
        bg: BRAND_COLORS.successBg,
        border: BRAND_COLORS.successBorder,
        text: BRAND_COLORS.success,
        prefix: "CONFIRMED",
      };
    case "warning":
      return {
        bg: BRAND_COLORS.warningBg,
        border: BRAND_COLORS.warningBorder,
        text: BRAND_COLORS.warning,
        prefix: "ACTION NEEDED",
      };
    case "error":
      return {
        bg: BRAND_COLORS.errorBg,
        border: BRAND_COLORS.errorBorder,
        text: BRAND_COLORS.error,
        prefix: "NOTICE",
      };
    case "neutral":
      return {
        bg: BRAND_COLORS.lightSurface,
        border: BRAND_COLORS.subtleBorder,
        text: BRAND_COLORS.secondaryText,
        prefix: "STATUS",
      };
    case "info":
    default:
      return {
        bg: BRAND_COLORS.infoBg,
        border: BRAND_COLORS.infoBorder,
        text: BRAND_COLORS.electricBlue,
        prefix: "ACTIVE",
      };
  }
}

export function buildEnterpriseEmailHtml(spec: EnterpriseEmailRenderSpec): string {
  const cleanDomain = sanitizeUrl(spec.domain, "https://www.karviontechnologies.in").replace(/\/+$/, "");
  const logoUrl = `${cleanDomain}/images/karvion-logo.png`;
  const privacyUrl = `${cleanDomain}/privacy-policy/`;
  const currentYear = new Date().getFullYear();

  const safeSubject = sanitizeHeaderValue(spec.subject, 200);
  const safePreheader = sanitizeHeaderValue(spec.preheader, 220);
  const safeCompany = safeString(spec.companyName || "KARVION TECHNOLOGIES", 120);
  const safeEmail = isValidEmailAddress(spec.officialEmail)
    ? spec.officialEmail.trim()
    : "admin@karviontechnologies.in";

  // Pad preheader with zero-width non-joiners so email clients don't pull body text into preview
  const preheaderPadding = "&nbsp;&zwnj;".repeat(24);

  const visibleInfoRows = (spec.infoRows || []).filter(
    (r) => safeString(r.label, 80).length > 0 && safeString(r.value, 500).length > 0
  );

  const headerRefHtml = spec.referenceCode
    ? `<td align="right" valign="middle" class="header-ref-cell" style="padding-left:12px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;">
          <tr>
            <td style="background-color:#111C31;border:1px solid #263957;border-radius:4px;padding:6px 11px;font-family:${EMAIL_MONO_STACK};font-size:11px;line-height:1.2;font-weight:700;letter-spacing:0.06em;color:#C8D1DC;white-space:nowrap;">
              ${escapeHtml(spec.referenceCode)}
            </td>
          </tr>
        </table>
      </td>`
    : "";

  const statusTone = spec.statusBadge ? getToneStyles(spec.statusBadge.tone) : null;
  const statusBadgeHtml =
    spec.statusBadge && statusTone
      ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 16px 0;">
          <tr>
            <td style="background-color:${statusTone.bg};border:1px solid ${statusTone.border};border-radius:4px;padding:5px 10px;font-family:${EMAIL_MONO_STACK};font-size:11px;line-height:1.3;font-weight:700;letter-spacing:0.06em;color:${statusTone.text};text-transform:uppercase;">
              ${escapeHtml(spec.statusBadge.label)}
            </td>
          </tr>
        </table>`
      : "";

  const refBlockHtml = spec.referenceCode
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-surface" style="margin:20px 0;background-color:${BRAND_COLORS.lightSurface};border:1px solid ${BRAND_COLORS.subtleBorder};border-left:4px solid ${BRAND_COLORS.electricBlue};border-radius:4px;">
        <tr>
          <td style="padding:14px 18px;">
            <div class="email-muted" style="font-family:${EMAIL_MONO_STACK};font-size:10px;line-height:1.4;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND_COLORS.secondaryText};margin-bottom:4px;">
              ${escapeHtml(spec.referenceLabel || "REFERENCE IDENTIFIER")}
            </div>
            <div class="email-text" style="font-family:${EMAIL_MONO_STACK};font-size:16px;line-height:1.35;font-weight:700;letter-spacing:0.06em;color:${BRAND_COLORS.midnightBlack};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHtml(spec.referenceCode)}
            </div>
          </td>
        </tr>
      </table>`
    : "";

  const bannerHtml = spec.bannerImageUrl
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
          <td style="border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:4px;overflow:hidden;background-color:${BRAND_COLORS.deepNavy};">
            <img src="${escapeHtml(sanitizeUrl(spec.bannerImageUrl, cleanDomain))}" alt="${escapeHtml(spec.bannerImageAlt || spec.heading)}" width="556" style="display:block;width:100%;height:auto;max-height:280px;border:0;outline:none;text-decoration:none;" />
          </td>
        </tr>
      </table>`
    : "";

  const paragraphsHtml = spec.leadParagraphs
    .map((p) => safeString(p, 3000))
    .filter(Boolean)
    .map(
      (p) =>
        `<p class="email-text" style="margin:0 0 14px 0;font-family:${EMAIL_FONT_STACK};font-size:15px;line-height:1.65;color:${BRAND_COLORS.primaryText};font-weight:400;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  const infoTableHtml =
    visibleInfoRows.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-border" style="margin:22px 0;border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:4px;border-collapse:separate;">
          <tr>
            <td colspan="2" class="email-surface email-border" style="padding:10px 16px;background-color:${BRAND_COLORS.lightSurface};border-bottom:1px solid ${BRAND_COLORS.subtleBorder};font-family:${EMAIL_MONO_STACK};font-size:10.5px;line-height:1.4;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND_COLORS.secondaryText};">
              ${escapeHtml(spec.infoSectionTitle || "CLIENT INFORMATION")}
            </td>
          </tr>
          ${visibleInfoRows
            .map((row, idx) => {
              const isLast = idx === visibleInfoRows.length - 1;
              const borderBottom = isLast ? "none" : `1px solid ${BRAND_COLORS.subtleBorder}`;
              const valueFont = row.monospace ? EMAIL_MONO_STACK : EMAIL_FONT_STACK;
              return `<tr>
                <td width="38%" valign="top" class="stack-col email-muted email-border" style="padding:11px 16px;border-bottom:${borderBottom};font-family:${EMAIL_FONT_STACK};font-size:12px;line-height:1.5;font-weight:600;color:${BRAND_COLORS.secondaryText};vertical-align:top;">
                  ${escapeHtml(row.label)}
                </td>
                <td width="62%" valign="top" class="stack-col email-text email-border" style="padding:11px 16px;border-bottom:${borderBottom};font-family:${valueFont};font-size:13.5px;line-height:1.5;font-weight:500;color:${BRAND_COLORS.primaryText};vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">
                  ${escapeHtml(row.value)}
                </td>
              </tr>`;
            })
            .join("")}
        </table>`
      : "";

  const messageBlockHtml =
    spec.messageBody && safeString(spec.messageBody, 6000)
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-surface email-border" style="margin:20px 0;background-color:${BRAND_COLORS.lightSurface};border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:4px;">
          <tr>
            <td style="padding:14px 18px;">
              <div class="email-muted" style="font-family:${EMAIL_MONO_STACK};font-size:10.5px;line-height:1.4;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND_COLORS.secondaryText};margin-bottom:8px;">
                ${escapeHtml(spec.messageSectionTitle || "ADDITIONAL INFORMATION")}
              </div>
              <div class="email-text" style="font-family:${EMAIL_FONT_STACK};font-size:14px;line-height:1.65;color:${BRAND_COLORS.primaryText};word-break:break-word;overflow-wrap:anywhere;">
                ${escapeHtml(spec.messageBody).replace(/\n/g, "<br/>")}
              </div>
            </td>
          </tr>
        </table>`
      : "";

  const highlightsHtml =
    spec.highlights && spec.highlights.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-surface email-border" style="margin:20px 0;background-color:${BRAND_COLORS.lightSurface};border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:4px;">
          <tr>
            <td style="padding:14px 18px;">
              <div class="email-muted" style="font-family:${EMAIL_MONO_STACK};font-size:10.5px;line-height:1.4;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND_COLORS.secondaryText};margin-bottom:10px;">
                KEY HIGHLIGHTS
              </div>
              ${spec.highlights
                .map((h) => safeString(h, 400))
                .filter(Boolean)
                .map(
                  (h) =>
                    `<div class="email-text" style="margin:0 0 7px 0;font-family:${EMAIL_FONT_STACK};font-size:13.5px;line-height:1.55;color:${BRAND_COLORS.primaryText};"><span style="color:${BRAND_COLORS.electricBlue};font-weight:700;">&#9642;</span>&nbsp; ${escapeHtml(h)}</div>`
                )
                .join("")}
            </td>
          </tr>
        </table>`
      : "";

  const nextStepsHtml =
    spec.nextSteps && spec.nextSteps.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-surface email-border" style="margin:22px 0;background-color:${BRAND_COLORS.lightSurface};border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:4px;">
          <tr>
            <td style="padding:16px 18px 8px 18px;font-family:${EMAIL_MONO_STACK};font-size:10.5px;line-height:1.4;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND_COLORS.secondaryText};">
              ${escapeHtml(spec.nextStepsTitle || "WHAT HAPPENS NEXT")}
            </td>
          </tr>
          ${spec.nextSteps
            .map(
              (s, idx) => `<tr>
                <td style="padding:6px 18px ${idx === spec.nextSteps!.length - 1 ? "16px" : "6px"} 18px;font-family:${EMAIL_FONT_STACK};font-size:13.5px;line-height:1.55;color:${BRAND_COLORS.primaryText};">
                  <strong style="font-family:${EMAIL_MONO_STACK};color:${BRAND_COLORS.electricBlue};font-size:12px;">${escapeHtml(s.code)}</strong>
                  &nbsp;<strong class="email-text" style="color:${BRAND_COLORS.midnightBlack};">${escapeHtml(s.title)}:</strong>
                  <span class="email-muted" style="color:${BRAND_COLORS.secondaryText};">${escapeHtml(s.description)}</span>
                </td>
              </tr>`
            )
            .join("")}
        </table>`
      : "";

  const safeCtaUrl = spec.primaryCta ? sanitizeUrl(spec.primaryCta.url, cleanDomain) : "";
  const safeCtaLabel = spec.primaryCta ? safeString(spec.primaryCta.label, 80) : "";

  const ctaHtml =
    spec.primaryCta && safeCtaUrl && safeCtaLabel
      ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 8px 0;">
          <tr>
            <td align="left">
              <!--[if mso]>
              <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${escapeHtml(safeCtaUrl)}" style="height:44px;v-text-anchor:middle;width:236px;" arcsize="9%" strokecolor="#087CFF" fillcolor="#087CFF">
                <w:anchorlock/>
                <center style="color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;">
                  ${escapeHtml(safeCtaLabel)}
                </center>
              </v:roundrect>
              <![endif]-->
              <!--[if !mso]><!-->
              <a href="${escapeHtml(safeCtaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:${BRAND_COLORS.electricBlue};border:1px solid ${BRAND_COLORS.electricBlue};border-radius:4px;color:${BRAND_COLORS.pureWhite};font-family:${EMAIL_FONT_STACK};font-size:14px;font-weight:600;line-height:44px;min-height:44px;padding:0 24px;text-align:center;text-decoration:none;-webkit-text-size-adjust:none;">
                ${escapeHtml(safeCtaLabel)}
              </a>
              <!--<![endif]-->
            </td>
          </tr>
        </table>`
      : "";

  const secondaryLinkHtml =
    spec.secondaryLink && safeString(spec.secondaryLink.label, 80)
      ? `<p class="email-muted" style="margin:8px 0 0 0;font-family:${EMAIL_FONT_STACK};font-size:12.5px;line-height:1.5;color:${BRAND_COLORS.secondaryText};">
          <a href="${escapeHtml(sanitizeUrl(spec.secondaryLink.url, cleanDomain))}" target="_blank" rel="noopener noreferrer" style="color:${BRAND_COLORS.electricBlue};text-decoration:underline;">
            ${escapeHtml(spec.secondaryLink.label)}
          </a>
        </p>`
      : "";

  const unsubHtml = spec.unsubscribeUrl
    ? `<div style="margin-top:8px;font-size:11.5px;color:${BRAND_COLORS.secondaryText};">
        ${
          spec.preferencesUrl
            ? `<a href="${escapeHtml(sanitizeUrl(spec.preferencesUrl, cleanDomain))}" style="color:${BRAND_COLORS.electricBlue};text-decoration:underline;">Manage Preferences</a> &nbsp;|&nbsp; `
            : ""
        }
        <a href="${escapeHtml(sanitizeUrl(spec.unsubscribeUrl, cleanDomain))}" style="color:${BRAND_COLORS.electricBlue};text-decoration:underline;">Unsubscribe</a>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${escapeHtml(safeSubject)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      height: 100% !important;
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt !important;
      mso-table-rspace: 0pt !important;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }
    a[x-apple-data-detectors], #MessageViewBody a {
      color: inherit !important;
      text-decoration: none !important;
    }
    @media only screen and (max-width: 620px) {
      .email-outer-pad {
        padding: 16px 10px !important;
      }
      .email-body-pad {
        padding: 24px 18px !important;
      }
      .email-header-pad {
        padding: 18px 18px !important;
      }
      .email-footer-pad {
        padding: 18px 18px !important;
      }
      .stack-col {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .header-ref-cell {
        display: none !important;
      }
    }
    @media (prefers-color-scheme: dark) {
      body, .email-bg {
        background-color: #080D16 !important;
      }
      .email-card {
        background-color: #0B1424 !important;
        border-color: #1F2D45 !important;
      }
      .email-surface {
        background-color: #111C31 !important;
        border-color: #1F2D45 !important;
      }
      .email-border {
        border-color: #1F2D45 !important;
      }
      .email-text {
        color: #FFFFFF !important;
      }
      .email-muted {
        color: #C8D1DC !important;
      }
      .email-footer {
        background-color: #080D16 !important;
        border-top-color: #1F2D45 !important;
      }
    }
    [data-ogsc] .email-bg { background-color: #080D16 !important; }
    [data-ogsc] .email-card { background-color: #0B1424 !important; border-color: #1F2D45 !important; }
    [data-ogsc] .email-surface { background-color: #111C31 !important; border-color: #1F2D45 !important; }
    [data-ogsc] .email-text { color: #FFFFFF !important; }
    [data-ogsc] .email-muted { color: #C8D1DC !important; }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background-color:${BRAND_COLORS.lightSurface};font-family:${EMAIL_FONT_STACK};color:${BRAND_COLORS.primaryText};">
  <div style="display:none;font-size:1px;color:${BRAND_COLORS.lightSurface};line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(safePreheader)}${preheaderPadding}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-bg" style="background-color:${BRAND_COLORS.lightSurface};width:100%;">
    <tr>
      <td align="center" class="email-outer-pad" style="padding:28px 16px;">
        <!--[if mso]>
        <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" width="620">
          <tr>
            <td align="center" valign="top" width="620">
        <![endif]-->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-card" style="max-width:620px;width:100%;margin:0 auto;background-color:${BRAND_COLORS.pureWhite};border:1px solid ${BRAND_COLORS.subtleBorder};border-radius:8px;overflow:hidden;">
          <tr>
            <td style="height:3px;background-color:${BRAND_COLORS.electricBlue};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="email-header-pad" style="padding:22px 28px;background-color:${BRAND_COLORS.midnightBlack};border-bottom:1px solid #1B273B;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle" width="48" style="width:48px;padding-right:12px;">
                    <a href="${escapeHtml(cleanDomain)}/" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">
                      <img src="${escapeHtml(logoUrl)}" alt="KARVION TECHNOLOGIES" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:20px;border:1px solid #263957;background-color:${BRAND_COLORS.deepNavy};color:${BRAND_COLORS.pureWhite};font-family:${EMAIL_FONT_STACK};font-size:12px;font-weight:700;text-align:center;" />
                    </a>
                  </td>
                  <td valign="middle">
                    <div style="font-family:${EMAIL_MONO_STACK};font-size:10px;line-height:1.3;letter-spacing:0.16em;text-transform:uppercase;color:${BRAND_COLORS.cyan};margin-bottom:3px;">
                      CORPORATE COMMUNICATIONS
                    </div>
                    <div style="font-family:${EMAIL_FONT_STACK};font-size:15.5px;line-height:1.25;font-weight:700;letter-spacing:0.03em;color:${BRAND_COLORS.pureWhite};">
                      ${escapeHtml(safeCompany)}
                    </div>
                  </td>
                  ${headerRefHtml}
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-body-pad" style="padding:30px 28px 28px 28px;">
              <div style="font-family:${EMAIL_MONO_STACK};font-size:11px;line-height:1.4;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${BRAND_COLORS.electricBlue};margin-bottom:8px;">
                ${escapeHtml(spec.eyebrow)}
              </div>
              <h1 class="email-text" style="margin:0 0 14px 0;font-family:${EMAIL_FONT_STACK};font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-0.015em;color:${BRAND_COLORS.midnightBlack};">
                ${escapeHtml(spec.heading)}
              </h1>
              ${statusBadgeHtml}
              ${bannerHtml}
              ${paragraphsHtml}
              ${refBlockHtml}
              ${infoTableHtml}
              ${highlightsHtml}
              ${messageBlockHtml}
              ${nextStepsHtml}
              ${ctaHtml}
              ${secondaryLinkHtml}
            </td>
          </tr>
          <tr>
            <td class="email-footer email-footer-pad" style="padding:22px 28px;background-color:${BRAND_COLORS.lightSurface};border-top:1px solid ${BRAND_COLORS.subtleBorder};font-family:${EMAIL_FONT_STACK};font-size:12px;line-height:1.65;color:${BRAND_COLORS.secondaryText};">
              <div class="email-text" style="font-weight:700;color:${BRAND_COLORS.primaryText};letter-spacing:0.02em;">
                ${escapeHtml(safeCompany)}
              </div>
              <div class="email-muted" style="margin-top:2px;">
                Software Engineering &nbsp;|&nbsp; Cybersecurity &nbsp;|&nbsp; AI Systems
              </div>
              <div class="email-muted" style="margin-top:8px;">
                Official Website: <a href="${escapeHtml(cleanDomain)}/" style="color:${BRAND_COLORS.electricBlue};text-decoration:none;">${escapeHtml(cleanDomain)}</a>
                &nbsp;|&nbsp;
                Email: <a href="mailto:${escapeHtml(safeEmail)}" style="color:${BRAND_COLORS.electricBlue};text-decoration:none;">${escapeHtml(safeEmail)}</a>
                &nbsp;|&nbsp;
                <a href="${escapeHtml(privacyUrl)}" style="color:${BRAND_COLORS.electricBlue};text-decoration:none;">Privacy Policy</a>
              </div>
              <div class="email-muted" style="margin-top:6px;font-size:11px;">
                &copy; ${currentYear} ${escapeHtml(safeCompany)}. All rights reserved.
              </div>
              ${unsubHtml}
            </td>
          </tr>
        </table>
        <!--[if mso]>
            </td>
          </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildEnterpriseEmailText(spec: EnterpriseEmailRenderSpec): string {
  const cleanDomain = sanitizeUrl(spec.domain, "https://www.karviontechnologies.in").replace(/\/+$/, "");
  const safeCompany = safeString(spec.companyName || "KARVION TECHNOLOGIES", 120);
  const safeEmail = isValidEmailAddress(spec.officialEmail)
    ? spec.officialEmail.trim()
    : "admin@karviontechnologies.in";
  const currentYear = new Date().getFullYear();

  const lines: string[] = [
    `${safeCompany} — CORPORATE COMMUNICATIONS`,
    spec.eyebrow,
    spec.heading,
    "=".repeat(48),
  ];

  if (spec.statusBadge) {
    lines.push(`Status: ${spec.statusBadge.label}`);
  }
  if (spec.referenceCode) {
    lines.push(`${spec.referenceLabel || "Reference Number"}: ${spec.referenceCode}`);
  }

  lines.push("");
  for (const p of spec.leadParagraphs) {
    const clean = safeString(p, 3000);
    if (clean) lines.push(clean, "");
  }

  const rows = (spec.infoRows || []).filter((r) => safeString(r.label, 80) && safeString(r.value, 500));
  if (rows.length > 0) {
    lines.push(spec.infoSectionTitle || "CLIENT INFORMATION");
    lines.push("-".repeat(32));
    for (const r of rows) {
      lines.push(`${r.label}: ${r.value}`);
    }
    lines.push("");
  }

  if (spec.highlights && spec.highlights.length > 0) {
    lines.push("KEY HIGHLIGHTS");
    for (const h of spec.highlights) {
      const clean = safeString(h, 400);
      if (clean) lines.push(`- ${clean}`);
    }
    lines.push("");
  }

  if (spec.messageBody && safeString(spec.messageBody, 6000)) {
    lines.push(spec.messageSectionTitle || "ADDITIONAL INFORMATION");
    lines.push("-".repeat(32));
    lines.push(safeString(spec.messageBody, 6000), "");
  }

  if (spec.nextSteps && spec.nextSteps.length > 0) {
    lines.push(spec.nextStepsTitle || "WHAT HAPPENS NEXT");
    for (const s of spec.nextSteps) {
      lines.push(`${s.code} ${s.title}: ${s.description}`);
    }
    lines.push("");
  }

  if (spec.primaryCta) {
    lines.push(`${spec.primaryCta.label}: ${sanitizeUrl(spec.primaryCta.url, cleanDomain)}`);
  }
  if (spec.secondaryLink) {
    lines.push(`${spec.secondaryLink.label}: ${sanitizeUrl(spec.secondaryLink.url, cleanDomain)}`);
  }

  lines.push(
    "",
    "---",
    safeCompany,
    "Software Engineering | Cybersecurity | AI Systems",
    `Official Website: ${cleanDomain}`,
    `Official Business Email: ${safeEmail}`,
    `Privacy Policy: ${cleanDomain}/privacy-policy/`,
    `Copyright (c) ${currentYear} ${safeCompany}. All rights reserved.`
  );

  if (spec.preferencesUrl) {
    lines.push(`Manage Preferences: ${sanitizeUrl(spec.preferencesUrl, cleanDomain)}`);
  }
  if (spec.unsubscribeUrl) {
    lines.push(`Unsubscribe: ${sanitizeUrl(spec.unsubscribeUrl, cleanDomain)}`);
  }

  return lines.join("\n");
}
