import type { ReactNode } from "react";

/** One moment of the home page's story: its words, over a still of the scene (public/journey) until the scene is live. */
export default function Beat({ n, labelledBy, children }: { n: number; labelledBy: string; children: ReactNode }) {
  return (
    <section
      data-beat
      aria-labelledby={labelledBy}
      className={`relative flex items-end lg:items-center ${n ? "min-h-[125svh]" : "min-h-[calc(100svh-100px)] lg:min-h-[calc(100svh-108px)]"}`}
    >
      <picture className={n ? "group-data-[live]/story:hidden" : "transition-opacity duration-700 group-data-[live]/story:opacity-0"}>
        <source media="(max-width: 1023px)" srcSet={`/journey/${n}-tall.webp`} />
        <img
          src={`/journey/${n}.webp`}
          alt=""
          loading={n ? "lazy" : "eager"}
          fetchPriority={n ? "auto" : "high"}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      {/* Deep water behind the words, so white text keeps its contrast over the bright surface and the records. */}
      <div
        aria-hidden="true"
        className="story-shade absolute inset-0"
      />
      <div className={`container-page story-words relative ${n ? "pb-[20svh]" : "pb-[8svh]"} pt-[42svh] lg:py-24`}>
        <div className="pointer-events-auto max-w-[31rem] [&_p]:text-pretty [&_p]:text-[18px] [&_p]:leading-[1.55] sm:[&_p]:text-[20px]">{children}</div>
      </div>
    </section>
  );
}
