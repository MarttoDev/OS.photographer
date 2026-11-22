import Link from "next/link";
import { connection } from "next/server";
import { getCategories, getPhotoByKey } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { GalleryList, type GalleryItem } from "@/components/gallery/GalleryList";

// Background photo shown on hover, per category slug (as in the original gallery1.html).
const BACKGROUND_KEYS: Record<string, string> = {
  commissions: "sessions/condy/133.webp",
  fashion: "sessions/new-balance/45.webp",
  playground: "sessions/20s/20.webp",
  editorial: "sessions/editorial/28.webp",
};

export default async function GalleryPage() {
  await connection();
  const categories = await getCategories();
  const photos = await Promise.all(
    categories.map((c) => (BACKGROUND_KEYS[c.slug] ? getPhotoByKey(BACKGROUND_KEYS[c.slug]) : null)),
  );

  const items: GalleryItem[] = categories.map((c, i) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    bgSrc: photos[i] ? mediaUrl(photos[i].storage_key) : null,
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
