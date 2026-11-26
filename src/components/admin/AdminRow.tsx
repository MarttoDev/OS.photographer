import Link from "next/link";
import type { ReactNode } from "react";

/**
 * One row of an admin list, styled like a file explorer entry.
 * `leading` is a thumbnail or a button (it is not part of the link).
 * The rest of the row navigates to `href`.
 */
export function AdminRow({
  href,
  leading,
  title,
  detail,
  status,
}: {
  href: string;
  leading: ReactNode;
  title: string;
  detail: string;
  status?: { label: string; warn?: boolean };
}) {
  return (
    <div className="grid grid-cols-[4rem_1fr_auto] items-center gap-5 border-b border-white/10 px-3 py-3 transition hover:bg-white/5 md:grid-cols-[7rem_1fr_14rem_12rem] md:py-4">
      {leading}
      <Link href={href} className="contents">
        <span className="truncate font-sans text-base font-bold text-white uppercase md:text-2xl">{title}</span>
        <span className="hidden text-sm tracking-widest text-white/60 uppercase md:block">{detail}</span>
        <span
          className={`hidden text-sm tracking-widest uppercase md:block ${status?.warn ? "text-red-400" : "text-white/60"}`}
        >
          {status?.label ?? ""}
        </span>
      </Link>
    </div>
  );
}

/** Square thumbnail used as `leading` for session rows. */
export function AdminThumb({ src }: { src: string | null }) {
  return (
    <span className="h-16 w-16 overflow-hidden bg-white/5 md:h-24 md:w-24">
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
      )}
    </span>
  );
}

/** Column headers; same grid template as AdminRow so they line up. */
export function AdminRowHeader({ detail, status }: { detail: string; status?: string }) {
  return (
    <div className="hidden grid-cols-[7rem_1fr_14rem_12rem] gap-5 border-b border-white/30 px-3 py-3 text-xs tracking-[0.3em] text-white/50 uppercase md:grid">
      <span />
      <span>Nombre</span>
      <span>{detail}</span>
      <span>{status ?? ""}</span>
    </div>
  );
}
