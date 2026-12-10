/** Questions and answers as native disclosure widgets: keyboard and screen-reader friendly, no script needed. */
export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-paper-line overflow-hidden rounded-[22px] border border-paper-line bg-paper-card">
      {items.map((it, i) => (
        <details key={it.q} className="group" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-[17px] font-medium text-text transition-colors hover:bg-paper sm:px-8 [&::-webkit-details-marker]:hidden">
            {it.q}
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-paper-line text-text-soft transition-transform duration-300 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="px-6 pb-6 text-[16px] leading-relaxed text-text-soft sm:px-8">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
