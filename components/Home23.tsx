import Link from "next/link";
import { company, DOKYDOC, people } from "@/lib/site";
import { CTA } from "@/lib/story";
import { BRAND_LINE, HOME } from "@/lib/home";
import { HOME23 } from "@/lib/home23";
import { TALLY } from "@/lib/tally";
import { Eyebrow, Section } from "@/components/ui";
import { WhaleScene } from "@/components/Whale";
import DokyDocLink from "@/components/DokyDocLink";
import OrdersPreview from "@/components/OrdersPreview";
import Faq from "@/components/Faq";
import Conversation from "@/components/Conversation";
import { FounderAvatar, FounderLinks } from "@/components/Founder";
import { PersonAvatar } from "@/components/People";

/**
 * The home page from DokyDoc release 2.3 (lib/home23.ts): the one job first, with DokyDoc's own screen as a sample;
 * then TallyPrime, where orders slip, how it works, what we believe, how records are handled, questions, the vision
 * with the whale, the team and the conversation. Shown only where TALLY_SHOWN is true (app/page.tsx).
 */
export default function Home23() {
  const h = HOME23;
  return (
    <>
      {/* ── The job, with DokyDoc's screen ─────────────────── */}
      <section aria-labelledby="hero-title" className="px-3 pt-4 sm:px-5">
        <div className="on-dark relative mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-ink-950 text-ink-200 sm:rounded-[36px]">
          <div
            aria-hidden="true"
            className="absolute right-[-10%] top-[-25%] h-[720px] w-[900px] rounded-full opacity-60 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgb(var(--accent) / 0.75), transparent)" }}
          />
          <div aria-hidden="true" className="grain absolute inset-0 opacity-50" />
          <div className="relative z-10 grid items-center gap-12 px-5 pb-12 pt-10 sm:px-10 sm:pb-16 sm:pt-16 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:px-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[13px] text-ink-200">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-soft" />
                {h.hero.eyebrow}
              </p>
              <h1 id="hero-title" className="h-display mt-6 text-[42px] leading-[1.02] sm:text-[60px] lg:text-[64px]">
                {h.hero.title}
              </h1>
              <p className="mt-6 max-w-[34rem] text-pretty text-[17px] leading-[1.6] text-ink-300 sm:text-[19px]">{h.hero.lede}</p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-ink-200">
                {h.hero.ticks.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-accent-soft">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href={CTA.demo.href} className="btn-accent !px-6 !py-3.5 !text-[16px]">
                  {CTA.demo.label} <span aria-hidden="true">→</span>
                </Link>
                <DokyDocLink href={DOKYDOC.home} className="btn btn-ghost !px-6 !py-3.5 !text-[16px]">
                  {h.hero.start}
                </DokyDocLink>
              </div>
            </div>
            <OrdersPreview />
          </div>
        </div>
      </section>

      {/* ── Works with TallyPrime reports ──────────────────── */}
      <Section id="tally" labelledBy="tally-title" className="!pb-0">
        <div className="card grid gap-10 p-7 sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14" data-reveal>
          <div>
            <Eyebrow>{TALLY.home.eyebrow}</Eyebrow>
            <h2 id="tally-title" className="h-section mt-5">
              {TALLY.home.title}
            </h2>
            <p className="lede mt-6">{TALLY.home.line}</p>
            <p className="mt-8">
              <Link href={TALLY.path} className="link-arrow">
                {TALLY.home.more} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
          <ul className="grid content-center gap-5">
            {TALLY.home.points.map((p) => (
              <li key={p} className="flex gap-3 text-[16px] leading-relaxed text-text-soft">
                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ── Where orders slip ──────────────────────────────── */}
      <Section labelledBy="slip-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{h.slip.eyebrow}</Eyebrow>
          <h2 id="slip-title" className="h-section mt-5">
            {h.slip.title}
          </h2>
        </div>
        <ol className="relative mt-12 grid gap-5 md:grid-cols-3">
          {h.slip.steps.map((s, i) => (
            <li key={s.t} data-reveal className="card relative flex flex-col p-7">
              <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-accent">{`Record ${i + 1}`}</span>
              <p className="mt-3 text-[20px] font-semibold leading-snug">{s.t}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-text-soft">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="lede mt-10 max-w-3xl" data-reveal>
          {h.slip.close}
        </p>
      </Section>

      {/* ── How it works ───────────────────────────────────── */}
      <Section className="bg-paper-deep" labelledBy="how-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{h.how.eyebrow}</Eyebrow>
          <h2 id="how-title" className="h-section mt-5">
            {h.how.title}
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {TALLY.steps.items.map((s, i) => (
            <li key={s.t} data-reveal className="card flex flex-col p-7 sm:p-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-mono text-[15px] text-white">
                {i + 1}
              </span>
              <p className="mt-5 text-[21px] font-semibold leading-snug">{s.t}</p>
              <p className="mt-3 text-[16px] leading-relaxed text-text-soft">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── What we believe ────────────────────────────────── */}
      <Section dark labelledBy="beliefs-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{h.beliefs.eyebrow}</Eyebrow>
          <h2 id="beliefs-title" className="h-section mt-5 text-white">
            {h.beliefs.title}
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {HOME.beliefs.items.map((b, i) => (
            <li key={b.t} data-reveal className="flex flex-col rounded-[22px] border border-white/10 bg-white/[0.03] p-7 sm:p-8">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-mono text-[14px] text-ink-950">
                {i + 1}
              </span>
              <p className="mt-5 text-[22px] font-semibold leading-snug text-white">{b.t}</p>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-300">{b.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── How records are handled ─────────────────────────── */}
      <Section labelledBy="facts-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{h.facts.eyebrow}</Eyebrow>
          <h2 id="facts-title" className="h-section mt-5">
            {h.facts.title}
          </h2>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2">
          {h.facts.items.map((f) => (
            <li key={f.t} data-reveal className="card flex gap-4 p-7">
              <span aria-hidden="true" className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-live-bg text-[13px] text-live">
                ✓
              </span>
              <span>
                <span className="block text-[19px] font-semibold">{f.t}</span>
                <span className="mt-2 block text-[16px] leading-relaxed text-text-soft">{f.d}</span>
                {"link" in f && f.link ? (
                  <span className="mt-3 block">
                    <DokyDocLink href={DOKYDOC.subprocessors} className="link-arrow">
                      {f.link}
                    </DokyDocLink>
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Questions ──────────────────────────────────────── */}
      <Section className="bg-paper-deep" labelledBy="faq-title">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div data-reveal>
            <Eyebrow>{h.faq.eyebrow}</Eyebrow>
            <h2 id="faq-title" className="h-section mt-5">
              {h.faq.title}
            </h2>
          </div>
          <div data-reveal>
            <Faq items={h.faq.items} />
          </div>
        </div>
      </Section>

      {/* ── The vision, with the whale ──────────────────────── */}
      <section aria-labelledby="vision-title" className="px-3 py-6 sm:px-5">
        <div className="on-dark relative mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-ink-950 text-ink-200 sm:rounded-[36px]">
          <div
            aria-hidden="true"
            className="absolute left-[30%] top-[-20%] h-[560px] w-[860px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgb(var(--accent) / 0.7), transparent)" }}
          />
          <div className="relative z-10 mx-auto max-w-[820px] px-5 pt-14 text-center sm:px-10 sm:pt-20">
            <p className="eyebrow">{h.vision.eyebrow}</p>
            <h2 id="vision-title" className="h-display mt-5 text-[40px] sm:text-[60px]">
              {BRAND_LINE}
            </h2>
            <p className="mx-auto mt-5 max-w-[36rem] text-pretty text-[17px] leading-[1.6] text-ink-300 sm:text-[19px]">
              {h.vision.line}
            </p>
            <p className="mt-7">
              <Link href="/about#vision" className="link-arrow text-white">
                {h.vision.more} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
          <div className="pointer-events-none relative px-2 pb-8 sm:px-6">
            <WhaleScene />
          </div>
        </div>
      </section>

      {/* ── The team ───────────────────────────────────────── */}
      <Section labelledBy="team-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <figure data-reveal>
            <Eyebrow>
              <span id="team-title">{HOME.team.eyebrow}</span>
            </Eyebrow>
            <h2 className="h-section mt-5">{HOME.team.title}</h2>
            <blockquote className="mt-8 text-[24px] font-medium leading-[1.4] sm:text-[28px]">&ldquo;{HOME.team.quote}&rdquo;</blockquote>
            <figcaption className="mt-6 flex items-center gap-4">
              <FounderAvatar size={56} className="ring-4 ring-paper-line" />
              <span>
                <span className="block">{company.founder}</span>
                <span className="block text-[14px] text-text-mute">
                  {company.founderTitle}, {company.brand}
                </span>
              </span>
            </figcaption>
            <div className="mt-5">
              <FounderLinks />
            </div>
          </figure>
          <div data-reveal className="self-end">
            <ul className="grid gap-4">
              {people.map((p) => (
                <li key={p.name} className="card flex items-center gap-4 p-5">
                  <PersonAvatar person={p} size={48} />
                  <span>
                    <span className="block text-[18px]">{p.name}</span>
                    <span className="block text-[14px] text-text-mute">{p.role}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <Link href="/about" className="link-arrow">
                {HOME.team.more} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>
      </Section>

      {/* ── Talk ───────────────────────────────────────────── */}
      <Section id="talk" className="bg-paper-deep" labelledBy="talk-title">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div data-reveal>
            <Eyebrow>{HOME.talk.eyebrow}</Eyebrow>
            <h2 id="talk-title" className="h-section mt-5">
              {HOME.talk.title}
            </h2>
            <p className="lede mt-6">{HOME.talk.lede}</p>
            <p className="mt-6 text-[15px] text-text-mute">
              Prefer email?{" "}
              <Link href={`mailto:${company.email}`} className="text-text underline underline-offset-4">
                {company.email}
              </Link>
            </p>
          </div>
          <div data-reveal>
            <Conversation />
          </div>
        </div>
      </Section>
    </>
  );
}
