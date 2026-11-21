import Link from "next/link";
import { connection } from "next/server";
import { getCategories } from "@/lib/content";
import { SiteShell } from "@/components/layout/SiteShell";

export default async function GalleryPage() {
  await connection();
  const categories = await getCategories();
  return (
    <SiteShell>
      <h1 className="mb-16 font-sans text-6xl font-bold uppercase md:text-8xl">Gallery</h1>
      <ul className="flex flex-col gap-6">
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={`/${c.slug}`} className="font-sans text-4xl uppercase transition hover:text-gray-400 md:text-6xl">
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </SiteShell>
  );
}
