import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCategory, getPhotosBySession, getSessionBySlug } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { SiteShell } from "@/components/layout/SiteShell";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ category: string; session: string }>;
}) {
  await connection();
  const { category: catSlug, session: slug } = await params;
  const category = await getCategory(catSlug);
  const session = await getSessionBySlug(slug);
  if (!category || !session || session.category_id !== category.id) notFound();
  const photos = await getPhotosBySession(session.id);

  return (
    <SiteShell>
      <Breadcrumb category={category.title} categorySlug={catSlug} title={session.title} />
      <h1 className="mb-16 font-sans text-5xl font-bold uppercase md:text-7xl">{session.title}</h1>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.id}
            src={mediaUrl(p.storage_key)}
            alt={p.alt}
            width={p.width}
            height={p.height}
            loading="lazy"
            className="mb-4 w-full break-inside-avoid"
          />
        ))}
      </div>
    </SiteShell>
  );
}

function Breadcrumb({ category, categorySlug, title }: { category: string; categorySlug: string; title: string }) {
  return (
    <p className="mb-6 text-xs tracking-widest text-white/50 uppercase">
      <a href={`/${categorySlug}`} className="hover:text-white">{category}</a> / {title}
    </p>
  );
}
