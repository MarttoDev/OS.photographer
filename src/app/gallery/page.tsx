import Link from "next/link";
import { connection } from "next/server";
import { getCategories } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { GalleryList, type GalleryItem } from "@/components/gallery/GalleryList";

export default async function GalleryPage() {
  await connection();
  const categories = await getCategories();

  const items: GalleryItem[] = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    bgSrc: c.gallery_key ? mediaUrl(c.gallery_key) : null,
  }));

  return (
    <>
      <Link
        href="/"
        className="fixed top-8 left-8 z-[60] text-xs tracking-[0.3em] text-white/50 uppercase mix-blend-difference transition hover:text-white"
      >
        &larr; Home
      </Link>
      <GalleryList items={items} />
    </>
  );
}
