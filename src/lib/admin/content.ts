// Write-side data access for the admin. Route handlers and admin pages call these after checking the session.

export type AdminCategory = {
  id: string;
  slug: string;
  title: string;
  session_count: number;
  gallery_key: string | null;
};

export async function listCategoriesWithCounts(env: CloudflareEnv): Promise<AdminCategory[]> {
  const r = await env.DB.prepare(
    `SELECT c.id, c.slug, c.title, p.storage_key AS gallery_key, COUNT(DISTINCT s.id) AS session_count
       FROM categories c
       LEFT JOIN photos p ON p.id = c.gallery_photo_id
       LEFT JOIN sessions s ON s.category_id = c.id
      GROUP BY c.id
      ORDER BY c.position`,
  ).all<AdminCategory>();
  return r.results;
}

/** Every photo in the category, for the gallery-background picker. */
export async function listCategoryPhotos(
  env: CloudflareEnv,
  categorySlug: string,
): Promise<{ id: string; storage_key: string }[]> {
  const r = await env.DB.prepare(
    `SELECT p.id, p.storage_key
       FROM photos p
       JOIN sessions s ON s.id = p.session_id
       JOIN categories c ON c.id = s.category_id
      WHERE c.slug = ?
      ORDER BY s.position, p.position
      LIMIT 500`,
  )
    .bind(categorySlug)
    .all<{ id: string; storage_key: string }>();
  return r.results;
}

/** Sets the gallery background to a photo that belongs to this category. False if the pair does not match. */
export async function setGalleryPhoto(env: CloudflareEnv, categorySlug: string, photoId: string): Promise<boolean> {
  const res = await env.DB.prepare(
    `UPDATE categories
        SET gallery_photo_id = ?
      WHERE slug = ?
        AND EXISTS (
          SELECT 1 FROM photos p JOIN sessions s ON s.id = p.session_id
           WHERE p.id = ? AND s.category_id = categories.id
        )`,
  )
    .bind(photoId, categorySlug, photoId)
    .run();
  return res.meta.changes === 1;
}

export async function getCategoryBySlug(env: CloudflareEnv, slug: string) {
  return env.DB.prepare("SELECT id, slug, title FROM categories WHERE slug = ?")
    .bind(slug)
    .first<{ id: string; slug: string; title: string }>();
}

export type AdminSession = {
  id: string;
  title: string;
  published: number;
  cover_photo_id: string | null;
  cover_key: string | null;
  photo_count: number;
};

export async function listSessionsAdmin(env: CloudflareEnv, categoryId: string): Promise<AdminSession[]> {
  const r = await env.DB.prepare(
    `SELECT s.id, s.title, s.published, s.cover_photo_id, p.storage_key AS cover_key,
            (SELECT COUNT(*) FROM photos ph WHERE ph.session_id = s.id) AS photo_count
       FROM sessions s
       LEFT JOIN photos p ON p.id = s.cover_photo_id
      WHERE s.category_id = ?
      ORDER BY s.position`,
  )
    .bind(categoryId)
    .all<AdminSession>();
  return r.results;
}

export async function getSessionAdmin(env: CloudflareEnv, id: string) {
  return env.DB.prepare(
    `SELECT s.id, s.slug, s.title, s.published, s.cover_photo_id,
            c.slug AS category_slug, c.title AS category_title
       FROM sessions s
       JOIN categories c ON c.id = s.category_id
      WHERE s.id = ?`,
  )
    .bind(id)
    .first<{
      id: string;
      slug: string;
      title: string;
      published: number;
      cover_photo_id: string | null;
      category_slug: string;
      category_title: string;
    }>();
}

export type AdminPhoto = {
  id: string;
  storage_key: string;
  width: number;
  height: number;
  alt: string;
  position: number;
  published: number;
};

export async function listPhotosAdmin(env: CloudflareEnv, sessionId: string): Promise<AdminPhoto[]> {
  const r = await env.DB.prepare(
    "SELECT id, storage_key, width, height, alt, position, published FROM photos WHERE session_id = ? ORDER BY position",
  )
    .bind(sessionId)
    .all<AdminPhoto>();
  return r.results;
}

/** URL-safe slug from a title, with a random suffix so storage keys and public slugs never collide. */
function makeSlug(title: string): string {
  const base =
    title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "sesion";
  const suffix = [...crypto.getRandomValues(new Uint8Array(3))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${base}-${suffix}`;
}

export async function createSession(env: CloudflareEnv, categoryId: string, title: string): Promise<string> {
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO sessions (id, category_id, slug, title, position, published)
     VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM sessions WHERE category_id = ?), 1)`,
  )
    .bind(id, categoryId, makeSlug(title), title, categoryId)
    .run();
  return id;
}

export async function updateSession(
  env: CloudflareEnv,
  id: string,
  patch: { title?: string; published?: boolean; coverPhotoId?: string | null },
): Promise<void> {
  // Column names are fixed literals here, never taken from the request.
  const sets: string[] = [];
  const values: (string | number | null)[] = [];
  if (patch.title !== undefined) {
    sets.push("title = ?");
    values.push(patch.title);
  }
  if (patch.published !== undefined) {
    sets.push("published = ?");
    values.push(patch.published ? 1 : 0);
  }
  if (patch.coverPhotoId !== undefined) {
    sets.push("cover_photo_id = ?");
    values.push(patch.coverPhotoId);
  }
  if (sets.length === 0) return;
  await env.DB.prepare(`UPDATE sessions SET ${sets.join(", ")} WHERE id = ?`)
    .bind(...values, id)
    .run();
}

/** Stores a WebP photo in R2 and records it in D1. Caller has already validated the bytes. */
export async function addPhoto(
  env: CloudflareEnv,
  sessionId: string,
  sessionSlug: string,
  bytes: ArrayBuffer,
  width: number,
  height: number,
): Promise<string> {
  const id = crypto.randomUUID();
  const storageKey = `sessions/${sessionSlug}/${id}.webp`;
  await env.PHOTOS.put(storageKey, bytes, { httpMetadata: { contentType: "image/webp" } });
  try {
    await env.DB.prepare(
      `INSERT INTO photos (id, session_id, storage_key, width, height, alt, position)
       VALUES (?, ?, ?, ?, ?, '', (SELECT COALESCE(MAX(position), -1) + 1 FROM photos WHERE session_id = ?))`,
    )
      .bind(id, sessionId, storageKey, width, height, sessionId)
      .run();
  } catch (err) {
    await env.PHOTOS.delete(storageKey); // no orphan objects in R2
    throw err;
  }
  return id;
}

/** Swaps the photo with its neighbour in the given direction. No-op at the ends. */
export async function movePhoto(env: CloudflareEnv, photoId: string, direction: -1 | 1): Promise<void> {
  const me = await env.DB.prepare("SELECT id, session_id, position FROM photos WHERE id = ?")
    .bind(photoId)
    .first<{ id: string; session_id: string; position: number }>();
  if (!me) return;

  const neighbour = await env.DB.prepare(
    direction < 0
      ? "SELECT id, position FROM photos WHERE session_id = ? AND position < ? ORDER BY position DESC LIMIT 1"
      : "SELECT id, position FROM photos WHERE session_id = ? AND position > ? ORDER BY position ASC LIMIT 1",
  )
    .bind(me.session_id, me.position)
    .first<{ id: string; position: number }>();
  if (!neighbour) return;

  await env.DB.batch([
    env.DB.prepare("UPDATE photos SET position = ? WHERE id = ?").bind(neighbour.position, me.id),
    env.DB.prepare("UPDATE photos SET position = ? WHERE id = ?").bind(me.position, neighbour.id),
  ]);
}

/** Removes the photo from D1 first (so the UI never shows a dangling row), then deletes the R2 object. */
export async function deletePhoto(env: CloudflareEnv, photoId: string): Promise<boolean> {
  const photo = await env.DB.prepare("SELECT id, session_id, storage_key FROM photos WHERE id = ?")
    .bind(photoId)
    .first<{ id: string; session_id: string; storage_key: string }>();
  if (!photo) return false;

  await env.DB.batch([
    env.DB.prepare("UPDATE sessions SET cover_photo_id = NULL WHERE cover_photo_id = ?").bind(photo.id),
    env.DB.prepare("DELETE FROM photos WHERE id = ?").bind(photo.id),
  ]);
  await env.PHOTOS.delete(photo.storage_key);
  return true;
}
