"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** "+ Nueva sesión": a row in the list. Tap, type a name, press enter. Opens the new session right away. */
export function NewSessionTile({ categorySlug }: { categorySlug: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create() {
    const clean = title.trim();
    if (!clean) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categorySlug, title: clean }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.id) {
      router.push(`/admin/s/${data.id}`);
      return;
    }
    setError(data?.message ?? "No se pudo crear la sesión.");
    setBusy(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-5 border-b border-dashed border-white/30 px-3 py-3 text-left font-sans text-base font-bold text-white uppercase transition hover:bg-white/5 md:py-4 md:text-2xl"
      >
        <span className="flex h-16 w-16 items-center justify-center border border-dashed border-white/40 text-2xl md:h-24 md:w-24">
          +
        </span>
        Nueva sesión
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create();
      }}
      className="flex flex-col gap-3 border-b border-white/30 px-3 py-4 md:flex-row md:items-end"
    >
      <label htmlFor="new-session" className="text-[10px] tracking-[0.3em] text-white/60 uppercase">
        Nombre de la sesión
      </label>
      <input
        id="new-session"
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        className="w-full border-b border-white/40 bg-transparent py-2 font-sans text-xl font-bold text-white uppercase focus:border-white focus:outline-none md:flex-1"
      />
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy || !title.trim()}
          className="border border-white/40 px-4 py-2 text-xs tracking-widest uppercase transition hover:bg-white hover:text-black disabled:opacity-30"
        >
          Crear
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 text-xs tracking-widest text-white/60 uppercase hover:text-white"
        >
          Cancelar
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
}
