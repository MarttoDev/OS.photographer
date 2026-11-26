import { getCloudflareContext } from "@opennextjs/cloudflare";

export type Photo = {
  id: string;
  session_id: string;
  storage_key: string;
  width: number;
  height: number;
  alt: string;
  position: number;
};

export async function getPhotoByKey(storageKey: string): Promise<Photo | null> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB.prepare(
    "SELECT id, session_id, storage_key, width, height, alt, position FROM photos WHERE storage_key = ?",
  )
    .bind(storageKey)
    .first<Photo>();
}

export type Session = {
  id: string;
  category_id: string;
  slug: string;
  title: string;
  year: number | null;
  description: string | null;
  cover_photo_id: string | null;
};

export type Category = { id: string; slug: string; title: string; layout: string; gallery_key: string | null };

export async function getCategory(slug: string): Promise<Category | null> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB.prepare("SELECT id, slug, title, layout FROM categories WHERE slug = ?")
    .bind(slug)
    .first<Category>();
}

export async function getCategories(): Promise<Category[]> {
  const { env } = await getCloudflareContext({ async: true });
  const r = await env.DB.prepare(
    `SELECT c.id, c.slug, c.title, c.layout, p.storage_key AS gallery_key
       FROM categories c
       LEFT JOIN photos p ON p.id = c.gallery_photo_id
      ORDER BY c.position`,
  ).all<Category>();
  return r.results;
}

export async function getSessionsByCategory(categoryId: string): Promise<(Session & { cover_key: string | null })[]> {
  const { env } = await getCloudflareContext({ async: true });
  const r = await env.DB.prepare(
    `SELECT s.id, s.category_id, s.slug, s.title, s.year, s.description, s.cover_photo_id,
            p.storage_key AS cover_key
       FROM sessions s
       LEFT JOIN photos p ON p.id = s.cover_photo_id
      WHERE s.category_id = ? AND s.published = 1
      ORDER BY s.position`,
  )
    .bind(categoryId)
    .all<Session & { cover_key: string | null }>();
  return r.results;
}

export async function getSessionBySlug(slug: string): Promise<Session | null> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB.prepare(
    "SELECT id, category_id, slug, title, year, description, cover_photo_id FROM sessions WHERE slug = ? AND published = 1",
  )
    .bind(slug)
    .first<Session>();
}

export async function getPhotosBySession(sessionId: string): Promise<Photo[]> {
  const { env } = await getCloudflareContext({ async: true });
  const r = await env.DB.prepare(
    "SELECT id, session_id, storage_key, width, height, alt, position FROM photos WHERE session_id = ? AND published = 1 ORDER BY position",
  )
    .bind(sessionId)
    .all<Photo>();
  return r.results;
}
