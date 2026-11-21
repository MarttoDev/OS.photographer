"use client";

import { useEffect, useState } from "react";

/** Fades and slides children in once they enter the viewport. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [shown, setShown] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [node]);

  return (
    <div
      ref={setNode}
      className={`transition-all duration-1000 ${shown ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
}
