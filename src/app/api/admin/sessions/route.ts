import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { createSession, getCategoryBySlug } from "@/lib/admin/content";

const MAX_TITLE = 120;

export async function POST(request: Request) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const body = await request.json().catch(() => null);
  const categorySlug = typeof body?.categorySlug === "string" ? body.categorySlug : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title || title.length > MAX_TITLE) return Response.json({ ok: false, message: "Título no válido." }, { status: 400 });

  const { env } = await getCloudflareContext({ async: true });
  const category = await getCategoryBySlug(env, categorySlug);
  if (!category) return Response.json({ ok: false, message: "Categoría no existe." }, { status: 404 });

  const id = await createSession(env, category.id, title);
  return Response.json({ ok: true, id });
}
