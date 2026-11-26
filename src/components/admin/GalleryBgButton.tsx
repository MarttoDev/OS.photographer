"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { mediaUrl } from "@/lib/media";

type Photo = { id: string; storage_key: string };

/**
 * The category's gallery background. Tap it to pick another photo from that category;
 * the choice is what /gallery shows when the visitor hovers the category.
 */
export function GalleryBgButton({ slug, title, src }: { slug: string; title: string; src: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || photos) return;
    fetch(`/api/admin/categories/${slug}/gallery`)
      .then((r) => r.json())
      .then((data) => setPhotos(data.photos ?? []))
      .catch(() => setError("No se pudieron cargar las fotos."));
  }, [open, photos, slug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function choose(photoId: string) {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/categories/${slug}/gallery`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("No se pudo cambiar el fondo.");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Cambiar fondo de galería: ${title}`}
        className="group relative h-16 w-16 overflow-hidden bg-white/5 ring-1 ring-white/20 transition hover:ring-white md:h-24 md:w-24"
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-base text-white/40">+</span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Fondo de galería: ${title}`}
        >
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <p className="font-sans text-sm font-bold text-white uppercase">Fondo de galería · {title}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[10px] tracking-[0.3em] text-white/60 uppercase hover:text-white"
              >
                Cerrar
              </button>
            </div>

            {!photos && !error && <p className="text-xs text-white/60">Cargando…</p>}
            {error && <p className="text-xs text-red-400">{error}</p>}
            {photos && photos.length === 0 && (
              <p className="text-xs text-white/60">Esta categoría aún no tiene fotos.</p>
            )}

            <ul className="grid grid-cols-3 gap-2 md:grid-cols-5">
              {photos?.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => choose(p.id)}
                    className="block aspect-[4/3] w-full overflow-hidden border-2 border-transparent transition hover:border-white active:scale-95 disabled:opacity-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(p.storage_key)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
