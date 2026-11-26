import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getCategoryBySlug, listSessionsAdmin } from "@/lib/admin/content";
import { mediaUrl } from "@/lib/media";
import { AdminRow, AdminRowHeader, AdminThumb } from "@/components/admin/AdminRow";
import { NewSessionTile } from "@/components/admin/NewSessionTile";

export default async function AdminCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  await connection();
  if (!(await getCurrentAdmin())) redirect("/admin/login");

  const { category: slug } = await params;
  const { env } = await getCloudflareContext({ async: true });
  const category = await getCategoryBySlug(env, slug);
  if (!category) notFound();
  const sessions = await listSessionsAdmin(env, category.id);

  return (
    <main className="min-h-screen bg-black px-4 pt-8 pb-24 md:px-12">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/admin" className="text-[10px] tracking-[0.3em] text-white/60 uppercase hover:text-white">
          ← Panel
        </Link>
        <h1 className="font-sans text-xl font-bold tracking-normal text-white uppercase">{category.title}</h1>
      </header>

      <div className="max-w-6xl">
        <AdminRowHeader detail="Fotos" status="Estado" />
        <NewSessionTile categorySlug={category.slug} />
        {sessions.map((s) => (
          <AdminRow
            key={s.id}
            href={`/admin/s/${s.id}`}
            leading={<AdminThumb src={s.cover_key ? mediaUrl(s.cover_key) : null} />}
            title={s.title}
            detail={`${s.photo_count} fotos`}
            status={s.published === 1 ? { label: "Visible" } : { label: "Oculta", warn: true }}
          />
        ))}
        {sessions.length === 0 && <p className="px-2 py-6 text-sm text-white/50">Aún no hay sesiones.</p>}
      </div>
    </main>
  );
}
