import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCategory, getSessionsByCategory } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { SiteShell } from "@/components/layout/SiteShell";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  await connection();
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const sessions = await getSessionsByCategory(category.id);

  return (
    <SiteShell>
      <h1 className="mb-16 font-sans text-6xl font-bold uppercase md:text-8xl">{category.title}</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sessions.map((s) => (
          <Link key={s.id} href={`/${slug}/${s.slug}`} className="group relative block aspect-[4/5] overflow-hidden">
            {s.cover_key && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mediaUrl(s.cover_key)}
                alt={s.title}
                loading="lazy"
                className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
              />
            )}
            <span className="absolute bottom-4 left-4 text-xs tracking-widest text-white uppercase mix-blend-difference">
              {s.title}
            </span>
          </Link>
        ))}
      </div>
    </SiteShell>
  );
}
