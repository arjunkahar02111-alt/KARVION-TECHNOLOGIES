import { canonicalUrl, SITE_URL } from "@/lib/seo";

export const INDEXNOW_KEY = "4d79f82ed1334d75ae02a3860b26bee8";
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export interface IndexNowResult {
  ok: boolean;
  status: number;
  submittedCount: number;
  message: string;
}

export function normalizeIndexNowUrls(pathsOrUrls: string[]): string[] {
  const host = new URL(SITE_URL).host;
  const out = new Set<string>();
  for (const raw of pathsOrUrls) {
    if (!raw || typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const full = trimmed.startsWith("http") ? trimmed : canonicalUrl(trimmed);
      const parsed = new URL(full);
      if (parsed.protocol === "https:" && parsed.host === host) {
        out.add(parsed.toString());
      }
    } catch {
      // skip invalid URLs
    }
    if (out.size >= 10000) break;
  }
  return [...out];
}

export async function submitIndexNow(pathsOrUrls: string[]): Promise<IndexNowResult> {
  const urlList = normalizeIndexNowUrls(pathsOrUrls);
  if (urlList.length === 0) {
    return { ok: false, status: 400, submittedCount: 0, message: "No valid canonical URLs to submit." };
  }

  if (process.env.INDEXNOW_DRY_RUN === "1") {
    return {
      ok: true,
      status: 200,
      submittedCount: urlList.length,
      message: `IndexNow dry-run validated ${urlList.length} canonical URL(s).`,
    };
  }

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList,
      }),
      signal: AbortSignal.timeout(6000),
    });

    const ok = res.status >= 200 && res.status < 300;
    return {
      ok,
      status: res.status,
      submittedCount: urlList.length,
      message: ok
        ? `IndexNow accepted ${urlList.length} URL(s) (HTTP ${res.status}).`
        : `IndexNow returned HTTP ${res.status}.`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      submittedCount: 0,
      message: err instanceof Error ? err.message : "IndexNow request failed.",
    };
  }
}
