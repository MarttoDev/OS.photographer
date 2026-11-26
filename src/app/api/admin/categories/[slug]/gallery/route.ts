import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listCategoryPhotos, setGalleryPhoto } from "@/lib/admin/content";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { slug } = await params;
  const { env } = await getCloudflareContext({ async: true });
  return Response.json({ ok: true, photos: await listCategoryPhotos(env, slug) });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { slug } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.photoId !== "string") return Response.json({ ok: false }, { status: 400 });

  const { env } = await getCloudflareContext({ async: true });
  const done = await setGalleryPhoto(env, slug, body.photoId);
  return Response.json({ ok: done }, { status: done ? 200 : 404 });
}
