import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listCategoriesWithCounts } from "@/lib/admin/content";
import { mediaUrl } from "@/lib/media";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { AdminRow, AdminRowHeader } from "@/components/admin/AdminRow";
import { GalleryBgButton } from "@/components/admin/GalleryBgButton";

export default async function AdminPage() {
  await connection();
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const { env } = await getCloudflareContext({ async: true });
  const categories = await listCategoriesWithCounts(env);

  return (
    <main className="min-h-screen bg-black px-4 pt-8 pb-24 md:px-12">
      <header className="mb-12 flex items-center justify-between">
        <h1 className="font-sans text-xl font-bold tracking-normal text-white uppercase">Panel</h1>
        <div className="flex items-center gap-6">
          <Link href="/" className="text-[10px] tracking-[0.3em] text-white/60 uppercase hover:text-white">
            Ver web
          </Link>
          <LogoutButton />
        </div>
      </header>

      <div className="max-w-6xl">
        <AdminRowHeader detail="Sesiones" />
        {categories.map((c) => (
          <AdminRow
            key={c.id}
            href={`/admin/c/${c.slug}`}
            leading={
              <GalleryBgButton slug={c.slug} title={c.title} src={c.gallery_key ? mediaUrl(c.gallery_key) : null} />
            }
            title={c.title}
            detail={`${c.session_count} sesiones`}
          />
        ))}
      </div>
    </main>
  );
}
