import { getCloudflareContext } from "@opennextjs/cloudflare";
import { normalizeEmail, requestOtp } from "@/lib/auth/otp";

// Same answer whether or not the email is authorized (no enumeration).
const GENERIC_OK = { ok: true, message: "Si el correo está autorizado, recibirás un código." };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);

  if (email) {
    const { env } = await getCloudflareContext({ async: true });
    try {
      await requestOtp(env, email);
    } catch (err) {
      // Log the failure type only: never the code, the email or secrets.
      console.error("otp request failed:", err instanceof Error ? err.message : "unknown error");
    }
  }

  return Response.json(GENERIC_OK);
}
