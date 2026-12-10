/**
 * The home page from DokyDoc release 2.3 (the founder, 10 Dec 2026: "make it more user attractive and engaging
 * based on our new code"). It leads with the one job of the approved 6 Dec memo (board answer a193): the orders a
 * manufacturer's records do not cover, read from the TallyPrime reports it already has.
 *
 * PREPARED, NOT LIVE. It shows only where lib/tally.ts's TALLY_SHOWN is true: once lib/tally.json says "live" in the
 * website push after release 2.3, or in a review build with NEXT_PUBLIC_PREVIEW_TALLY=1. Until then the home page
 * is the one in app/page.tsx's HomeNow. Every sentence here has a row in docs/CLAIMS_REGISTER.md, "The home page
 * from release 2.3". The product's words in the preview (check names, "Needs your decision", the four presses) are
 * DokyDoc's own (frontend/lib/check-words.ts and decision-cards-copy.ts at dokydoc claude/elegant-cori-adwizf
 * f9f1a25bd); its figures are invented and say so.
 */

export const HOME23 = {
  meta: {
    description:
      "DokyDoc reads the TallyPrime reports you already have and shows the orders your records don't cover, with the records behind each.",
  },

  hero: {
    eyebrow: "DokyDoc, for manufacturers on TallyPrime",
    title: "See the orders your stock can't cover.",
    lede:
      "DokyDoc reads the TallyPrime reports you already have, your orders, purchase orders and stock, and lists each order your records don't cover for its date, with the records behind it. You decide what to do.",
    ticks: ["Nothing to install", "Changes nothing in TallyPrime", "Every finding opens its record"],
    start: "Get started",
  },

  /** The product preview beside the hero: DokyDoc's Today screen with invented figures. */
  preview: {
    window: "dokydoc.com · Today",
    sample: "Sample company · invented figures",
    lead: "4 of your 5 checks have run on your records.",
    waitingLead: "1 needs a file you have not sent:",
    waiting: "Shipped, billed and paid do not agree: the Sales Register.",
    heading: "Needs your decision",
    atStake: "at stake",
    presses: { accept: "Accept", assign: "Assign", notRight: "Not right", seeWhy: "See why", hide: "Hide why" },
    inProduct: "These presses work in DokyDoc.",
    cards: [
      {
        money: "₹4.2 lakh",
        check: "Orders not covered for their date",
        title: "SO-1042 · 300 pump casings, due 21 Jan",
        why: [
          ["Still to deliver", "300", "Sales Order Outstandings"],
          ["In the godowns", "180", "Stock Summary, as on 9 Dec"],
          ["On purchase orders in time", "None", "Purchase Order Outstandings"],
          ["Short for 21 Jan", "120", "DokyDoc, from the three above"],
        ] as [string, string, string][],
      },
      {
        money: "₹1.1 lakh",
        check: "Orders past their date",
        title: "SO-0987 · 40 valve bodies, due 2 Dec",
        why: [
          ["Still to deliver", "25 of 40", "Sales Order Outstandings"],
          ["Due on", "2 Dec", "Sales Order Outstandings"],
        ] as [string, string, string][],
      },
    ],
    note: "A sample with invented figures. The screen's words are DokyDoc's own.",
  },

  slip: {
    eyebrow: "Where orders slip",
    title: "The order book says yes. The godown says no.",
    steps: [
      { t: "A customer order is confirmed", d: "300 casings, due 21 January. It sits in Sales Order Outstandings." },
      { t: "The stock is short", d: "180 in the godowns. That is in the Stock Summary." },
      { t: "Nothing on order covers the rest in time", d: "No purchase order arrives before the date. That is in Purchase Order Outstandings." },
    ],
    close:
      "Each fact sits in a different report, so the gap shows only when someone puts them side by side. DokyDoc reads them together and shows the order, with all three records behind it.",
  },

  how: {
    eyebrow: "How it works",
    title: "From TallyPrime to one list, in three steps.",
  },

  beliefs: {
    eyebrow: "What we believe",
    title: "It checks records. It does not judge people.",
  },

  facts: {
    eyebrow: "Your records",
    title: "Handled plainly, and in the open.",
    items: [
      {
        t: "Changes nothing in TallyPrime",
        d: "You save reports and upload them. DokyDoc does not connect to TallyPrime and changes nothing in it.",
      },
      {
        t: "Kept in the EU",
        d: "DokyDoc's server is in Helsinki, Finland, and the files you upload are stored in Frankfurt, Germany.",
      },
      {
        t: "Says when it cannot tell",
        d: "Where your files cannot answer a question, DokyDoc says so and names the report to send, instead of showing an all-clear.",
      },
      {
        t: "Every provider, listed",
        d: "Each company that handles your data for us is on DokyDoc's published Sub-processor and Connector List, with what it receives.",
        link: "Read the list",
      },
    ],
  },

  faq: {
    eyebrow: "Questions",
    title: "What people ask first.",
    items: [
      {
        q: "Do I need to change anything in TallyPrime?",
        a: "No. You save reports you already use as Excel or CSV and upload them as they are. DokyDoc does not connect to TallyPrime and changes nothing in it.",
      },
      {
        q: "Which reports does it read?",
        a: "For example Sales Order Outstandings, the Sales Register, the Stock Summary and Purchase Order Outstandings. Where a check needs a report you have not sent, DokyDoc names it.",
      },
      {
        q: "Where are my records kept?",
        a: "On DokyDoc's server in Helsinki, Finland. The files you upload are stored in Frankfurt, Germany. The companies that handle your data for us are listed, with what each receives, on DokyDoc's Sub-processor and Connector List.",
      },
      {
        q: "Who decides what happens next?",
        a: "You do. DokyDoc prepares the work and shows its reasons; the decision stays with a person on your side.",
      },
      {
        q: "Not on TallyPrime?",
        a: "DokyDoc also reads exports from SAP, SAP Business One, Microsoft Dynamics 365 Business Central and Busy, and your own sheets.",
      },
      {
        q: "Who will I talk to?",
        a: "The founder. Book a demo, or write to us from the conversation at the foot of this page.",
      },
    ],
  },

  vision: {
    eyebrow: "Deyora Intelligence",
    line: "We bring together what your company knows, connect it to what it does, and show you what needs attention.",
    more: "Our vision",
  },
};
