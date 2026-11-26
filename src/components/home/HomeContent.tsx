"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Loader } from "@/components/intro/Loader";
import { Navbar } from "@/components/layout/Navbar";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/forms/ContactForm";

type Img = { src: string; alt: string };

export function HomeContent({
  heroCommissions,
  heroPlayground,
  editorialImage,
}: {
  heroCommissions: Img | null;
  heroPlayground: Img | null;
  editorialImage: Img | null;
}) {
  const [ready, setReady] = useState(false);
  const onLoaderDone = useCallback(() => setReady(true), []);

  return (
    <>
      {!ready && <Loader onDone={onLoaderDone} />}
      <Navbar visible={ready} />

      <header className="relative flex h-screen w-full flex-col overflow-hidden bg-black md:flex-row">
        <Link
          href="/commissions"
          className="group relative block h-1/2 w-full overflow-hidden border-b border-white/10 md:h-full md:w-1/2 md:border-r md:border-b-0"
        >
          {heroCommissions && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroCommissions.src}
              alt={heroCommissions.alt}
              className="h-full w-full object-cover object-[0%_10%] grayscale transition-all duration-1000 ease-in-out hover:scale-105 hover:grayscale-0"
            />
          )}
          <div className="pointer-events-none absolute bottom-6 left-6 z-10 mix-blend-difference">
            <span className="text-xs tracking-widest text-white/70 uppercase">SARAMALACARA</span>
          </div>
        </Link>

        <Link href="/playground" className="group relative block h-1/2 w-full md:h-full md:w-1/2">
          {heroPlayground && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroPlayground.src}
              alt={heroPlayground.alt}
              className="h-full w-full object-cover object-[0%_5%] grayscale transition-all duration-1000 ease-in-out hover:scale-105 hover:grayscale-0"
            />
          )}
          <div className="pointer-events-none absolute right-6 bottom-6 z-10 mix-blend-difference">
            <span className="text-xs tracking-widest text-white/70 uppercase">playground</span>
          </div>
        </Link>
      </header>

      <section id="obra" className="relative z-10 bg-black px-4 pt-40 pb-12 md:px-12">
        <Reveal className="mt-20 mb-20">
          <Link href="/editorial" className="block">
            <h2 className="font-sans text-[3rem] leading-none font-bold tracking-normal text-white uppercase">
              Editorial
            </h2>
          </Link>
        </Reveal>

        {editorialImage && (
          <Reveal>
            <Link href="/editorial" className="group relative block w-full">
              <div className="relative w-full overflow-hidden transition duration-1000 ease-in-out grayscale hover:grayscale-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={editorialImage.src}
                  alt={editorialImage.alt}
                  className="block h-auto w-full transform transition duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 transition duration-1000 group-hover:bg-transparent" />
              </div>
            </Link>
          </Reveal>
        )}
      </section>

      <section id="contacto" className="relative z-10 flex h-screen flex-col items-center justify-center bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/contact-bg.webp"
          alt=""
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-50"
        />
        <div className="group relative z-10">
          <h2 className="font-sans text-[3rem] leading-none font-bold tracking-normal text-white uppercase">
            Contact
          </h2>
        </div>
        <div className="relative z-10 mt-12 w-full max-w-md px-4">
          <ContactForm />
        </div>
        <div className="relative z-10 mt-10 flex space-x-16">
          <a
            href="https://www.instagram.com/octavioskiaffos/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 border border-white px-7 py-3 text-xs font-bold tracking-[0.3em] text-white uppercase transition hover:bg-white hover:text-black"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
            </svg>
            Instagram
          </a>
        </div>
        <footer className="absolute bottom-12 z-10 w-full border-t border-white/5 pt-8 text-center">
          <p className="mb-2 text-xs tracking-[0.4em] text-white uppercase opacity-50">
            Octavio Skiaffos &bull; {new Date().getFullYear()}
          </p>
          <p className="text-xs tracking-[0.4em] text-white uppercase opacity-50">
            Designed by Martin Labra &amp; Octavio Skiaffos
          </p>
        </footer>
      </section>
    </>
  );
}
