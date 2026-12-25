"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The home page's story in 3D (journey-3d.ts) behind its words. The words are ordinary page content (`Beat`), each over
 * a still of its own moment; three.js loads after the page has drawn, and once the scene has drawn (`data-live`) it
 * takes the stills' place and follows the scroll. A visitor who asked for less motion or less data, or whose browser
 * has no WebGL, keeps the stills.
 */
export default function Journey({ scene, children }: { scene: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const story = useRef<{ set(p: number, now?: boolean): void; setTimeScale(s: number): void; destroy(): void } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const box = root.current;
    const el = canvas.current;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!box || !el || connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const beats = Array.from(box.querySelectorAll("[data-beat]"));
    let gone = false;

    // Where the middle of the screen is between the middles of two beats; it lingers at each beat.
    const place = () => {
      const middle = window.innerHeight / 2;
      const at = beats.map((b) => {
        const r = b.getBoundingClientRect();
        return r.top + r.height / 2 - middle;
      });
      const next = at.findIndex((y) => y > 0);
      if (next === 0) return 0;
      if (next < 0) return beats.length - 1;
      const t = -at[next - 1] / (at[next] - at[next - 1]);
      return next - 1 + t - (0.55 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
    };
    const follow = () => story.current?.set(place());
    const stop = () => {
      story.current?.destroy();
      story.current = null;
      box.removeAttribute("data-live");
    };

    import("./journey-3d")
      .then(({ mountJourney }) => {
        if (gone) return;
        story.current = mountJourney(el, { onFirstFrame: () => box.setAttribute("data-live", "") });
        story.current.set(place(), true);
        window.addEventListener("scroll", follow, { passive: true });
        window.addEventListener("resize", follow);
        el.addEventListener("webglcontextlost", stop);
      })
      .catch(stop);
    return () => {
      gone = true;
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
      el.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, []);

  return (
    <div ref={root} className="on-dark group/story relative bg-[#0b3f97] text-white">
      <p className="sr-only">{scene}</p>
      {/* The scene keeps moving, so it can be stopped (WCAG 2.2.2). */}
      <div className="sticky top-16 z-20 hidden h-0 justify-end px-3 group-data-[live]/story:flex sm:px-5 lg:top-[72px]">
        <button
          type="button"
          className="mt-3 h-11 rounded-full bg-[#04153f]/60 px-4 text-[14px] font-medium text-white hover:bg-[#04153f]"
          onClick={() => {
            story.current?.setTimeScale(paused ? 1 : 0);
            setPaused(!paused);
          }}
        >
          {paused ? "Play motion" : "Pause motion"}
        </button>
      </div>
      <div className="sticky top-16 h-[calc(100lvh-4rem)] overflow-hidden lg:top-[72px] lg:h-[calc(100vh-72px)]">
        <canvas ref={canvas} aria-hidden="true" className="h-full w-full" />
      </div>
      <div className="pointer-events-none relative z-10 -mt-[calc(100lvh-4rem)] lg:-mt-[calc(100vh-72px)]">{children}</div>
    </div>
  );
}
