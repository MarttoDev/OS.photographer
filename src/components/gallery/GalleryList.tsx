"use client";

import { useState } from "react";
import Link from "next/link";

export type GalleryItem = { id: string; slug: string; title: string; bgSrc: string | null };

/**
 * Full-screen category list (matches the original gallery1.html).
 * Hovering a title shifts it right and widens its tracking, dims the others and
 * shows that category's background photo.
 */
export function GalleryList({ items }: { items: GalleryItem[] }) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
        {items.map((item) =>
          item.bgSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={item.id}
              src={item.bgSrc}
              alt=""
              className={`fixed inset-0 h-full w-full object-cover transition-all duration-300 ease-out ${
                hovered === item.id ? "scale-100 opacity-60" : "scale-[1.03] opacity-0"
              }`}
            />
          ) : null,
        )}
      </div>

      <main className="relative z-50 flex h-screen flex-col justify-center px-4 md:px-20">
        <ul className="flex flex-col gap-2 md:gap-0" onMouseLeave={() => setHovered(null)}>
          {items.map((item) => {
            const isHovered = hovered === item.id;
            const isDimmed = hovered !== null && !isHovered;
            return (
              <li
                key={item.id}
                onMouseEnter={() => setHovered(item.id)}
                className={`border-b border-white/10 py-4 transition-all md:border-none ${
                  isDimmed ? "opacity-0 blur-[4px] duration-100" : "opacity-100 duration-300"
                }`}
              >
                <Link href={`/${item.slug}`} className="block w-full">
                  <div className="flex items-baseline justify-start mix-blend-difference">
                    <h2
                      className={`font-sans text-5xl leading-none font-black text-white uppercase transition-all duration-400 md:text-8xl lg:text-9xl ${
                        isHovered ? "translate-x-[30px] tracking-[0.3em]" : "tracking-[0.02em]"
                      }`}
                    >
                      {item.title}
                    </h2>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
