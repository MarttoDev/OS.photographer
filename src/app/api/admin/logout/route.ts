import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { revokeSessionToken, SESSION_COOKIE } from "@/lib/auth/session";

export async function POST() {
  const { env } = await getCloudflareContext({ async: true });
  const cookieStore = await cookies();
  await revokeSessionToken(env, cookieStore.get(SESSION_COOKIE)?.value);
  cookieStore.delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
