import { notFound } from "next/navigation";
import Link from "next/link";
import { CTA } from "@/lib/story";
import { TALLY, TALLY_SHOWN } from "@/lib/tally";
import { pageMeta } from "@/lib/meta";
import { Eyebrow, Section } from "@/components/ui";
import DokyDocLink from "@/components/DokyDocLink";

/**
 * Works with TallyPrime reports (the founder, 8 Dec 2026). Prepared, not live: until lib/tally.json says "live": true,
 * in the website push after DokyDoc release 2.3, this page answers 404 (lib/tally.ts). The words are all in
 * lib/tally.ts; their sources are in docs/CLAIMS_REGISTER.md, "Works with TallyPrime reports".
 */
export const metadata = pageMeta({
  title: TALLY.meta.title,
  description: TALLY.meta.description,
  path: TALLY.path,
});

export default function Tally() {
  if (!TALLY_SHOWN) notFound();
  return (
    <>
      <section className="on-dark bg-ink-950 text-ink-200" aria-labelledby="tally-title">
        <div className="container-page pb-24 pt-16 sm:pt-24">
          <div className="max-w-4xl animate-rise">
            <Eyebrow>{TALLY.hero.eyebrow}</Eyebrow>
            <h1 id="tally-title" className="h-display mt-6 text-[42px] sm:text-[58px] lg:text-[66px]">
              {TALLY.hero.title}
            </h1>
            <p className="lede mt-8 max-w-2xl">{TALLY.hero.lede}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DokyDocLink href={CTA.start.href} className="btn-accent !px-6 !py-3.5 !text-[16px]">
                {CTA.start.label}
              </DokyDocLink>
              <Link href={CTA.demo.href} className="btn btn-ghost !px-6 !py-3.5 !text-[16px]">
                {CTA.demo.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <Section labelledBy="tally-steps-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{TALLY.steps.eyebrow}</Eyebrow>
          <h2 id="tally-steps-title" className="h-section mt-5">
            {TALLY.steps.title}
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {TALLY.steps.items.map((s, i) => (
            <li key={s.t} data-reveal className="card flex flex-col p-7 sm:p-8">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 font-mono text-[14px] text-white">
                {i + 1}
              </span>
              <p className="mt-5 font-serif text-[24px] leading-snug">{s.t}</p>
              <p className="mt-3 text-[16px] leading-relaxed text-text-soft">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── What it reads ────────────────────────────────────── */}
      <Section className="bg-paper-deep" labelledBy="tally-reads-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{TALLY.reads.eyebrow}</Eyebrow>
          <h2 id="tally-reads-title" className="h-section mt-5">
            {TALLY.reads.title}
          </h2>
        </div>
        <dl className="mt-12 grid gap-6 md:grid-cols-2">
          {TALLY.reads.items.map(([t, d]) => (
            <div key={t} data-reveal className="card p-7 sm:p-8">
              <dt className="font-serif text-[22px] leading-snug">{t}</dt>
              <dd className="mt-3 text-[16px] leading-relaxed text-text-soft">{d}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* ── When it cannot tell ──────────────────────────────── */}
      <Section labelledBy="tally-honest-title">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div data-reveal>
            <Eyebrow>{TALLY.honest.eyebrow}</Eyebrow>
            <h2 id="tally-honest-title" className="h-section mt-5">
              {TALLY.honest.title}
            </h2>
          </div>
          <dl className="grid gap-6">
            {TALLY.honest.items.map(([t, d]) => (
              <div key={t} data-reveal className="card border-l-4 !border-l-accent p-7 sm:p-8">
                <dt className="font-serif text-[22px] leading-snug">{t}</dt>
                <dd className="mt-3 text-[16px] leading-relaxed text-text-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* ── Other systems, and the small print ───────────────── */}
      <Section className="bg-paper-deep" labelledBy="tally-others-title">
        <div className="max-w-3xl" data-reveal>
          <h2 id="tally-others-title" className="font-serif text-[26px] leading-snug">
            {TALLY.others.t}
          </h2>
          <p className="lede mt-4">{TALLY.others.d}</p>
          <div className="mt-10 space-y-2 border-t border-paper-line pt-6 text-[14.5px] leading-relaxed text-text-mute">
            {TALLY.note.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </div>
      </Section>

      <Section dark labelledBy="tally-cta">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <h2 id="tally-cta" className="h-section text-white">
            {TALLY.cta.title}
          </h2>
          <p className="lede mx-auto mt-6 max-w-xl">{TALLY.cta.lede}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href={CTA.demo.href} className="btn-accent !px-6 !py-3.5 !text-[16px]">
              {CTA.demo.label} <span aria-hidden="true">→</span>
            </Link>
            <DokyDocLink href={CTA.start.href} className="btn btn-ghost !px-6 !py-3.5 !text-[16px]">
              {CTA.start.label}
            </DokyDocLink>
          </div>
        </div>
      </Section>
    </>
  );
}
