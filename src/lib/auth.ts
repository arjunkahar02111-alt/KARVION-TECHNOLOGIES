import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";
import { verifyTotpCode } from "@/lib/totp";

const SESSION_COOKIE_NAME = "karvion_admin_session";
const PORTAL_COOKIE_NAME = "karvion_portal_session";
const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();

interface SignedSessionPayload {
  sid: string;
  uid: string;
  email: string;
  fullName: string;
  role: string;
  totpEnabled: boolean;
  exp: number;
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "karvion-dev-ip-salt";
}

function signSessionToken(payload: SignedSessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifySignedSessionToken(token: string): SignedSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SignedSessionPayload;
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp <= Date.now()) return null;
    if (!parsed.uid || !parsed.email || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hashIp(ip: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(ip).digest("hex").slice(0, 24);
}

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT_MAP.get(key);
  if (!entry || entry.resetAt <= now) {
    RATE_LIMIT_MAP.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export async function authenticateAdmin(
  email: string,
  password: string,
  ip: string,
  userAgent: string,
  totpCode?: string
) {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const user = db
    .prepare("SELECT * FROM users WHERE email = ? AND is_active = 1")
    .get(normalized) as
    | {
        id: string;
        email: string;
        password_hash: string;
        full_name: string;
        role: string;
        totp_secret: string | null;
        totp_enabled: number;
        failed_attempts: number;
        locked_until: string | null;
      }
    | undefined;

  if (!user) {
    logAudit(null, "LOGIN_FAILED_UNKNOWN_EMAIL", "User", normalized, undefined, ip);
    return { ok: false as const, reason: "Invalid credentials." };
  }

  if (!ADMIN_ROLES.has(user.role)) {
    logAudit(user.id, "LOGIN_DENIED_NON_ADMIN_ROLE", "User", user.id, { role: user.role }, ip);
    return { ok: false as const, reason: "This account does not have administrator console permissions." };
  }

  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    return { ok: false as const, reason: "Account temporarily locked due to repeated failed attempts." };
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    const nextAttempts = (user.failed_attempts || 0) + 1;
    const lockedUntil = nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
    db.prepare("UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?").run(
      nextAttempts,
      lockedUntil,
      user.id
    );
    logAudit(user.id, "LOGIN_FAILED_BAD_PASSWORD", "User", user.id, { attempts: nextAttempts }, ip);
    return { ok: false as const, reason: "Invalid credentials." };
  }

  if (user.totp_enabled === 1 && user.totp_secret) {
    if (!totpCode || !totpCode.trim()) {
      return {
        ok: false as const,
        mfaRequired: true as const,
        reason: "Enter the 6-digit code from your authenticator app.",
      };
    }
    if (!verifyTotpCode(user.totp_secret, totpCode)) {
      logAudit(user.id, "LOGIN_FAILED_BAD_TOTP", "User", user.id, undefined, ip);
      return {
        ok: false as const,
        mfaRequired: true as const,
        reason: "Invalid authenticator code.",
      };
    }
  }

  const sessionId = crypto.randomUUID();
  const now = new Date();
  const expMs = now.getTime() + 1000 * 60 * 60 * 12;
  const expiresAt = new Date(expMs).toISOString();

  const signedToken = signSessionToken({
    sid: sessionId,
    uid: user.id,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    totpEnabled: user.totp_enabled === 1,
    exp: expMs,
  });
  const tokenHash = crypto.createHash("sha256").update(signedToken).digest("hex");

  db.prepare("UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?").run(
    now.toISOString(),
    user.id
  );
  db.prepare(
    "INSERT INTO sessions (id, user_id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(sessionId, user.id, tokenHash, ip, userAgent.slice(0, 200), expiresAt, now.toISOString());

  logAudit(user.id, "LOGIN_SUCCESS", "Session", user.id, { mfa: user.totp_enabled === 1 }, ip);

  return {
    ok: true as const,
    token: signedToken,
    expiresAt,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      totpEnabled: user.totp_enabled === 1,
    },
  };
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifySignedSessionToken(token);
  if (!verified || !ADMIN_ROLES.has(verified.role)) return null;

  // Check local DB revocation/active status if present in this container
  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const row = getDb()
      .prepare("SELECT revoked_at FROM sessions WHERE token_hash = ?")
      .get(tokenHash) as { revoked_at: string | null } | undefined;
    if (row && row.revoked_at) return null;

    const userRow = getDb()
      .prepare("SELECT is_active, totp_enabled FROM users WHERE id = ?")
      .get(verified.uid) as { is_active: number; totp_enabled: number } | undefined;
    if (userRow && userRow.is_active !== 1) return null;

    return {
      sessionId: verified.sid,
      userId: verified.uid,
      email: verified.email,
      fullName: verified.fullName,
      role: verified.role,
      totpEnabled: userRow ? userRow.totp_enabled === 1 : verified.totpEnabled,
    };
  } catch {
    return {
      sessionId: verified.sid,
      userId: verified.uid,
      email: verified.email,
      fullName: verified.fullName,
      role: verified.role,
      totpEnabled: verified.totpEnabled,
    };
  }
}

export async function authenticatePortalUser(email: string, password: string, ip: string, userAgent: string) {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const user = db
    .prepare("SELECT * FROM users WHERE email = ? AND is_active = 1")
    .get(normalized) as
    | {
        id: string;
        email: string;
        password_hash: string;
        full_name: string;
        role: string;
      }
    | undefined;

  if (!user) return { ok: false as const, reason: "Invalid client portal credentials." };
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return { ok: false as const, reason: "Invalid client portal credentials." };

  const sessionId = crypto.randomUUID();
  const now = new Date();
  const expMs = now.getTime() + 1000 * 60 * 60 * 12;
  const expiresAt = new Date(expMs).toISOString();

  const signedToken = signSessionToken({
    sid: sessionId,
    uid: user.id,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    totpEnabled: false,
    exp: expMs,
  });
  const tokenHash = crypto.createHash("sha256").update(signedToken).digest("hex");

  db.prepare(
    "INSERT INTO sessions (id, user_id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(sessionId, user.id, tokenHash, ip, userAgent.slice(0, 200), expiresAt, now.toISOString());

  logAudit(user.id, "PORTAL_LOGIN_SUCCESS", "Session", user.id, { role: user.role }, ip);

  return {
    ok: true as const,
    token: signedToken,
    expiresAt,
    user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
  };
}

export async function getPortalSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifySignedSessionToken(token);
  if (!verified) return null;

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const row = getDb()
      .prepare("SELECT revoked_at FROM sessions WHERE token_hash = ?")
      .get(tokenHash) as { revoked_at: string | null } | undefined;
    if (row && row.revoked_at) return null;
  } catch {
    // allow verified stateless token on serverless cold instance
  }

  return {
    sessionId: verified.sid,
    userId: verified.uid,
    email: verified.email,
    fullName: verified.fullName,
    role: verified.role,
  };
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  getDb()
    .prepare("UPDATE sessions SET revoked_at = ? WHERE token_hash = ?")
    .run(new Date().toISOString(), tokenHash);
}

export async function revokePortalSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_COOKIE_NAME)?.value;
  if (!token) return;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  getDb()
    .prepare("UPDATE sessions SET revoked_at = ? WHERE token_hash = ?")
    .run(new Date().toISOString(), tokenHash);
}

export const ADMIN_COOKIE_NAME = SESSION_COOKIE_NAME;
export const PORTAL_COOKIE = PORTAL_COOKIE_NAME;

// Magic-byte signature check for safe attachments (PDF, PNG, JPG, TXT, ZIP)
export function validateAttachmentBuffer(buf: Buffer, declaredMime: string): { valid: boolean; reason?: string } {
  if (buf.length === 0 || buf.length > 10 * 1024 * 1024) {
    return { valid: false, reason: "File size must be between 1 byte and 10 MB." };
  }
  const hex = buf.subarray(0, 8).toString("hex").toLowerCase();
  const isPdf = hex.startsWith("25504446"); // %PDF
  const isPng = hex.startsWith("89504e470d0a1a0a");
  const isJpg = hex.startsWith("ffd8ff");
  const isZipOrDocx = hex.startsWith("504b0304");
  const isPlainText = declaredMime === "text/plain" && !buf.subarray(0, 64).includes(0);

  if (isPdf || isPng || isJpg || isZipOrDocx || isPlainText) {
    return { valid: true };
  }
  return { valid: false, reason: "Unsupported file signature. Allowed: PDF, PNG, JPG, DOCX/ZIP, TXT." };
}
