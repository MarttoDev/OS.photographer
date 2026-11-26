import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { deletePhoto, movePhoto } from "@/lib/admin/content";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (body?.direction !== -1 && body?.direction !== 1) return Response.json({ ok: false }, { status: 400 });

  const { env } = await getCloudflareContext({ async: true });
  await movePhoto(env, id, body.direction);
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const { env } = await getCloudflareContext({ async: true });
  const found = await deletePhoto(env, id);
  return Response.json({ ok: found }, { status: found ? 200 : 404 });
}
