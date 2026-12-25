import Link from "next/link";
import { CTA } from "@/lib/story";

/**
 * The thin bar on top of every page: the company's first product is live (the founder, 25 Dec 2026: Deyora and
 * DokyDoc must not give the same message, so what DokyDoc finds is told at dokydoc.com, not here).
 * Design B: no dot, no middle dot, no arrow on the link.
 */
export default function AnnouncementBar() {
  return (
    <div className="bg-ink-950 text-ink-200">
      <p className="container-page flex min-h-9 flex-wrap items-center justify-center gap-x-3 py-2 text-center text-[14px]">
        <span>
          Our first product, DokyDoc, is live<span className="hidden sm:inline"> for Indian manufacturers</span>.
        </span>
        <Link href={CTA.demo.href} className="font-medium text-white underline decoration-accent-soft decoration-2 underline-offset-4">
          {CTA.demo.label}
        </Link>
      </p>
    </div>
  );
}
