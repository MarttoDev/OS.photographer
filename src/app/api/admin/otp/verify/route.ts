import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { normalizeEmail, verifyOtp } from "@/lib/auth/otp";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session";

const INVALID = { ok: false, message: "Código no válido o expirado." };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  const { env } = await getCloudflareContext({ async: true });
  const adminId = email ? await verifyOtp(env, email, code) : null;
  if (!adminId) return Response.json(INVALID, { status: 400 });

  const token = await createSession(env, adminId);
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  return Response.json({ ok: true });
}
