"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPhoto } from "@/lib/admin/content";
import { toWebp } from "@/lib/admin/webp";
import { mediaUrl } from "@/lib/media";

type Props = {
  session: { id: string; title: string; published: number; cover_photo_id: string | null };
  photos: AdminPhoto[];
};

const bigButton =
  "border border-white/40 px-5 py-3 text-xs tracking-widest uppercase transition hover:bg-white hover:text-black active:scale-95 disabled:opacity-30";

export function SessionManager({ session, photos }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState(session.title);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const selected = photos.find((p) => p.id === selectedId) ?? null;
  const isPublished = session.published === 1;

  async function send(path: string, method: "PATCH" | "DELETE", body?: unknown): Promise<boolean> {
    const res = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    router.refresh();
    return res.ok;
  }

  async function uploadFiles(files: File[]) {
    if (files.length === 0) return;
    setBusy(true);
    setNote(null);
    let failed = 0;
    for (let i = 0; i < files.length; i++) {
      setProgress(`Subiendo ${i + 1} de ${files.length}…`);
      try {
        const { blob, width, height } = await toWebp(files[i]);
        const res = await fetch(`/api/admin/sessions/${session.id}/photos?w=${width}&h=${height}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: blob,
        });
        if (!res.ok) failed++;
      } catch {
        failed++;
      }
    }
    setProgress(null);
    setBusy(false);
    setNote(failed ? `${failed} foto(s) no se pudieron subir.` : `${files.length} foto(s) subidas.`);
    router.refresh();
  }

  async function saveTitle() {
    const clean = title.trim();
    if (!clean || clean === session.title) {
      setTitle(session.title);
      return;
    }
    await send(`/api/admin/sessions/${session.id}`, "PATCH", { title: clean });
  }

  async function togglePublished() {
    await send(`/api/admin/sessions/${session.id}`, "PATCH", { published: !isPublished });
  }

  async function makeCover() {
    if (!selected) return;
    await send(`/api/admin/sessions/${session.id}`, "PATCH", { coverPhotoId: selected.id });
    setNote("Portada cambiada.");
  }

  async function move(direction: -1 | 1) {
    if (!selected) return;
    await send(`/api/admin/photos/${selected.id}`, "PATCH", { direction });
  }

  async function remove() {
    if (!selected) return;
    if (!window.confirm("¿Borrar esta foto? No se puede deshacer.")) return;
    const ok = await send(`/api/admin/photos/${selected.id}`, "DELETE");
    if (ok) setSelectedId(null);
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Title + visibility */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <input
          aria-label="Título de la sesión"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="w-full border-b border-white/30 bg-transparent py-2 font-sans text-4xl font-bold text-white uppercase focus:border-white focus:outline-none md:text-6xl"
        />
        <button type="button" onClick={togglePublished} className={`${bigButton} shrink-0`}>
          {isPublished ? "Visible en la web" : "Oculta"}
        </button>
      </div>

      {/* Upload */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")));
        }}
        onClick={() => !busy && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed py-14 text-center transition ${
          dragging ? "border-white bg-white/10" : "border-white/30 hover:border-white"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="font-sans text-2xl font-bold uppercase md:text-3xl">
          {progress ?? "Toca o arrastra fotos aquí"}
        </span>
        <span className="text-xs tracking-widest text-white/50 uppercase">Se convierten a WebP automáticamente</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            uploadFiles(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </div>
      {note && <p className="text-xs tracking-widest text-white/60 uppercase">{note}</p>}

      {/* Photos */}
      {photos.length === 0 ? (
        <p className="text-sm text-white/50">Esta sesión aún no tiene fotos.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.map((p) => {
            const isSelected = p.id === selectedId;
            const isCover = p.id === session.cover_photo_id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(isSelected ? null : p.id)}
                  className={`relative block aspect-[4/3] w-full overflow-hidden border-2 transition active:scale-95 ${
                    isSelected ? "border-white" : "border-transparent hover:border-white/50"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(p.storage_key)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  {isCover && (
                    <span className="absolute top-2 left-2 bg-white px-2 py-1 text-[10px] tracking-widest text-black uppercase">
                      Portada
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Actions for the selected photo */}
      {selected && (
        <div className="sticky bottom-4 flex flex-wrap items-center gap-3 border border-white/30 bg-black p-4">
          <span className="mr-auto text-xs tracking-widest text-white/60 uppercase">Foto seleccionada</span>
          <button type="button" onClick={() => move(-1)} className={bigButton}>
            ← Antes
          </button>
          <button type="button" onClick={() => move(1)} className={bigButton}>
            Después →
          </button>
          <button type="button" onClick={makeCover} disabled={selected.id === session.cover_photo_id} className={bigButton}>
            Ser portada
          </button>
          <button type="button" onClick={remove} className={`${bigButton} hover:bg-red-600 hover:text-white`}>
            Borrar
          </button>
        </div>
      )}
    </div>
  );
}
