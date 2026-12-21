"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { productPage } from "@/lib/site";
import { MANIFESTO_SHOWN } from "@/lib/manifesto";
import { CTA } from "@/lib/story";
import { DeyoraMark } from "@/components/ui";
import DokyDocLink from "@/components/DokyDocLink";

/** a155: the company's pages (the manifesto once the founder signs it), and the product. */
const links = [
  { href: productPage(), label: "DokyDoc" },
  ...(MANIFESTO_SHOWN ? [{ href: "/manifesto", label: "Manifesto" }] : [{ href: "/about#vision", label: "Vision" }]),
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  // Design B: a white slab with a hairline under it, as dokydoc.com's header.
  return (
    <header className="sticky top-0 z-50 border-b border-paper-line bg-paper-card">
      <nav aria-label="Main" className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link href="/" className="flex items-center gap-2.5 text-text" aria-label="Deyora Intelligence, home">
          <DeyoraMark size={30} />
          <span className="text-[18px] font-semibold leading-none tracking-[-0.02em]">Deyora</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-[15px] transition-colors ${
                  isActive(l.href) ? "text-accent" : "text-text-soft hover:text-text"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Link href={CTA.demo.href} className="btn btn-ghost !min-h-10 !py-2">
            {CTA.demo.label}
          </Link>
          <DokyDocLink href={CTA.start.href} className="btn-accent !min-h-10 !py-2">
            {CTA.start.label}
          </DokyDocLink>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <DokyDocLink href={CTA.start.href} className="btn-accent !min-h-10 !px-4 !py-2 !text-[14px]">
            {CTA.start.label}
          </DokyDocLink>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-text"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              {open ? (
                <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M3 7h16M3 15h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      <div id="mobile-menu" hidden={!open} className="border-t border-paper-line bg-paper-card md:hidden">
        <ul className="container-page flex flex-col py-2">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block py-3 text-[17px] text-text-soft hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href={CTA.demo.href} className="block py-3 text-[17px] text-text-soft hover:text-text">
              {CTA.demo.label}
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
