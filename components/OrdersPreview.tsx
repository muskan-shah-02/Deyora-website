"use client";

import { useState } from "react";
import { HOME23 } from "@/lib/home23";

/**
 * DokyDoc's Today screen as a sample (lib/home23.ts): the check states line, "Needs your decision" and two decision
 * cards with invented figures. "See why" opens the records behind a card, as it does in DokyDoc; the other three
 * presses are shown but do nothing here, and say so.
 */
export default function OrdersPreview() {
  const p = HOME23.preview;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <figure className="relative">
      <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#0f131c] shadow-glow">
        {/* window bar */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </span>
          <span className="rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-ink-300">{p.window}</span>
          <span className="ml-auto rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
            {p.sample}
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* check states */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-[13px] leading-relaxed">
            <p className="text-ink-100">{p.lead}</p>
            <p className="mt-1 text-ink-400">{p.waitingLead}</p>
            <p className="text-ink-400">{p.waiting}</p>
          </div>

          <p className="px-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-400">{p.heading}</p>

          <ul className="space-y-3">
            {p.cards.map((c, i) => {
              const isOpen = open === i;
              return (
                <li key={c.title} className="rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-white/20">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-[12px] font-medium text-accent-soft">{c.check}</p>
                    <p className="text-[13px] text-ink-300">
                      <span className="text-[15px] font-semibold text-white">{c.money}</span> {p.atStake}
                    </p>
                  </div>
                  <p className="mt-1.5 text-[15px] font-medium text-white">{c.title}</p>

                  <div
                    id={`why-${i}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  >
                    <dl className="overflow-hidden">
                      {c.why.map(([k, v, src]) => (
                        <div key={k} className="grid grid-cols-[1fr_auto] gap-x-3 border-t border-white/[0.07] py-2 text-[13px]">
                          <dt className="text-ink-300">
                            {k}
                            <span className="block text-[11px] text-ink-500">{src}</span>
                          </dt>
                          <dd className="self-center font-mono text-[13px] text-white">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {[p.presses.accept, p.presses.assign, p.presses.notRight].map((label) => (
                      <span
                        key={label}
                        title={p.inProduct}
                        className="cursor-default rounded-lg border border-white/10 px-2.5 py-1.5 text-[12px] text-ink-300"
                      >
                        {label}
                      </span>
                    ))}
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`why-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="ml-auto rounded-lg bg-accent px-3 py-1.5 text-[12px] font-medium text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
                    >
                      {isOpen ? p.presses.hide : p.presses.seeWhy}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[12px] text-ink-400">{p.note}</figcaption>
    </figure>
  );
}
