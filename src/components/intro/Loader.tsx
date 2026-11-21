"use client";

import { useEffect, useState } from "react";

/**
 * Full-screen loader: the title moves into the navbar, then the overlay fades out.
 * Calls onDone once the fade-out finishes.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"intro" | "move" | "fade" | "gone">("intro");

  useEffect(() => {
    document.body.classList.add("overflow-hidden");
    const t = setTimeout(() => setPhase("move"), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "fade") return;
    const t = setTimeout(() => {
      setPhase("gone");
      document.body.classList.remove("overflow-hidden");
      onDone();
    }, 1400);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  if (phase === "gone") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black ${phase === "fade" ? "loader-fade" : ""}`}
    >
      <h1
        className={`absolute whitespace-nowrap text-center font-sans text-5xl leading-none font-bold uppercase text-white ${phase === "move" ? "loader-move" : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"}`}
        onAnimationEnd={(e) => {
          if (e.animationName === "moveText") setPhase("fade");
        }}
      >
        Octavio Skiaffos
      </h1>
    </div>
  );
}
