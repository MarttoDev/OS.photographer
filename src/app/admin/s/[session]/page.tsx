import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getSessionAdmin, listPhotosAdmin } from "@/lib/admin/content";
import { SessionManager } from "@/components/admin/SessionManager";

export default async function AdminSessionPage({ params }: { params: Promise<{ session: string }> }) {
  await connection();
  if (!(await getCurrentAdmin())) redirect("/admin/login");

  const { session: id } = await params;
  const { env } = await getCloudflareContext({ async: true });
  const session = await getSessionAdmin(env, id);
  if (!session) notFound();
  const photos = await listPhotosAdmin(env, session.id);

  return (
    <main className="min-h-screen bg-black px-4 pt-8 pb-24 md:px-12">
      <Link
        href={`/admin/c/${session.category_slug}`}
        className="mb-10 inline-block text-[10px] tracking-[0.3em] text-white/60 uppercase hover:text-white"
      >
        ← {session.category_title}
      </Link>
      <SessionManager session={session} photos={photos} />
    </main>
  );
}
