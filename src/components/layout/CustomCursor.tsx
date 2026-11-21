"use client";

import { useEffect, useRef } from "react";

/**
 * Replaces the copy-pasted cursor from every original page.
 * Follows the pointer with a small dot; hidden when the pointer leaves the window.
 */
export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;

    const move = (e: MouseEvent) => {
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
    };
    const show = () => (el.style.opacity = "1");
    const hide = () => (el.style.opacity = "0");

    document.addEventListener("mousemove", move);
    document.addEventListener("mouseenter", show);
    document.addEventListener("mouseleave", hide);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseenter", show);
      document.removeEventListener("mouseleave", hide);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden
      className="custom-cursor-dot pointer-events-none fixed z-[9999] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white mix-blend-difference transition-opacity duration-300"
    />
  );
}
