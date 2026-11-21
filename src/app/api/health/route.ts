import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET() {
  await connection();
  const { env } = await getCloudflareContext({ async: true });
  const row = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  return Response.json({ ok: row?.ok === 1, runtime: "workers" });
}
