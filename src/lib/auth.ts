import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";

const SESSION_COOKIE_NAME = "karvion_admin_session";
const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();

export function hashIp(ip: string): string {
  const secret = process.env.SESSION_SECRET || "karvion-dev-ip-salt";
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 24);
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

export async function authenticateAdmin(email: string, password: string, ip: string, userAgent: string) {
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
        failed_attempts: number;
        locked_until: string | null;
      }
    | undefined;

  if (!user) {
    logAudit(null, "LOGIN_FAILED_UNKNOWN_EMAIL", "User", normalized, undefined, ip);
    return { ok: false as const, reason: "Invalid credentials." };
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

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 12).toISOString();

  db.prepare("UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?").run(
    now.toISOString(),
    user.id
  );
  db.prepare(
    "INSERT INTO sessions (id, user_id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), user.id, tokenHash, ip, userAgent.slice(0, 200), expiresAt, now.toISOString());

  logAudit(user.id, "LOGIN_SUCCESS", "Session", user.id, undefined, ip);

  return {
    ok: true as const,
    token: rawToken,
    expiresAt,
    user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
  };
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = getDb()
    .prepare(
      `SELECT s.id as session_id, s.expires_at, u.id as user_id, u.email, u.full_name, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked_at IS NULL AND u.is_active = 1`
    )
    .get(tokenHash) as
    | {
        session_id: string;
        expires_at: string;
        user_id: string;
        email: string;
        full_name: string;
        role: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;

  return {
    sessionId: row.session_id,
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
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

export const ADMIN_COOKIE_NAME = SESSION_COOKIE_NAME;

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
