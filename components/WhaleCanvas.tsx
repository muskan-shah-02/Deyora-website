"use client";

import { useEffect, useRef } from "react";

/**
 * The live whale (whale-3d.ts), drawn over the SVG whale. It renders a canvas and no words: three.js loads after the
 * page has drawn, only on a wide screen whose user allows motion; without WebGL the drawing stays, which is the whole
 * figure. Its parent gets `data-live` once the scene has drawn, and the drawing fades out under it.
 */
export default function WhaleCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const box = el?.parentElement;
    if (!el || !box || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(min-width: 1024px)").matches) return;
    let destroy: (() => void) | undefined;
    let gone = false;
    import("./whale-3d")
      .then(({ mountWhale, readColours }) => {
        if (gone) return;
        destroy = mountWhale(el, { colours: readColours(el), onFirstFrame: () => box.setAttribute("data-live", "") }).destroy;
      })
      .catch(() => box.removeAttribute("data-live"));
    return () => {
      gone = true;
      destroy?.();
      box.removeAttribute("data-live");
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="whale-canvas absolute -left-6 -top-[45%] h-[calc(145%+2rem)] w-[calc(100%+3rem)] opacity-0 transition-opacity duration-700 group-data-[live]:opacity-100"
    />
  );
}
