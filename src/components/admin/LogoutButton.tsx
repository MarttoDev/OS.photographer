"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="text-[10px] tracking-[0.3em] text-white/60 uppercase transition hover:text-white"
    >
      Cerrar sesión
    </button>
  );
}
