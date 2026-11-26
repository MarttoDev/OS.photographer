import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { hmacHex, randomToken } from "./crypto";

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL = "+7 days";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};

/** Creates a session row (only the token hash is stored) and returns the raw token for the cookie. */
export async function createSession(env: CloudflareEnv, adminId: string): Promise<string> {
  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO admin_sessions (id, admin_user_id, token_hash, expires_at) VALUES (?, ?, ?, datetime('now', ?))").bind(
      crypto.randomUUID(),
      adminId,
      await hmacHex(env.AUTH_SECRET, `session:${token}`),
      SESSION_TTL,
    ),
    env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at < datetime('now')"),
  ]);
  return token;
}

/** Looks up the admin for a raw token. Rejects expired sessions and inactive admins. */
export async function getAdminBySessionToken(
  env: CloudflareEnv,
  token: string | undefined,
): Promise<{ id: string; email: string } | null> {
  if (!token) return null;
  return env.DB.prepare(
    "SELECT u.id, u.email FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_user_id WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.is_active = 1",
  )
    .bind(await hmacHex(env.AUTH_SECRET, `session:${token}`))
    .first<{ id: string; email: string }>();
}

export async function revokeSessionToken(env: CloudflareEnv, token: string | undefined): Promise<void> {
  if (!token) return;
  await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?")
    .bind(await hmacHex(env.AUTH_SECRET, `session:${token}`))
    .run();
}

/** For server components and route handlers: the logged-in admin, or null. */
export async function getCurrentAdmin(): Promise<{ id: string; email: string } | null> {
  const { env } = await getCloudflareContext({ async: true });

  // Local-only shortcut: needs `next dev` AND DEV_AUTH_BYPASS=1 in .dev.vars. Never set in Cloudflare.
  if (process.env.NODE_ENV === "development" && env.DEV_AUTH_BYPASS === "1") {
    return env.DB.prepare("SELECT id, email FROM admin_users WHERE is_active = 1 ORDER BY created_at LIMIT 1").first<{
      id: string;
      email: string;
    }>();
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return getAdminBySessionToken(env, token);
}
