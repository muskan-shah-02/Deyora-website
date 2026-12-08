/**
 * Works with TallyPrime reports (the founder, 8 Dec 2026: "please put something regarding Tally" on the website): a
 * short band on the home page and the page /tally, so that a manufacturer or trader who runs on TallyPrime sees at
 * once that DokyDoc reads their reports, and how.
 *
 * PREPARED, NOT LIVE. Every sentence below is true only once DokyDoc release 2.3 is live. Until then lib/tally.json
 * says "live": false and nothing shows it: /tally answers 404, and the home page's band, the footer link and the
 * sitemap entry are left out. Set "live" to true in the website push that follows release 2.3, never before, and in
 * the same push bring into line the lines that still say a company's own records are coming (lib/story.ts STORY.today,
 * STORY.steps and STORY.coming, read by /llms.txt). NEXT_PUBLIC_PREVIEW_TALLY=1 shows it in a review build only,
 * never on Netlify.
 *
 * Only the facts in docs/CLAIMS_REGISTER.md, "Works with TallyPrime reports", go here. "TallyPrime" names the
 * software whose reports DokyDoc reads, and nothing more: no live or automatic connection, no plugin, add-on or TDL,
 * no certificate, test or partnership with Tally Solutions, no check result, speed, accuracy or saving, no offer that
 * is not already on the site, and no Tally logo.
 */
import tally from "./tally.json";

/** Whether release 2.3 is live and the website push after it has set lib/tally.json to "live": true. */
export const TALLY_LIVE: boolean = tally.live === true;

/** Shown on the site: once live, or in a review build with NEXT_PUBLIC_PREVIEW_TALLY=1. */
export const TALLY_SHOWN: boolean = TALLY_LIVE || process.env.NEXT_PUBLIC_PREVIEW_TALLY === "1";

export const TALLY = {
  path: "/tally",
  /** The link's name in the footer. */
  name: "DokyDoc with TallyPrime reports",
  meta: {
    title: "DokyDoc reads your TallyPrime reports",
    description:
      "Use TallyPrime? Save Sales Order Outstandings, the Sales Register or the Stock Summary as Excel or CSV and upload them to DokyDoc as they are.",
  },

  /** The band on the home page, under "Our first product". */
  home: {
    eyebrow: "Works with TallyPrime reports",
    title: "Use TallyPrime? DokyDoc reads the reports you already have.",
    line: "Save a report such as Sales Order Outstandings, the Sales Register or the Stock Summary from TallyPrime as Excel or CSV, and upload it to DokyDoc as it is. No reformatting.",
    points: [
      "Read the way TallyPrime writes them: the title lines, the \"As on\" date, Indian number grouping and DD/MM/YYYY dates.",
      "Pending quantity, an item kept in several godowns, and one invoice that delivers lines of several orders.",
      "When something cannot be checked from your files, DokyDoc says so and names the report to send.",
    ],
    more: "How DokyDoc reads TallyPrime reports",
  },

  /** The page /tally. */
  hero: {
    eyebrow: "For manufacturers and traders on TallyPrime",
    title: "DokyDoc reads the reports TallyPrime already gives you.",
    lede: "Save them from TallyPrime as Excel or CSV and upload them to DokyDoc as they are. No reformatting. DokyDoc reads them the way TallyPrime writes them.",
  },
  steps: {
    eyebrow: "How it works",
    title: "Three steps, starting in TallyPrime.",
    items: [
      {
        t: "Save the report from TallyPrime",
        d: "Open a report you already use, for example Sales Order Outstandings, the Sales Register, the Stock Summary or Purchase Order Outstandings, and save it as Excel or CSV.",
      },
      {
        t: "Upload it as it is",
        d: "No reformatting and no tidying up. Leave the title lines and the \"As on\" date in: DokyDoc reads them too.",
      },
      {
        t: "DokyDoc checks, and says what it could not",
        d: "It checks your reports against each other and shows only what doesn't match, with the record behind each one. Where your files cannot answer a question, it says so plainly and names the report to send, instead of showing an all-clear.",
      },
    ],
  },
  reads: {
    eyebrow: "What it reads",
    title: "A TallyPrime report, the way TallyPrime writes it.",
    items: [
      ["The report as it comes", "Its title lines, the \"As on\" date, Indian number grouping such as 12,50,000, and dates written DD/MM/YYYY."],
      ["Pending quantity", "So DokyDoc knows which order lines are still owed."],
      ["Godowns", "An item kept in several godowns."],
      ["One invoice, several orders", "An invoice that delivers lines of several orders."],
    ] as [string, string][],
  },
  honest: {
    eyebrow: "When it cannot tell",
    title: "It says so, plainly.",
    items: [
      ["Something your files cannot answer", "DokyDoc says so plainly and names the report to send, instead of showing an all-clear."],
      [
        "A file that was changed",
        "A file saved again in another format, for example with dates turned month-first or characters changed, is refused with the reason, instead of being read wrongly. Upload the file just as TallyPrime saved it.",
      ],
    ] as [string, string][],
  },
  others: {
    t: "Not on TallyPrime?",
    d: "DokyDoc also reads exports from SAP, SAP Business One, Microsoft Dynamics 365 Business Central and Busy, and your own sheets.",
  },
  /** Small print at the foot of /tally. */
  note: [
    "DokyDoc does not connect to TallyPrime and changes nothing in it: you save the reports and upload them.",
    "TallyPrime is a product of Tally Solutions. DokyDoc is a product of Deyora Intelligence; it is not made or endorsed by Tally Solutions.",
  ],
  cta: {
    title: "Talk to us about your TallyPrime reports.",
    lede: "Book a demo and you talk to the founder. Or get started at dokydoc.com.",
  },
};
