/**
 * The home page of deyoraintelligence.com (board answer a153, the planner on the founder's delegation): the
 * company and its vision, not manufacturing. The product's own story lives at dokydoc.com (lib/story.ts keeps it
 * for /dokydoc and /llms.txt until then). Vision sentences are aims ("we are building"), never claims; the only
 * product named is DokyDoc, which is announced and live.
 */
import { deyora } from "@/lib/site";

/** a155: the brand line, the home page's headline, with the whale. */
export const BRAND_LINE = "See what's hidden.";

/** Under the brand line. Deyora is the company that takes on hard problems; the detail of orders and stock is DokyDoc's. */
export const HERO_LINE =
  "We take on the problems companies have learned to live with, and build the intelligence to solve them.";

/**
 * The company's story under the headline, told in seven moments with the whale (the founder, 25 Dec 2026: Deyora is
 * "the bigger picture", DokyDoc is one product of it; "an intelligence of intelligence system", "out of the box
 * thinking"; "Keep the whale"). So: the whale is the company, which makes a tool for each problem, and DokyDoc is the
 * first of those tools. The whale's facts and the sentence on several intelligences are in docs/CLAIMS_REGISTER.md.
 * The founder's words are from the note on /about, unchanged. No order, invoice or stock here: that is dokydoc.com.
 */
export const STORY = {
  /** The scene's description for a screen reader. */
  scene:
    "A 3D scene behind the words: a person in a small boat, a humpback whale below, and hundreds of small points of light scattered in the dark water. The whale swims in a circle and breathes out a ring of bubbles, and the points gather inside it into seven different forms, joined by threads of light. One form rises to the person's hand. At the end there are many boats, each with a form of its own below it.",
  surface: {
    title: "The hard part is under the surface.",
    text: "Every company has a problem it now calls normal. New software was bought. People work around it. It is still there. From the boat, everyone sees the waves. Nobody sees what makes them.",
  },
  why: {
    title: "Why a whale?",
    text: "A humpback has no hands and no net. So it makes a net from its own breath. It dives, swims in a circle and breathes out, and the bubbles close around what was scattered. Scientists call that net a tool, and think the whale adjusts each one.",
    after: "That is out-of-the-box thinking. It is how we work.",
  },
  system: {
    title: "An intelligence made of intelligences.",
    text: [
      "A hard problem needs more than one kind of thinking. So we do not build one clever machine. We build several, each with one job. One reads. One calculates. One checks. One explains.",
      "Then we join them, so they think as one. When two of them disagree, that is where we look.",
    ],
  },
  founder: {
    title: "Why I started Deyora.",
    note: "Founders and company owners carry the whole business in their heads. I want to bring intelligence and out-of-the-box thinking to every industry, and make that job easier.",
    want: "Less time chasing information and fixing what slipped. More time thinking, building and deciding.",
    more: "Read the full note",
  },
  decide:
    "The whale makes the net. It never takes the oars. However clever a system is, it has to show its reasons, and a person makes the call.",
  vision: {
    after: "Every problem needs a net of its own. DokyDoc is our first, made for Indian manufacturers. The same thinking goes under the next one.",
    more: "Our vision and mission",
  },
};

export const HOME = {
  bring: { label: "Bring us a problem", href: "/contact?topic=problem" },
  toProduct: "Our first product",
  product: {
    eyebrow: "Our first product",
    title: "DokyDoc",
    // The founder, 21 Dec 2026: say DokyDoc the way dokydoc.com does since the relaunch (its ONE_SENTENCE).
    line: "DokyDoc is software for Indian manufacturers. It reads the reports your ERP already exports, from TallyPrime, Busy, SAP Business One, SAP ECC, Dynamics 365 Business Central or Excel, and shows which orders, payments and supplies are at risk, with the money, the date and who owns each one.",
    visit: "Visit dokydoc.com",
    preview: "DokyDoc's home page at dokydoc.com: the headline Know before your buyer calls, and a sample order at risk in a drawn dispatch bay",
  },
  beliefs: {
    eyebrow: "What we believe",
    title: "Three rules for everything we build.",
    items: [
      {
        t: "A person decides.",
        d: "What we build prepares the work and shows its reasons. The decision stays with a person on your side.",
      },
      {
        t: "Every finding shows its record.",
        d: "We ask nobody to trust a clever machine. Each finding opens to the record it came from, so you can check it yourself.",
      },
      {
        t: "Measured, not promised.",
        d: "A check is switched on only after it finds the right answers on test records whose answers are kept hidden from it. We say what we measured, not what we hope.",
      },
    ],
  },
  team: {
    title: "The people behind Deyora.",
    more: "About us",
  },
  talk: {
    eyebrow: "Talk to us",
    title: "Two taps and an email.",
    lede: "You talk to the founder. Tell us about the problem your company has learned to live with.",
  },
};
