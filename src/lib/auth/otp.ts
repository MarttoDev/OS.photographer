import { hmacHex, randomOtpCode, safeEqual } from "./crypto";
import { sendOtpEmail } from "./email";

const OTP_TTL = "+5 minutes";
const MAX_ATTEMPTS = 5;
const REQUEST_WINDOW = "-15 minutes";
const MAX_REQUESTS_PER_WINDOW = 3;
const CLEANUP_AGE = "-1 day";

/** Lowercase + trim. Returns null when the value is not a plausible email. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

/**
 * Issues a code for an active admin. For unknown or inactive emails, or when rate-limited,
 * it returns without doing anything, so the caller's response cannot reveal which emails are authorized.
 */
export async function requestOtp(env: CloudflareEnv, email: string): Promise<void> {
  const admin = await env.DB.prepare("SELECT id FROM admin_users WHERE email = ? AND is_active = 1")
    .bind(email)
    .first<{ id: string }>();
  if (!admin) return;

  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM admin_otp_codes WHERE email = ? AND created_at > datetime('now', ?)",
  )
    .bind(email, REQUEST_WINDOW)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_REQUESTS_PER_WINDOW) return;

  const code = randomOtpCode();
  const codeHash = await hmacHex(env.AUTH_SECRET, `otp:${email}:${code}`);
  await env.DB.batch([
    // Invalidate previous codes for this email.
    env.DB.prepare("UPDATE admin_otp_codes SET used_at = datetime('now') WHERE email = ? AND used_at IS NULL").bind(email),
    env.DB.prepare("INSERT INTO admin_otp_codes (id, email, code_hash, expires_at) VALUES (?, ?, ?, datetime('now', ?))").bind(
      crypto.randomUUID(),
      email,
      codeHash,
      OTP_TTL,
    ),
    env.DB.prepare("DELETE FROM admin_otp_codes WHERE expires_at < datetime('now', ?)").bind(CLEANUP_AGE),
  ]);

  await sendOtpEmail(env, code, email);
}

/** Returns the admin id when the code is valid for this email, otherwise null. */
export async function verifyOtp(env: CloudflareEnv, email: string, code: string): Promise<string | null> {
  if (!/^\d{6}$/.test(code)) return null;

  const row = await env.DB.prepare(
    "SELECT id, code_hash FROM admin_otp_codes WHERE email = ? AND used_at IS NULL AND expires_at > datetime('now') AND attempts < ? ORDER BY created_at DESC LIMIT 1",
  )
    .bind(email, MAX_ATTEMPTS)
    .first<{ id: string; code_hash: string }>();
  if (!row) return null;

  // Count the attempt before comparing. The conditional UPDATE keeps concurrent guesses from exceeding the limit.
  const bump = await env.DB.prepare(
    "UPDATE admin_otp_codes SET attempts = attempts + 1 WHERE id = ? AND used_at IS NULL AND expires_at > datetime('now') AND attempts < ?",
  )
    .bind(row.id, MAX_ATTEMPTS)
    .run();
  if (bump.meta.changes !== 1) return null;

  const expected = await hmacHex(env.AUTH_SECRET, `otp:${email}:${code}`);
  if (!safeEqual(expected, row.code_hash)) return null;

  // Single use: only one concurrent request can flip used_at from NULL.
  const used = await env.DB.prepare("UPDATE admin_otp_codes SET used_at = datetime('now') WHERE id = ? AND used_at IS NULL")
    .bind(row.id)
    .run();
  if (used.meta.changes !== 1) return null;

  const admin = await env.DB.prepare("SELECT id FROM admin_users WHERE email = ? AND is_active = 1")
    .bind(email)
    .first<{ id: string }>();
  return admin?.id ?? null;
}
