"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { company, DOKYDOC, dokydocLink, PHONE_ASKED_FROM, productPage, whenDemoUp } from "@/lib/site";
import { FREE_LOOK } from "@/lib/story";
import offers from "@/lib/offers.json";
import { EMAIL_RE, firstName, guessIdentity } from "@/lib/identity";
import type { PersonaId } from "@/lib/personas";
import { FounderAvatar } from "@/components/Founder";
import { ForgetMe, readJourney, useVisitor, type Journey } from "@/components/Visitor";

/**
 * The contact form, as a short conversation: two taps and an email address.
 *
 * Netlify Forms with the Next.js runtime: the form is declared in the static
 * file public/__forms.html, which Netlify detects at deploy time, and this
 * component posts to that file. Every field sent here must be declared there.
 */
const FORM_NAME = "contact";
const FORM_ENDPOINT = "/__forms.html";

/** Never before the day the privacy notice says so. Read only after the visitor has tapped, so in the browser. */
const asksPhone = () => PHONE_ASKED_FROM !== "" && Date.now() >= Date.parse(`${PHONE_ASKED_FROM}T00:00:00+05:30`);

type Topic = {
  value: string;
  label: string;
  persona?: PersonaId;
  ask: string;
  needs: string[];
  next?: { label: string; href: string; dokydoc?: boolean };
};

/** a155: the industries dokydoc.com's chooser names, as they read in the form; ?industry= picks one. */
const CASE_INDUSTRY: Record<string, string> = {
  manufacturing: "Manufacturing",
  software: "Software or SaaS",
  retail: "Retail and distribution",
  pharma: "Pharma",
  bfsi: "Banking, finance or insurance",
  other: "Something else",
};

export const TOPICS: Topic[] = [
  {
    // The company's own door (the founder, 25 Dec 2026): a problem no product covers yet.
    value: "problem",
    label: "I have a hard problem to solve",
    ask: "Which is closest?",
    needs: ["It keeps coming back", "Too much information, no clear answer", "Only one person knows how it works", "No software fits it", "Something else"],
    next: { label: "How we build", href: "/about#build-title" },
  },
  {
    value: "demo",
    label: "I'd like a DokyDoc demo",
    ask: "Which would you like to see?",
    needs: [
      whenDemoUp("Orders, invoices and stock, on our demo company", "Orders, invoices and stock"),
      "Requirements checked against our code",
      "Both",
      // Prepared, not live (a149): shown only once lib/offers.json says "freeLook": true (t220).
      ...(offers.freeLook === true ? [FREE_LOOK.need] : []),
    ],
    next: { label: "See DokyDoc while you wait", href: DOKYDOC.home, dokydoc: true },
  },
  {
    // dokydoc.com's free health check and this site's footer link here with ?topic=health-check; the founder runs it by hand (d 19 Dec).
    value: "health-check",
    label: "I'd like the free health check",
    ask: "Which ERP do your reports come from?",
    needs: ["TallyPrime", "Busy", "SAP Business One", "SAP ECC", "Dynamics 365 Business Central", "Excel or something else"],
    next: { label: "See what DokyDoc looks for", href: productPage("orders") },
  },
  {
    value: "manufacturing",
    label: "I run a manufacturing business",
    persona: "maker",
    ask: "Where do things slip most?",
    needs: ["Orders and delivery dates", "Suppliers and purchase", "Dispatch and invoicing", "Payments and collections", "It all lives in Excel and WhatsApp"],
    next: { label: "See what DokyDoc looks for", href: productPage("orders") },
  },
  {
    value: "owner",
    label: "I run a company that takes orders",
    persona: "owner",
    ask: "Where do things slip most?",
    needs: ["Orders and delivery dates", "Suppliers", "Invoicing and payments", "Numbers that do not agree", "Chasing updates"],
    next: { label: "See how it works", href: DOKYDOC.howItWorks, dokydoc: true },
  },
  {
    // DokyDoc's first job, still live at dokydoc.com/software-teams; one chip now, after the manufacturers.
    value: "builder",
    label: "I run a software team",
    persona: "builder",
    ask: "What would help most?",
    needs: ["Evidence for a client", "Find gaps before the client does", "Documents that match the code", "Just exploring"],
    next: { label: "See DokyDoc for software teams", href: DOKYDOC.softwareTeams, dokydoc: true },
  },
  {
    value: "investor",
    label: "I'm an investor",
    persona: "investor",
    ask: "What would you like?",
    needs: ["A call with the founder", "A walkthrough of DokyDoc", "Just following along"],
    next: { label: "Read the vision", href: "/about#vision" },
  },
  {
    value: "trust",
    label: "I need your security documents",
    ask: "Which ones? We share them under NDA.",
    needs: ["Security architecture", "Data retention and deletion", "Sub-processors", "How the AI handles data", "All of them"],
    next: { label: "Read DokyDoc's public security page", href: DOKYDOC.security },
  },
  {
    // a155: dokydoc.com's "Tell us your case" (Banking & finance, Other, and any industry), with ?industry= pre-filled.
    value: "case",
    label: "Tell us your case",
    ask: "What does your business do?",
    needs: Object.values(CASE_INDUSTRY),
    next: { label: "See DokyDoc while you wait", href: DOKYDOC.home, dokydoc: true },
  },
  {
    value: "other",
    label: "Something else",
    ask: "Which is closest?",
    needs: ["A partnership", "Working at Deyora", "Press or speaking", "Something else"],
  },
];

const TOPIC_ALIASES: Record<string, string> = { partnership: "other", investors: "investor", security: "trust", "book-a-demo": "demo", dokydoc: "builder", "health": "health-check" };
const PERSONA_TOPIC: Record<PersonaId, string> = {
  owner: "owner",
  buyer: "builder",
  builder: "builder",
  maker: "manufacturing",
  investor: "investor",
};

type SendState = "idle" | "sending" | "sent" | "error" | "local";

/** It reads ?topic= from the address, so it renders inside its own Suspense boundary. */
export default function Conversation({ initialTopic }: { initialTopic?: string }) {
  return (
    <Suspense
      fallback={
        <div className="card overflow-hidden">
          <ChatHeader />
          <div className="min-h-[260px] p-5 sm:p-7">
            <noscript>
              <p className="text-[15px] text-text-soft">
                This form needs JavaScript. Please email{" "}
                <a className="underline" href={`mailto:${company.email}`}>
                  {company.email}
                </a>{" "}
                instead.
              </p>
            </noscript>
          </div>
        </div>
      }
    >
      <ConversationInner initialTopic={initialTopic} />
    </Suspense>
  );
}

function ConversationInner({ initialTopic }: { initialTopic?: string }) {
  const visitor = useVisitor();
  const [topicId, setTopicId] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  // null until the visitor types there: what we know or guess stands until then.
  const [nameIn, setNameIn] = useState<string | null>(null);
  const [companyIn, setCompanyIn] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [journey, setJourney] = useState<Journey | null>(null);
  const [state, setState] = useState<SendState>("idle");
  const [sentName, setSentName] = useState<string | null>(null);

  const q2 = useRef<HTMLParagraphElement>(null);
  const q3 = useRef<HTMLParagraphElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const userActed = useRef(false);

  // Start from what we already know: a ?topic= link, the page, or who they said
  // they are. Once the visitor has tapped anything, their answer stands.
  const params = useSearchParams();
  const fromUrl = params.get("topic");
  const industry = params.get("industry");
  const personaId = visitor.persona?.id;
  useEffect(() => {
    if (!visitor.ready || userActed.current) return;
    const wanted = [fromUrl, initialTopic, personaId ? PERSONA_TOPIC[personaId] : null]
      .map((t) => (t ? TOPIC_ALIASES[t] || t : null))
      .find((t) => t && TOPICS.some((x) => x.value === t));
    setTopicId(wanted || null);
    setNeed(
      fromUrl === "partnership"
        ? "A partnership"
        : fromUrl === "case" && industry && CASE_INDUSTRY[industry]
          ? CASE_INDUSTRY[industry]
          : null,
    );
  }, [visitor.ready, fromUrl, industry, personaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const topic = TOPICS.find((t) => t.value === topicId) || null;
  const guess = useMemo(() => guessIdentity(email), [email]);
  const emailOk = EMAIL_RE.test(email.trim());
  const nameShown = nameIn ?? visitor.name ?? guess.name ?? "";
  const orgShown = companyIn ?? visitor.company ?? guess.company ?? "";
  const name = nameShown.trim();
  const org = orgShown.trim();
  // A Gmail address says no company, and info@ says no name: ask, instead of sending a blank.
  const known = Boolean((visitor.name || guess.name) && (visitor.company || guess.company));
  const asksWho = editing || (emailOk && !known);

  useEffect(() => {
    if (need) setJourney(readJourney());
  }, [need]);

  // Move focus to each new question, but only after the visitor has tapped something.
  useEffect(() => {
    if (!userActed.current) return;
    if (topic && !need) q2.current?.focus();
    else if (need) q3.current?.focus();
  }, [topicId, need]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state === "sent") done.current?.focus();
  }, [state]);

  function pickTopic(value: string) {
    userActed.current = true;
    setTopicId(value);
    setNeed(null);
    const p = TOPICS.find((t) => t.value === value)?.persona;
    if (p && p !== visitor.persona?.id) visitor.choose(p);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!emailOk) {
      setEmailError(true);
      return;
    }
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      setState("local");
      return;
    }
    setState("sending");
    const j = readJourney();
    const body = new URLSearchParams({
      "form-name": FORM_NAME,
      "bot-field": String(new FormData(e.currentTarget).get("bot-field") || ""),
      topic: topic?.value || "other",
      need: need || "",
      email: email.trim(),
      name,
      company: org,
      phone: phone.trim(),
      // The email's subject, so an enquiry stands out in the mailbox (Netlify reads a field with this name).
      subject: `Website enquiry: ${topic?.label || "Something else"}${name || org ? `, from ${[name, org].filter(Boolean).join(", ")}` : ""}`,
      // Never empty: Netlify's spam filter works on what is written, and holds back what it doubts without an email.
      message: note.trim() || `${topic?.label || "Something else"}. ${topic?.ask || ""} ${need || ""}.`,
      persona: visitor.persona?.id || "",
      journey: j ? j.pages.join(" → ") : "",
      referrer: j?.referrer || "",
      utm: j?.utm || "",
      landing: j?.landing || "",
    });
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      visitor.remember({ name: name || null, company: org || null });
      setSentName(firstName(name));
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const field =
    "block w-full rounded-xl border border-paper-line bg-paper-card px-4 py-3 text-[16px] text-text placeholder:text-text-mute focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100";

  if (state === "sent") {
    const next = topic?.next;
    return (
      <div className="card overflow-hidden">
        <ChatHeader />
        <div ref={done} tabIndex={-1} role="status" className="space-y-4 p-5 outline-none sm:p-7">
          <Bot>
            Thank you{sentName ? `, ${sentName}` : ""}. Your note has been sent. I reply within one business day (Monday to
            Friday, India time). If you hear nothing by then, please write to me at{" "}
            <a className="underline underline-offset-4" href={`mailto:${company.email}`}>
              {company.email}
            </a>
            .
          </Bot>
          {next ? (
            <p className="pl-12">
              {next.dokydoc || /^https?:/.test(next.href) ? (
                <a
                  href={next.dokydoc ? dokydocLink(next.href, visitor.persona?.id) : next.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-arrow"
                >
                  {next.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <Link href={next.href} className="link-arrow">
                  {next.label} <span aria-hidden="true">→</span>
                </Link>
              )}
            </p>
          ) : null}
          {sentName ? (
            <p className="border-t border-paper-line pt-4 text-[13.5px] leading-relaxed text-text-mute">
              This browser now remembers the name and company you sent and what you chose, so the site can say hello next
              time.{" "}
              <ForgetMe className="text-text underline" />
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <form name={FORM_NAME} method="POST" onSubmit={onSubmit} className="card overflow-hidden" noValidate>
      <ChatHeader />
      <p hidden>
        <label>
          Leave this empty: <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="space-y-5 p-5 sm:p-7">
        {/* Step 1 */}
        <Bot>
          Hi{visitor.name ? ` ${firstName(visitor.name)}, good to see you again` : ", I'm " + company.founderFirstName + ", the founder"}.
          Two taps and an email, and I will know how to help. <strong className="font-medium text-text">What brings you here?</strong>
        </Bot>
        {topic ? (
          <You onChange={() => { userActed.current = true; setTopicId(null); setNeed(null); }}>{topic.label}</You>
        ) : (
          <Chips label="What brings you here?" options={TOPICS.map((t) => [t.value, t.label])} onPick={pickTopic} />
        )}

        {/* Step 2 */}
        {topic ? (
          <>
            <Bot>
              <span ref={q2} tabIndex={-1} className="outline-none">
                {topic.ask}
              </span>
            </Bot>
            {need ? (
              <You onChange={() => { userActed.current = true; setNeed(null); }}>{need}</You>
            ) : (
              <Chips
                label={topic.ask}
                options={topic.needs.map((n) => [n, n])}
                onPick={(n) => {
                  userActed.current = true;
                  setNeed(n);
                }}
              />
            )}
          </>
        ) : null}

        {/* Step 3 */}
        {topic && need ? (
          <>
            <Bot>
              <span ref={q3} tabIndex={-1} className="outline-none">
                Got it. Where should I reply?
              </span>
            </Bot>
            <div className="space-y-3 sm:pl-12">
              <label className="block">
                <span className="sr-only">Your email</span>
                <input
                  className={field}
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  aria-invalid={emailError || undefined}
                  aria-describedby="who-line"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError(false);
                  }}
                  required
                />
              </label>

              <div id="who-line" aria-live="polite" className="text-[14.5px] text-text-soft">
                {emailError ? (
                  <p className="text-warn">That email address does not look complete.</p>
                ) : asksWho ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[13px] text-text-mute">Your name (optional)</span>
                      <input className={`${field} mt-1`} name="name" autoComplete="name" value={nameShown} onChange={(e) => setNameIn(e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="text-[13px] text-text-mute">Company (optional)</span>
                      <input className={`${field} mt-1`} name="company" autoComplete="organization" value={orgShown} onChange={(e) => setCompanyIn(e.target.value)} />
                    </label>
                  </div>
                ) : emailOk ? (
                  <p>
                    I&rsquo;ll say hello to <strong className="font-medium text-text">{name}</strong> from{" "}
                    <strong className="font-medium text-text">{org}</strong>.{" "}
                    <button type="button" onClick={() => setEditing(true)} className="text-brand-700 underline underline-offset-4">
                      Not right? Edit
                    </button>
                  </p>
                ) : (
                  <p className="text-text-mute">We fill in your name and company from your email. You can change them.</p>
                )}
              </div>

              {asksPhone() ? (
                <label className="block">
                  <span className="text-[13px] text-text-mute">Phone number (optional)</span>
                  <input
                    className={`${field} mt-1`}
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
              ) : null}

              {noteOpen ? (
                <label className="block">
                  <span className="text-[13px] text-text-mute">Anything else? (optional, nothing confidential please)</span>
                  <textarea
                    className={`${field} mt-1 min-h-[96px] resize-y`}
                    name="message"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={2000}
                  />
                </label>
              ) : (
                <button type="button" onClick={() => setNoteOpen(true)} className="text-[14.5px] text-brand-700 underline underline-offset-4">
                  + Add a note
                </button>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button type="submit" className="btn-primary" disabled={state === "sending"}>
                  {state === "sending" ? "Sending…" : `Send to ${company.founderFirstName}`}
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              {state === "error" ? (
                <p role="alert" className="rounded-xl bg-warn-bg px-4 py-3 text-[14.5px] text-warn">
                  It did not send. Please email{" "}
                  <a className="underline" href={`mailto:${company.email}`}>
                    {company.email}
                  </a>{" "}
                  instead.
                </p>
              ) : null}
              {state === "local" ? (
                <p role="alert" className="rounded-xl bg-dev-bg px-4 py-3 text-[14.5px] text-dev">
                  This is a local preview: the form only sends from the deployed site. Nothing was sent.
                </p>
              ) : null}

              {/* Notice at collection: IT (SPDI) Rules 2011 rule 4 now; DPDP Act s.5 and DPDP Rules rule 3 when in force. */}
              <p className="border-t border-paper-line pt-4 text-[13px] leading-relaxed text-text-mute">
                We use what you send to reply and, if you ask, to arrange a call or a walkthrough. With your two answers we
                send, for context, the kind of visitor you chose, the pages you opened here
                {journey && journey.pages.length ? ` (${journey.pages.map(pageName).join(" → ")})` : ""}, the site that sent
                you{journey?.referrer ? ` (${journey.referrer})` : ""} and any campaign tags in your link. Our form provider,
                Netlify (United States), emails a copy to our mailbox at Zoho Mail (India). Netlify&rsquo;s copy is deleted
                after 365 days, and emails two years after the last message. You can tell us at any time to stop using your
                details, or ask to see, correct or delete them, at {company.email}; our grievance officer,{" "}
                {company.grievanceOfficer}, replies within 30 days.{" "}
                <Link href="/privacy" className="text-text underline underline-offset-4">
                  Website privacy notice
                </Link>
                .
              </p>
            </div>
          </>
        ) : null}

      </div>
    </form>
  );
}

const PAGE_NAMES: Record<string, string> = { "": "Home", dokydoc: "DokyDoc", about: "About", contact: "Contact", privacy: "Privacy" };
const pageName = (p: string) => {
  const seg = p.replace(/^\//, "").split("/")[0];
  return PAGE_NAMES[seg] || seg;
};

function ChatHeader() {
  return (
    <div className="flex items-center gap-3 border-b border-paper-line bg-paper px-5 py-4 sm:px-7">
      <FounderAvatar size={40} />
      <div className="min-w-0">
        <p className="text-[15px] font-medium leading-tight text-text">
          {company.founder} <span className="font-normal text-text-mute">· {company.founderTitle}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-text-mute">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-live" />
          Replies within one business day. No bot on the other end.
        </p>
      </div>
    </div>
  );
}

function Bot({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-rise items-start gap-3">
      <FounderAvatar size={36} className="mt-0.5 hidden sm:inline-flex" />
      <p className="max-w-[34rem] rounded-2xl rounded-tl-md bg-paper-deep px-4 py-3 text-[16px] leading-relaxed text-text">{children}</p>
    </div>
  );
}

function You({ children, onChange }: { children: ReactNode; onChange: () => void }) {
  return (
    <div className="flex animate-rise flex-col items-end gap-1">
      <p className="max-w-[30rem] rounded-2xl rounded-tr-md bg-ink-900 px-4 py-3 text-[16px] leading-relaxed text-white">{children}</p>
      <button type="button" onClick={onChange} className="text-[13px] text-text-mute underline-offset-4 hover:text-text hover:underline">
        Change
      </button>
    </div>
  );
}

function Chips({ label, options, onPick }: { label: string; options: [string, string][]; onPick: (value: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex animate-rise flex-wrap justify-end gap-2 sm:pl-12">
      {options.map(([value, text]) => (
        <button
          key={value}
          type="button"
          onClick={() => onPick(value)}
          className="rounded-full border border-brand-600/40 bg-paper-card px-4 py-2.5 text-[15px] text-brand-700 transition-colors hover:border-brand-600 hover:bg-brand-50"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
