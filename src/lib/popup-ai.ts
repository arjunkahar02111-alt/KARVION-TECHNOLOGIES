import crypto from "node:crypto";
import {
  deleteSiteSecretRow,
  getEncryptedSiteSecretRow,
  setEncryptedSiteSecretRow,
} from "@/lib/db";
import {
  createDefaultPopupCampaign,
  sanitizeHexColor,
  sanitizeMediaUrl,
  sanitizePopupCtaUrl,
  sanitizeRichInlineText,
} from "@/lib/popups";
import type {
  PopupAnalyticsSummary,
  PopupAnimationPreset,
  PopupAspectRatio,
  PopupCampaign,
  PopupLayoutTemplate,
} from "@/lib/types";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_SECRET_KEY = "gemini_api_key";

function getCipherKey(): Buffer {
  const secret = process.env.SESSION_SECRET || "karvion-dev-ip-salt";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSecret(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getCipherKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}

export function decryptSecret(packed: string): string | null {
  try {
    const [ivB64, tagB64, encB64] = packed.split(".");
    if (!ivB64 || !tagB64 || !encB64) return null;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getCipherKey(),
      Buffer.from(ivB64, "base64url")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(encB64, "base64url")),
      decipher.final(),
    ]);
    return dec.toString("utf8").trim() || null;
  } catch {
    return null;
  }
}

export function getGeminiStatus(): {
  configured: boolean;
  source: "env" | "admin_vault" | "none";
  model: string;
} {
  const envKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "").trim();
  if (envKey) return { configured: true, source: "env", model: GEMINI_MODEL };
  const row = getEncryptedSiteSecretRow(GEMINI_SECRET_KEY);
  const decrypted = row ? decryptSecret(row) : null;
  if (decrypted) return { configured: true, source: "admin_vault", model: GEMINI_MODEL };
  return { configured: false, source: "none", model: GEMINI_MODEL };
}

export function resolveGeminiApiKey(): { apiKey: string | null; source: "env" | "admin_vault" | "none" } {
  const envKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "").trim();
  if (envKey) return { apiKey: envKey, source: "env" };
  const row = getEncryptedSiteSecretRow(GEMINI_SECRET_KEY);
  const decrypted = row ? decryptSecret(row) : null;
  if (decrypted) return { apiKey: decrypted, source: "admin_vault" };
  return { apiKey: null, source: "none" };
}

export function saveAdminGeminiKey(apiKey: string) {
  setEncryptedSiteSecretRow(GEMINI_SECRET_KEY, encryptSecret(apiKey.trim()));
}

export function clearAdminGeminiKey(): boolean {
  return deleteSiteSecretRow(GEMINI_SECRET_KEY);
}

async function callGeminiJson<T>(systemPrompt: string, userPrompt: string): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const { apiKey } = resolveGeminiApiKey();
  if (!apiKey) {
    return { ok: false, error: "Gemini API key not configured." };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(16000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      }),
    });

    const json = (await res.json().catch(() => null)) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    } | null;

    if (!res.ok) {
      return { ok: false, error: json?.error?.message || `Gemini API returned ${res.status}` };
    }

    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText) return { ok: false, error: "Empty response from Gemini." };
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    return { ok: true, data: JSON.parse(cleaned) as T };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Gemini request failed." };
  }
}

export interface AiDesignBlueprintResult {
  providerUsed: "gemini" | "karvion_engine";
  note?: string;
  campaignPatch: Partial<PopupCampaign>;
  recommendedDimensions: string;
  rationale: string;
}

const VALID_LAYOUTS = new Set<PopupLayoutTemplate>([
  "welcome",
  "image_promo",
  "full_width",
  "product_launch",
  "special_offer",
  "custom_media",
  "newsletter",
  "maintenance",
  "limited_campaign",
  "minimal_toast",
  "two_column",
]);

const VALID_ANIMATIONS = new Set<PopupAnimationPreset>([
  "smooth_fade",
  "scale_in",
  "slide_up",
  "slide_side",
  "soft_blur",
  "3d_entrance",
  "minimal_zoom",
  "none",
]);

function sanitizeCampaignPatch(raw: Record<string, unknown>, base: PopupCampaign): Partial<PopupCampaign> {
  const layout =
    typeof raw.layout === "string" && VALID_LAYOUTS.has(raw.layout as PopupLayoutTemplate)
      ? (raw.layout as PopupLayoutTemplate)
      : base.layout;
  const animation =
    typeof raw.animation === "string" && VALID_ANIMATIONS.has(raw.animation as PopupAnimationPreset)
      ? (raw.animation as PopupAnimationPreset)
      : base.animation;

  const pUrl = sanitizePopupCtaUrl(raw.primaryCtaUrl ?? base.primaryCtaUrl);
  const sUrl = sanitizePopupCtaUrl(raw.secondaryCtaUrl ?? base.secondaryCtaUrl);

  const styleRaw = (raw.style && typeof raw.style === "object" ? raw.style : {}) as Record<string, unknown>;
  const mediaRaw = (raw.media && typeof raw.media === "object" ? raw.media : {}) as Record<string, unknown>;
  const targetRaw = (raw.targeting && typeof raw.targeting === "object" ? raw.targeting : {}) as Record<string, unknown>;

  return {
    name: sanitizeRichInlineText(typeof raw.name === "string" ? raw.name : base.name).slice(0, 120),
    layout,
    animation,
    badgeText: sanitizeRichInlineText(typeof raw.badgeText === "string" ? raw.badgeText : base.badgeText).slice(0, 60),
    heading: sanitizeRichInlineText(typeof raw.heading === "string" ? raw.heading : base.heading).slice(0, 160),
    subtitle: sanitizeRichInlineText(typeof raw.subtitle === "string" ? raw.subtitle : base.subtitle).slice(0, 220),
    description: sanitizeRichInlineText(typeof raw.description === "string" ? raw.description : base.description).slice(0, 1200),
    additionalText: sanitizeRichInlineText(typeof raw.additionalText === "string" ? raw.additionalText : base.additionalText).slice(0, 600),
    footerText: sanitizeRichInlineText(typeof raw.footerText === "string" ? raw.footerText : base.footerText).slice(0, 180),
    primaryCtaLabel: sanitizeRichInlineText(typeof raw.primaryCtaLabel === "string" ? raw.primaryCtaLabel : base.primaryCtaLabel).slice(0, 60),
    primaryCtaUrl: pUrl.ok && pUrl.normalized ? pUrl.normalized : base.primaryCtaUrl,
    secondaryCtaLabel: sanitizeRichInlineText(typeof raw.secondaryCtaLabel === "string" ? raw.secondaryCtaLabel : base.secondaryCtaLabel).slice(0, 60),
    secondaryCtaUrl: sUrl.ok ? sUrl.normalized : base.secondaryCtaUrl,
    enableNewsletterCapture:
      typeof raw.enableNewsletterCapture === "boolean" ? raw.enableNewsletterCapture : layout === "newsletter",
    style: {
      ...base.style,
      bgColor: sanitizeHexColor(styleRaw.bgColor, base.style.bgColor),
      surfaceColor: sanitizeHexColor(styleRaw.surfaceColor, base.style.surfaceColor),
      textColor: sanitizeHexColor(styleRaw.textColor, base.style.textColor),
      accentColor: sanitizeHexColor(styleRaw.accentColor, base.style.accentColor),
      buttonColor: sanitizeHexColor(styleRaw.buttonColor, base.style.buttonColor),
      buttonTextColor: sanitizeHexColor(styleRaw.buttonTextColor, base.style.buttonTextColor),
      textAlign: styleRaw.textAlign === "center" ? "center" : "left",
    },
    media: {
      ...base.media,
      desktopImageUrl:
        typeof mediaRaw.desktopImageUrl === "string" && sanitizeMediaUrl(mediaRaw.desktopImageUrl)
          ? sanitizeMediaUrl(mediaRaw.desktopImageUrl)
          : base.media.desktopImageUrl,
      imageAlt: sanitizeRichInlineText(typeof mediaRaw.imageAlt === "string" ? mediaRaw.imageAlt : base.media.imageAlt).slice(0, 180),
      aspectRatio:
        mediaRaw.aspectRatio === "16:9" ||
        mediaRaw.aspectRatio === "4:3" ||
        mediaRaw.aspectRatio === "1:1" ||
        mediaRaw.aspectRatio === "3:2" ||
        mediaRaw.aspectRatio === "auto"
          ? (mediaRaw.aspectRatio as PopupAspectRatio)
          : base.media.aspectRatio,
      imagePosition:
        mediaRaw.imagePosition === "top" ||
        mediaRaw.imagePosition === "left" ||
        mediaRaw.imagePosition === "right" ||
        mediaRaw.imagePosition === "background" ||
        mediaRaw.imagePosition === "center"
          ? mediaRaw.imagePosition
          : base.media.imagePosition,
    },
    targeting: {
      ...base.targeting,
      visitorType:
        targetRaw.visitorType === "first_time" || targetRaw.visitorType === "returning" || targetRaw.visitorType === "all"
          ? targetRaw.visitorType
          : base.targeting.visitorType,
      triggerType:
        targetRaw.triggerType === "delay" ||
        targetRaw.triggerType === "scroll" ||
        targetRaw.triggerType === "interaction" ||
        targetRaw.triggerType === "immediate"
          ? targetRaw.triggerType
          : base.targeting.triggerType,
      delaySeconds:
        typeof targetRaw.delaySeconds === "number"
          ? Math.max(0, Math.min(60, Math.round(targetRaw.delaySeconds)))
          : base.targeting.delaySeconds,
      scrollPercent:
        typeof targetRaw.scrollPercent === "number"
          ? Math.max(10, Math.min(90, Math.round(targetRaw.scrollPercent)))
          : base.targeting.scrollPercent,
    },
  };
}

function buildDeterministicDesignBlueprint(prompt: string): AiDesignBlueprintResult {
  const lower = prompt.toLowerCase();
  const isAi = /\b(ai|llm|rag|agent|studio|neural|machine learning)\b/.test(lower);
  const isSecurity = /\b(security|pentest|audit|cyber|owasp|hack|defense)\b/.test(lower);
  const isCloud = /\b(vps|cloud|server|ubuntu|docker|hosting|devops)\b/.test(lower);
  const isNewsletter = /\b(newsletter|subscribe|email|blog|digest|alert)\b/.test(lower);
  const isToast = /\b(minimal|toast|corner|subtle|notice)\b/.test(lower);
  const isBlue = /\b(blue|cyan|futuristic|electric|neon)\b/.test(lower);

  const imageUrl = isSecurity
    ? "/images/blog/security-architecture-cover.jpg"
    : isCloud
      ? "/images/blog/cloud-vps-cluster-cover.jpg"
      : isAi
        ? "/images/blog/llm-gateway-security-cover.jpg"
        : "/images/blog/api-automation-cover.jpg";

  const base = createDefaultPopupCampaign({
    name: isAi
      ? "AI Development Services Promo"
      : isSecurity
        ? "Cybersecurity Audit Launch"
        : isCloud
          ? "Managed Cloud & VPS Launch"
          : "Karvion Featured Campaign",
    layout: isToast ? "minimal_toast" : isNewsletter ? "newsletter" : "two_column",
    animation: isBlue ? "soft_blur" : "scale_in",
    badgeText: isAi ? "AI ENGINEERING · KARVION" : isSecurity ? "CYBERSECURITY PRACTICE" : isCloud ? "MANAGED INFRASTRUCTURE" : "KARVION STUDIO",
    heading: isAi
      ? "Ship Guardrailed AI Agents & Custom LLM Systems"
      : isSecurity
        ? "Protect Your APIs & Cloud With Authorized Penetration Testing"
        : isCloud
          ? "Deploy Hardened NVMe VPS & Automated CI/CD Clusters"
          : "Accelerate Your Next Engineering Initiative",
    subtitle: isAi
      ? "RAG Knowledge Pipelines, Multi-LLM Routing & Token Governance"
      : isSecurity
        ? "OWASP Top 10 Audits, AuthZ Verification & Remediation Support"
        : isCloud
          ? "Docker Isolation, Nginx TLS 1.3 & Encrypted Off-Site Backups"
          : "Full-Stack Software, APIs & High-Reliability Cloud Systems",
    description:
      "Partner with **KARVION TECHNOLOGIES** to architect production-grade systems tailored to your business workflow—backed by transparent scope, clean documentation, and measurable engineering quality.",
    primaryCtaLabel: isAi ? "Explore AI Services" : isSecurity ? "Book Security Audit" : isCloud ? "Explore VPS & Cloud" : "Explore Services",
    primaryCtaUrl: isAi ? "/services/ai-development/" : isSecurity ? "/services/penetration-testing/" : isCloud ? "/vps-cloud/" : "/services/",
    secondaryCtaLabel: "Contact Engineering Team",
    secondaryCtaUrl: "/contact/",
    enableNewsletterCapture: isNewsletter,
    media: {
      desktopImageUrl: imageUrl,
      mobileImageUrl: "",
      imageAlt: "Karvion Technologies architectural preview",
      aspectRatio: isToast ? "16:9" : "4:3",
      imagePosition: isToast ? "top" : "right",
      imageFit: "cover",
      overlayOpacity: 25,
    },
    style: {
      bgColor: "#080D16",
      surfaceColor: isBlue ? "#09172E" : "#0B1424",
      textColor: "#FFFFFF",
      accentColor: "#00C8FF",
      buttonColor: "#087CFF",
      buttonTextColor: "#FFFFFF",
      headingSize: "lg",
      headingWeight: "700",
      textAlign: "left",
      textPosition: isToast ? "bottom" : "left",
      borderRadiusPx: 24,
      paddingPx: 28,
      sectionGapPx: 14,
    },
  });

  return {
    providerUsed: "karvion_engine",
    note: "Generated using Karvion built-in design engine. Add GEMINI_API_KEY in settings or environment for live Gemini generation.",
    campaignPatch: sanitizeCampaignPatch(base as unknown as Record<string, unknown>, base),
    recommendedDimensions: isToast ? "800x450px (16:9 WebP)" : "960x720px (4:3 WebP)",
    rationale:
      "Paired a midnight-navy and electric-cyan palette with two-column visual framing, clear benefit hierarchy, and first-party service routing.",
  };
}

export async function generateAiDesignBlueprint(
  prompt: string,
  currentDraft: PopupCampaign
): Promise<AiDesignBlueprintResult> {
  const systemPrompt = `You are KARVION AI Design Assistant for KARVION TECHNOLOGIES PVT LTD (https://www.karviontechnologies.in/).
Generate a complete, high-converting, non-intrusive website popup campaign JSON object.
Valid layouts: welcome, image_promo, full_width, product_launch, special_offer, custom_media, newsletter, maintenance, limited_campaign, minimal_toast, two_column.
Valid animations: smooth_fade, scale_in, slide_up, slide_side, soft_blur, 3d_entrance, minimal_zoom, none.
Valid relative URLs on karviontechnologies.in: /services/, /services/ai-development/, /services/penetration-testing/, /services/api-development/, /products/karvion-ai-studio/, /vps-cloud/, /blog/, /contact/.
Available existing images: /images/blog/llm-gateway-security-cover.jpg, /images/blog/ai-rag-pipeline-cover.jpg, /images/blog/security-architecture-cover.jpg, /images/blog/cloud-vps-cluster-cover.jpg, /images/blog/api-automation-cover.jpg.
Brand palette: #080D16 (Midnight Black), #0B1424 (Deep Navy), #087CFF (Electric Blue), #00C8FF (Cyan), #C8D1DC (Silver), #FFFFFF (White).
Never invent fake customer counts, reviews, or unsafe HTML.
Return STRICT JSON:
{
  "campaign": {
    "name": "...",
    "layout": "...",
    "animation": "...",
    "badgeText": "...",
    "heading": "...",
    "subtitle": "...",
    "description": "...",
    "additionalText": "...",
    "footerText": "...",
    "primaryCtaLabel": "...",
    "primaryCtaUrl": "/...",
    "secondaryCtaLabel": "...",
    "secondaryCtaUrl": "/...",
    "enableNewsletterCapture": false,
    "style": { "bgColor": "#080D16", "surfaceColor": "#0B1424", "textColor": "#FFFFFF", "accentColor": "#00C8FF", "buttonColor": "#087CFF", "buttonTextColor": "#FFFFFF", "textAlign": "left" },
    "media": { "desktopImageUrl": "/images/blog/...", "imageAlt": "...", "aspectRatio": "4:3", "imagePosition": "right" },
    "targeting": { "visitorType": "all", "triggerType": "delay", "delaySeconds": 4, "scrollPercent": 35 }
  },
  "recommendedDimensions": "960x720px (4:3 WebP)",
  "rationale": "Brief design & UX reasoning"
}`;

  const gem = await callGeminiJson<{
    campaign?: Record<string, unknown>;
    recommendedDimensions?: string;
    rationale?: string;
  }>(systemPrompt, `User request: ${prompt.trim()}`);

  if (!gem.ok || !gem.data?.campaign) {
    const fallback = buildDeterministicDesignBlueprint(prompt);
    if (!gem.ok && resolveGeminiApiKey().apiKey) {
      fallback.note = `Gemini fallback triggered (${gem.error}). Built-in Karvion generator applied cleanly.`;
    }
    return fallback;
  }

  return {
    providerUsed: "gemini",
    campaignPatch: sanitizeCampaignPatch(gem.data.campaign, currentDraft),
    recommendedDimensions: String(gem.data.recommendedDimensions || "960x720px (4:3 WebP)"),
    rationale: String(gem.data.rationale || "Tailored layout, colors, copy, and targeting generated via Gemini."),
  };
}

export async function generateAiCopySuggestions(
  topicOrPage: string,
  tone: "professional" | "friendly" | "corporate",
  currentDraft: PopupCampaign
) {
  const systemPrompt = `You are KARVION AI Copy Strategist. Suggest headlines, CTA buttons, and a concise description for a website popup in ${tone} tone.
Return STRICT JSON:
{
  "headlines": ["...", "...", "..."],
  "ctas": [{ "label": "...", "url": "/..." }, { "label": "...", "url": "/..." }, { "label": "...", "url": "/..." }],
  "subtitle": "...",
  "description": "..."
}`;

  const gem = await callGeminiJson<{
    headlines?: string[];
    ctas?: Array<{ label: string; url: string }>;
    subtitle?: string;
    description?: string;
  }>(
    systemPrompt,
    `Topic/Page Context: ${topicOrPage || currentDraft.heading}\nCurrent heading: ${currentDraft.heading}\nCurrent description: ${currentDraft.description}`
  );

  if (!gem.ok || !gem.data?.headlines) {
    const tonePrefix =
      tone === "friendly"
        ? "Ready to build something remarkable?"
        : tone === "corporate"
          ? "Enterprise Engineering & Governance"
          : "Production Systems Built Right";
    return {
      providerUsed: "karvion_engine" as const,
      headlines: [
        `${tonePrefix}: Explore Karvion Solutions`,
        `Accelerate Your Architecture With Karvion Technologies`,
        `Custom Software, AI & Security Audited for Production`,
      ],
      ctas: [
        { label: "Explore Services", url: "/services/" },
        { label: "Schedule Consultation", url: "/contact/" },
        { label: "View AI Studio", url: "/products/karvion-ai-studio/" },
      ],
      subtitle:
        tone === "friendly"
          ? "Practical engineering, clean APIs, and transparent execution from day one."
          : "End-to-end software delivery, API architecture, and authorized security assessments.",
      description:
        "Work directly with senior engineers to scope custom software, RAG-powered AI workflows, or hardened Ubuntu VPS clusters built for reliability.",
    };
  }

  return {
    providerUsed: "gemini" as const,
    headlines: (gem.data.headlines || []).map((h) => sanitizeRichInlineText(h).slice(0, 140)).slice(0, 4),
    ctas: (gem.data.ctas || [])
      .map((c) => {
        const cleanUrl = sanitizePopupCtaUrl(c.url);
        return {
          label: sanitizeRichInlineText(c.label).slice(0, 50),
          url: cleanUrl.ok && cleanUrl.normalized ? cleanUrl.normalized : "/contact/",
        };
      })
      .slice(0, 4),
    subtitle: sanitizeRichInlineText(gem.data.subtitle || currentDraft.subtitle).slice(0, 200),
    description: sanitizeRichInlineText(gem.data.description || currentDraft.description).slice(0, 1000),
  };
}

export async function rewritePopupCopyTone(
  currentDraft: PopupCampaign,
  tone: "professional" | "friendly" | "corporate"
) {
  const systemPrompt = `Rewrite the provided website popup text strictly in a ${tone} tone while preserving factual accuracy and concise scannability. Do not invent claims or html tags.
Return STRICT JSON: { "heading": "...", "subtitle": "...", "description": "...", "primaryCtaLabel": "..." }`;

  const gem = await callGeminiJson<{
    heading?: string;
    subtitle?: string;
    description?: string;
    primaryCtaLabel?: string;
  }>(
    systemPrompt,
    JSON.stringify({
      heading: currentDraft.heading,
      subtitle: currentDraft.subtitle,
      description: currentDraft.description,
      primaryCtaLabel: currentDraft.primaryCtaLabel,
    })
  );

  if (!gem.ok || !gem.data?.heading) {
    if (tone === "friendly") {
      return {
        providerUsed: "karvion_engine" as const,
        heading: currentDraft.heading.replace(/^Welcome to /, "Glad You're Here — Welcome to "),
        subtitle: currentDraft.subtitle || "Clear solutions, zero jargon—built with care.",
        description: `${currentDraft.description} Reach out anytime if you want a quick engineering walkthrough.`,
        primaryCtaLabel: currentDraft.primaryCtaLabel || "Let's Get Started",
      };
    }
    if (tone === "corporate") {
      return {
        providerUsed: "karvion_engine" as const,
        heading: currentDraft.heading,
        subtitle: currentDraft.subtitle || "Enterprise Architecture, Security Governance & Managed Delivery",
        description: `${currentDraft.description} Delivered under documented engineering SLAs and verification workflows.`,
        primaryCtaLabel: currentDraft.primaryCtaLabel || "Request Enterprise Brief",
      };
    }
    return {
      providerUsed: "karvion_engine" as const,
      heading: currentDraft.heading,
      subtitle: currentDraft.subtitle,
      description: currentDraft.description,
      primaryCtaLabel: currentDraft.primaryCtaLabel || "Learn More",
    };
  }

  return {
    providerUsed: "gemini" as const,
    heading: sanitizeRichInlineText(gem.data.heading || currentDraft.heading).slice(0, 160),
    subtitle: sanitizeRichInlineText(gem.data.subtitle || currentDraft.subtitle).slice(0, 220),
    description: sanitizeRichInlineText(gem.data.description || currentDraft.description).slice(0, 1200),
    primaryCtaLabel: sanitizeRichInlineText(gem.data.primaryCtaLabel || currentDraft.primaryCtaLabel).slice(0, 60),
  };
}

export async function suggestAudienceAndLayout(
  pageContext: string,
  currentDraft: PopupCampaign
) {
  const systemPrompt = `You are a Conversion UX & SEO Architect. Recommend the optimal non-intrusive popup layout, image dimensions, visitor audience, and trigger rule for the given page context without hurting Google Core Web Vitals or mobile usability.
Return STRICT JSON:
{
  "layout": "two_column",
  "recommendedDimensions": "960x720px (4:3 WebP, <180KB)",
  "visitorType": "first_time",
  "triggerType": "scroll",
  "delaySeconds": 5,
  "scrollPercent": 40,
  "frequencyMode": "once_session",
  "rationale": "..."
}`;

  const gem = await callGeminiJson<Record<string, unknown>>(
    systemPrompt,
    `Target page context: ${pageContext || currentDraft.targeting.pagePatterns.join(", ")}\nCampaign topic: ${currentDraft.heading}`
  );

  if (!gem.ok || !gem.data) {
    const ctx = (pageContext || "").toLowerCase();
    const isBlog = ctx.includes("/blog") || ctx.includes("/guides");
    const isPricing = ctx.includes("/pricing") || ctx.includes("/services");
    return {
      providerUsed: "karvion_engine" as const,
      layout: (isBlog ? "minimal_toast" : isPricing ? "two_column" : "welcome") as PopupLayoutTemplate,
      recommendedDimensions: isBlog ? "640x640px (1:1 Square WebP)" : "960x720px (4:3 WebP)",
      visitorType: (isPricing ? "returning" : "all") as "all" | "first_time" | "returning",
      triggerType: (isBlog ? "scroll" : "delay") as "delay" | "scroll" | "interaction" | "immediate",
      delaySeconds: isPricing ? 6 : 4,
      scrollPercent: isBlog ? 45 : 35,
      frequencyMode: "once_session" as const,
      rationale: isBlog
        ? "On editorial blog routes, a bottom-right minimal notification after 45% scroll protects reading experience and Google mobile interstitial guidelines."
        : isPricing
          ? "On commercial/pricing pages, a two-column consultation card triggered for returning evaluators balances conversion intent without disrupting initial paint."
          : "A delayed onboarding card triggered once per session welcomes visitors smoothly while keeping initial LCP uncluttered.",
    };
  }

  const d = gem.data;
  const layout =
    typeof d.layout === "string" && VALID_LAYOUTS.has(d.layout as PopupLayoutTemplate)
      ? (d.layout as PopupLayoutTemplate)
      : "two_column";
  return {
    providerUsed: "gemini" as const,
    layout,
    recommendedDimensions: String(d.recommendedDimensions || "960x720px (4:3 WebP)"),
    visitorType:
      d.visitorType === "first_time" || d.visitorType === "returning" ? d.visitorType : ("all" as const),
    triggerType:
      d.triggerType === "scroll" || d.triggerType === "interaction" || d.triggerType === "immediate"
        ? d.triggerType
        : ("delay" as const),
    delaySeconds: typeof d.delaySeconds === "number" ? Math.max(0, Math.min(60, Math.round(d.delaySeconds))) : 5,
    scrollPercent: typeof d.scrollPercent === "number" ? Math.max(10, Math.min(90, Math.round(d.scrollPercent))) : 40,
    frequencyMode:
      d.frequencyMode === "once_days" || d.frequencyMode === "always" ? d.frequencyMode : ("once_session" as const),
    rationale: sanitizeRichInlineText(String(d.rationale || "Optimized targeting & non-intrusive trigger recommendation.")),
  };
}

export async function analyzeCampaignPerformance(
  analytics: PopupAnalyticsSummary,
  targetCampaignId?: string
) {
  const focus = targetCampaignId
    ? analytics.byCampaign.find((c) => c.popupId === targetCampaignId)
    : analytics.byCampaign[0];

  const systemPrompt = `Analyze website popup engagement metrics concisely and recommend 3 concrete engineering/UX/copy optimizations. Never fabricate numbers not present in input.
Return STRICT JSON:
{
  "summary": "...",
  "recommendations": ["...", "...", "..."],
  "suggestedPriorityAdjustment": "..."
}`;

  const gem = await callGeminiJson<{
    summary?: string;
    recommendations?: string[];
    suggestedPriorityAdjustment?: string;
  }>(
    systemPrompt,
    JSON.stringify({ overall: { impressions: analytics.totalImpressions, clicks: analytics.totalClicks, ctrPct: analytics.overallCtrPct, conversions: analytics.totalConversions }, focus })
  );

  if (!gem.ok || !gem.data?.summary) {
    const recs: string[] = [];
    if (!focus || focus.impressions === 0) {
      recs.push("Campaign has 0 recorded impressions so far—verify status is Published and page patterns include active traffic routes like `/` or `/blog/*`.");
      recs.push("Use a 4-second delay or 35% scroll trigger rather than immediate popup display to capture higher-intent visitors.");
      recs.push("Test Mobile vs Desktop previews in the Live Preview panel to verify visual hierarchy and accessible CTA visibility.");
    } else {
      if (focus.ctrPct < 3) {
        recs.push(`Current CTR is ${focus.ctrPct}%—sharpen the main headline around a clear outcome and use high-contrast Electric Blue (#087CFF) button styling.`);
      } else {
        recs.push(`Strong engagement at ${focus.ctrPct}% CTR—consider testing a dedicated variant on high-intent service pages.`);
      }
      if (focus.closes > focus.totalClicks * 3 && focus.closes > 5) {
        recs.push("High dismiss count relative to clicks—increase trigger delay or switch blog pages to Minimal Notification toast format.");
      }
      if (focus.byDevice.mobile > focus.byDevice.desktop && focus.byDevice.mobile > 0) {
        recs.push("Mobile drives the majority of impressions—assign a dedicated compact Mobile Image Variant and test 375px preview framing.");
      }
    }
    return {
      providerUsed: "karvion_engine" as const,
      summary: focus
        ? `Campaign "${focus.name}": ${focus.impressions} impressions, ${focus.uniqueVisitors} unique visitors, ${focus.totalClicks} clicks (${focus.ctrPct}% CTR).`
        : `Studio Overview: ${analytics.activeCampaigns} active campaigns with ${analytics.totalImpressions} total impressions and ${analytics.overallCtrPct}% CTR.`,
      recommendations: recs,
    };
  }

  return {
    providerUsed: "gemini" as const,
    summary: sanitizeRichInlineText(gem.data.summary || ""),
    recommendations: (gem.data.recommendations || []).map((r) => sanitizeRichInlineText(r)).slice(0, 5),
  };
}
