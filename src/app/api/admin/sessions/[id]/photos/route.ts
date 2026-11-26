import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { addPhoto, getSessionAdmin } from "@/lib/admin/content";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 20000;

/** WebP files start with "RIFF" ... "WEBP". Checked on the server, not trusted from the client. */
function isWebp(bytes: Uint8Array): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  return bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
}

function intParam(url: URL, name: string): number | null {
  const n = Number(url.searchParams.get(name));
  return Number.isInteger(n) && n > 0 && n <= MAX_SIDE ? n : null;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return Response.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const url = new URL(request.url);
  const width = intParam(url, "w");
  const height = intParam(url, "h");
  if (!width || !height) return Response.json({ ok: false, message: "Dimensiones no válidas." }, { status: 400 });

  const bytes = await request.arrayBuffer();
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    return Response.json({ ok: false, message: "Archivo demasiado grande o vacío." }, { status: 413 });
  }
  if (!isWebp(new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength)))) {
    return Response.json({ ok: false, message: "Solo se aceptan WebP." }, { status: 415 });
  }

  const { env } = await getCloudflareContext({ async: true });
  const session = await getSessionAdmin(env, id);
  if (!session) return Response.json({ ok: false, message: "Sesión no existe." }, { status: 404 });

  const photoId = await addPhoto(env, session.id, session.slug, bytes, width, height);
  return Response.json({ ok: true, id: photoId });
}
