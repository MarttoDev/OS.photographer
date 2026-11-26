import Link from "next/link";

/** Big square button used across the admin: a single tap goes where it says. */
export function AdminTile({
  href,
  label,
  sub,
  imageSrc,
}: {
  href: string;
  label: string;
  sub?: string;
  imageSrc?: string | null;
}) {
  return (
    <Link
      href={href}
      className="group relative flex aspect-[4/3] w-full items-end overflow-hidden border border-white/20 bg-black p-4 transition hover:border-white active:scale-95"
    >
      {imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-105 group-hover:opacity-80"
        />
      )}
      <span className="relative">
        <span className="block font-sans text-lg leading-none font-bold text-white uppercase md:text-2xl">{label}</span>
        {sub && <span className="mt-2 block text-xs tracking-widest text-white/70 uppercase">{sub}</span>}
      </span>
    </Link>
  );
}
