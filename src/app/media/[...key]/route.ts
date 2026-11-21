import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  await connection();
  const { key } = await params;
  const storageKey = key.join("/");
  if (!/^sessions\/[a-z0-9-]+\/[^/]+\.webp$/.test(storageKey)) {
    return new Response("Not found", { status: 404 });
  }

  const { env } = await getCloudflareContext({ async: true });
  const object = await env.PHOTOS.get(storageKey);
  if (!object) return new Response("Not found", { status: 404 });

  return new Response(object.body, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: object.httpEtag,
    },
  });
}
