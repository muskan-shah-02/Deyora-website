import Link from "next/link";
import { company, DOKYDOC, DOKYDOC_HOME_LIVE, dokydocLink, productPage } from "@/lib/site";
import { CTA } from "@/lib/story";
import { TALLY, TALLY_SHOWN } from "@/lib/tally";
import { DeyoraMark } from "@/components/ui";
import { ForgetMe } from "@/components/Visitor";

export default function Footer() {
  return (
    <footer className="on-dark bg-ink-950 text-ink-300">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <DeyoraMark size={36} />
            <span className="font-serif text-[22px]">Deyora Intelligence</span>
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-400">
            Intelligence for the people who run companies. It prepares. You decide.
          </p>
        </div>

        <FooterCol
          title="Products"
          links={[
            // Once dokydoc.com's home page is live, each link goes to its own page there, not all to the home page.
            ...(DOKYDOC_HOME_LIVE
              ? [
                  { href: dokydocLink(DOKYDOC.home), label: "DokyDoc", external: true },
                  { href: DOKYDOC.questions, label: "DokyDoc: straight answers", external: true },
                  { href: DOKYDOC.orderToCash, label: "DokyDoc for orders and invoices", external: true },
                ]
              : [
                  { href: productPage(), label: "DokyDoc" },
                  { href: productPage("faq"), label: "DokyDoc: straight answers" },
                  { href: productPage("orders"), label: "DokyDoc for orders and invoices" },
                  { href: dokydocLink(DOKYDOC.home), label: "dokydoc.com", external: true },
                ]),
            // Works with TallyPrime reports: shown once lib/tally.json says live, after DokyDoc release 2.3.
            ...(TALLY_SHOWN ? [{ href: TALLY.path, label: TALLY.name }] : []),
            { href: CTA.demo.href, label: CTA.demo.label },
            { href: DOKYDOC.security, label: "DokyDoc security", external: true },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { href: "/about#vision", label: "Vision and mission" },
            { href: "/about", label: "About" },
            { href: "/contact", label: "Contact" },
            { href: "/contact?topic=trust", label: "Security documents (NDA)" },
          ]}
        />
        <FooterCol
          title="Legal"
          links={[
            { href: "/privacy", label: "Website privacy notice" },
            { href: "/security/disclosure", label: "Vulnerability disclosure policy" },
            { href: DOKYDOC.terms, label: "DokyDoc terms", external: true },
            { href: DOKYDOC.privacy, label: "DokyDoc privacy policy", external: true },
          ]}
        />
      </div>

      {/* Company identity on every page, the home page included: Companies Act,
          2013 s.12(3)(c) and rule 26 of the Companies (Incorporation) Rules, 2014.
          No telephone number, by the founder's decision of 11 Oct 2026 (a48). */}
      <div className="border-t border-white/[0.07]">
        <div className="container-page py-8 text-[13px] leading-relaxed text-ink-400">
          <p>
            <span className="text-ink-200">{company.legalName}</span>
            <Sep />CIN {company.cin}
            <Sep />Registered office: {company.registeredOffice}
          </p>
          <p className="mt-1">
            Email:{" "}
            <a href={`mailto:${company.email}`} className="text-ink-200 underline-offset-4 hover:underline">
              {company.email}
            </a>
            {company.phone ? (
              <>
                <Sep />Telephone: <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="text-ink-200">{company.phone}</a>
              </>
            ) : null}
            <Sep />Queries and grievances: {company.grievanceOfficer}, {company.grievanceOfficerTitle}
          </p>
          <p className="mt-4 text-ink-400">
            © {new Date().getFullYear()} {company.legalName}. DokyDoc is a product of {company.legalName}.
            <ForgetMe className="ml-3 text-ink-300" />
          </p>
        </div>
      </div>
    </footer>
  );
}

function Sep() {
  return <span aria-hidden="true" className="mx-2 text-ink-700">·</span>;
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string; external?: boolean }[] }) {
  return (
    <div>
      <h2 className="eyebrow !text-ink-400">{title}</h2>
      <ul className="mt-3 space-y-1 text-[15px]">
        {links.map((l) => (
          <li key={l.href + l.label}>
            {l.external ? (
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-ink-300 hover:text-white">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link href={l.href} className="inline-block py-1.5 text-ink-300 hover:text-white">
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
