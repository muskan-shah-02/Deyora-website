import Link from "next/link";
import { CTA } from "@/lib/story";

/**
 * The thin bar on top of every page. Since the relaunch (the founder, 21 Dec 2026) it says DokyDoc the way
 * dokydoc.com does: what is at risk, for Indian manufacturers, from their ERP reports (lib/home.ts HOME.product).
 * Design B: no dot, no middle dot, no arrow on the link.
 */
export default function AnnouncementBar() {
  return (
    <div className="bg-ink-950 text-ink-200">
      <p className="container-page flex min-h-9 flex-wrap items-center justify-center gap-x-3 py-2 text-center text-[14px]">
        <span className="sm:hidden">DokyDoc shows what is at risk in your orders.</span>
        <span className="hidden sm:inline">DokyDoc shows Indian manufacturers which orders, payments and supplies are at risk.</span>
        <Link href={CTA.demo.href} className="font-medium text-white underline decoration-accent-soft decoration-2 underline-offset-4">
          {CTA.demo.label}
        </Link>
      </p>
    </div>
  );
}
