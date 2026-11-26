import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { updateSession } from "@/lib/admin/content";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });

  const patch: { title?: string; published?: boolean; coverPhotoId?: string | null } = {};
  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title || title.length > 120) return Response.json({ ok: false, message: "Título no válido." }, { status: 400 });
    patch.title = title;
  }
  if (typeof body.published === "boolean") patch.published = body.published;
  if (body.coverPhotoId === null || typeof body.coverPhotoId === "string") patch.coverPhotoId = body.coverPhotoId;

  const { env } = await getCloudflareContext({ async: true });
  await updateSession(env, id, patch);
  return Response.json({ ok: true });
}
