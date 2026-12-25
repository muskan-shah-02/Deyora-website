import Link from "next/link";
import { company, deyora, DOKYDOC, people } from "@/lib/site";
import { CTA } from "@/lib/story";
import { BRAND_LINE, HERO_LINE, HOME, STORY } from "@/lib/home";
import { MANIFESTO, MANIFESTO_SHOWN } from "@/lib/manifesto";
import { pageMeta } from "@/lib/meta";
import { Eyebrow, Section } from "@/components/ui";
import Beat from "@/components/Beat";
import Journey from "@/components/Journey";
import DokyDocPreview from "@/components/DokyDocPreview";
import DokyDocLink from "@/components/DokyDocLink";
import Conversation from "@/components/Conversation";
import { FounderAvatar, FounderLinks } from "@/components/Founder";
import { PersonAvatar } from "@/components/People";

/**
 * a153: the company's home page. Deyora's own story first, in seven moments with the whale (components/Journey.tsx);
 * then our first product, DokyDoc, as one card that sends people to dokydoc.com; then what we believe, the team and how to reach us. The product's detail
 * (manufacturing included) is at dokydoc.com, and /dokydoc here until dokydoc.com's home page is live.
 */
export const metadata = pageMeta({
  description:
    "Deyora Intelligence takes on the problems companies have learned to live with, and builds the intelligence to solve them. Our first product: DokyDoc.",
  path: "/",
});

export default function Home() {
  return (
    <>
      {/* ── The company's story, with the whale ──────────────── */}
      <Journey scene={STORY.scene}>
        <Beat n={0} labelledBy="hero-title">
          <h1 id="hero-title" className="h-display text-[52px] sm:text-[72px] lg:text-[84px]">
            {BRAND_LINE}
          </h1>
          <p className="mt-6">{HERO_LINE}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={HOME.bring.href} className="btn-primary !px-6 !py-3.5 !text-[16px]">
              {HOME.bring.label}
            </Link>
            <a href="#product" className="btn btn-ghost !border-white/60 !px-6 !py-3.5 !text-[16px] hover:!border-white">
              {HOME.toProduct}
            </a>
          </div>
        </Beat>
        <Beat n={1} labelledBy="surface-title">
          <h2 id="surface-title" className="h-section">
            {STORY.surface.title}
          </h2>
          <p className="mt-6">{STORY.surface.text}</p>
        </Beat>
        <Beat n={2} labelledBy="whale-title">
          <h2 id="whale-title" className="h-section">
            {STORY.why.title}
          </h2>
          <p className="mt-6">{STORY.why.text}</p>
          <p className="mt-4 font-semibold">{STORY.why.after}</p>
        </Beat>
        <Beat n={3} labelledBy="system-title">
          <h2 id="system-title" className="h-section">
            {STORY.system.title}
          </h2>
          {STORY.system.text.map((t) => (
            <p key={t} className="mt-5">
              {t}
            </p>
          ))}
        </Beat>
        <Beat n={4} labelledBy="why-title">
          <h2 id="why-title" className="h-section">
            {STORY.founder.title}
          </h2>
          <p className="mt-6">{STORY.founder.note}</p>
          <p className="mt-4 font-semibold">{STORY.founder.want}</p>
          <div className="mt-7 flex items-center gap-4">
            <FounderAvatar size={56} className="ring-2 ring-white/40" />
            <div>
              <span className="block font-semibold">{company.founder}</span>
              <Link href="/about#note-title" className="link-arrow">
                {STORY.founder.more}
              </Link>
            </div>
          </div>
        </Beat>
        <Beat n={5} labelledBy="decide-title">
          <h2 id="decide-title" className="h-section">
            {deyora.promise}
          </h2>
          <p className="mt-6">{STORY.decide}</p>
        </Beat>
        <Beat n={6} labelledBy="vision-title">
          <h2 id="vision-title" className="h-section">
            {deyora.vision}
          </h2>
          <p className="mt-6">{STORY.vision.after}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href={HOME.bring.href} className="btn-primary !px-6 !py-3.5 !text-[16px]">
              {HOME.bring.label}
            </Link>
            <Link href="/about#vision" className="link-arrow">
              {STORY.vision.more}
            </Link>
          </div>
        </Beat>
      </Journey>

      {/* ── The idea, from the manifesto (shown once the founder signs it) ── */}
      {MANIFESTO_SHOWN ? (
        <Section labelledBy="idea-title" className="!pb-0">
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <h2 id="idea-title" className="h-section">
              {MANIFESTO.title}
            </h2>
            <p className="lede mx-auto mt-6">{MANIFESTO.excerpt}</p>
            <p className="mt-6">
              <Link href="/manifesto" className="link-arrow">
                {MANIFESTO.read} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </Section>
      ) : null}

      {/* ── Our first product ────────────────────────────────── */}
      <Section id="product" labelledBy="product-title">
        <div className="on-dark relative overflow-hidden rounded-lg bg-ink-950 p-7 text-ink-200 sm:p-12" data-reveal>
          <div
            aria-hidden="true"
            className="absolute right-[-10%] top-[-30%] h-[520px] w-[720px] rounded-full opacity-50 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgb(var(--accent) / 0.7), transparent)" }}
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <Eyebrow>{HOME.product.eyebrow}</Eyebrow>
              <h2 id="product-title" className="h-display mt-5 text-[44px] text-white sm:text-[56px]">
                {HOME.product.title}
              </h2>
              <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.65] text-ink-300">{HOME.product.line}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <DokyDocLink href={DOKYDOC.home} className="btn-accent !px-6 !py-3.5 !text-[16px]">
                  {HOME.product.visit}
                </DokyDocLink>
                <Link href={CTA.demo.href} className="btn btn-ghost !px-6 !py-3.5 !text-[16px]">
                  {CTA.demo.label}
                </Link>
              </div>
            </div>
            <DokyDocPreview />
          </div>
        </div>
      </Section>

      {/* ── What we believe ──────────────────────────────────── */}
      <Section className="bg-paper-deep" labelledBy="beliefs-title">
        <div className="max-w-3xl" data-reveal>
          <Eyebrow>{HOME.beliefs.eyebrow}</Eyebrow>
          <h2 id="beliefs-title" className="h-section mt-5">
            {HOME.beliefs.title}
          </h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {HOME.beliefs.items.map((b) => (
            <li key={b.t} data-reveal className="card flex flex-col p-7 sm:p-8">
              <p className="font-serif text-[24px] leading-snug">{b.t}</p>
              <p className="mt-3 text-[16px] leading-relaxed text-text-soft">{b.d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── The team ─────────────────────────────────────────── */}
      <Section dark labelledBy="team-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div data-reveal>
            <h2 id="team-title" className="h-section text-white">
              {HOME.team.title}
            </h2>
            <div className="mt-8 flex items-center gap-4">
              <FounderAvatar size={72} className="ring-4 ring-white/10" />
              <span>
                <span className="block text-[20px] text-white">{company.founder}</span>
                <span className="block text-[15px] text-ink-300">
                  {company.founderTitle}, {company.brand}
                </span>
              </span>
            </div>
            <div className="mt-5">
              <FounderLinks dark />
            </div>
          </div>
          <div data-reveal>
            <ul className="grid gap-4">
              {people.map((p) => (
                <li key={p.name} className="flex items-center gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-5">
                  <PersonAvatar person={p} size={48} />
                  <span>
                    <span className="block text-[18px] text-white">{p.name}</span>
                    <span className="block text-[14px] text-ink-400">{p.role}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <Link href="/about" className="link-arrow text-white">
                {HOME.team.more}
              </Link>
            </p>
          </div>
        </div>
      </Section>

      {/* ── Talk ─────────────────────────────────────────────── */}
      <Section id="talk" labelledBy="talk-title">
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
