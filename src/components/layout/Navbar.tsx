"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** Title left, Gallery center, Contact right. Dark background after scrolling. */
export function Navbar({ visible }: { visible: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`pointer-events-none fixed top-0 z-50 flex w-full items-center px-8 transition-all duration-500 ${scrolled ? "py-4" : "py-8"} ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <div
        className={`absolute inset-0 z-[-1] transition-all duration-500 ${scrolled ? "bg-black backdrop-blur-md" : "bg-black/0"}`}
      />
      <div className="flex flex-1 justify-start">
        <Link
          href="/"
          className="pointer-events-auto z-50 font-sans text-[10px] font-normal tracking-normal text-white uppercase mix-blend-difference transition hover:opacity-70 md:text-xs"
        >
          Octavio Skiaffos
        </Link>
      </div>
      <div className="flex flex-1 justify-center">
        <div className="pointer-events-auto">
          <Link
            href="/gallery"
            className="font-sans text-[10px] tracking-normal text-white uppercase transition-all hover:text-gray-400 md:text-xs"
          >
            Gallery
          </Link>
        </div>
      </div>
      <div className="flex flex-1 justify-end">
        <a
          href="#contacto"
          className="group pointer-events-auto relative font-sans text-[10px] tracking-normal text-white uppercase transition-all hover:text-gray-400 md:text-xs"
        >
          Contact
          <span className="absolute bottom-0 left-0 h-px w-0 bg-white transition-all group-hover:w-full" />
        </a>
      </div>
    </nav>
  );
}
