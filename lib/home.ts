/**
 * The home page of deyoraintelligence.com (board answer a153, the planner on the founder's delegation): the
 * company and its vision, not manufacturing. The product's own story lives at dokydoc.com (lib/story.ts keeps it
 * for /dokydoc and /llms.txt until then). Vision sentences are aims ("we are building"), never claims; the only
 * product named is DokyDoc, which is announced and live.
 */
import { deyora } from "@/lib/site";

/** a155: the brand line, the home page's headline, with the whale. */
export const BRAND_LINE = "See what's hidden.";

/**
 * The two lines and the sentence under the brand line: the founder's choice of 16 Oct 2026 (board answer a155's
 * review, Q41), replacing the three vision options. The vision itself stays on /about#vision.
 */
export const HERO_LINES = {
  before: "Your company's knowledge: scattered.",
  after: "Your company brain: connected.",
  line: "We bring together what your company knows, connect it to what it does, and show you what needs attention.",
};

/**
 * The company's story under the headline, told in seven moments with the whale (the founder, 25 Dec 2026: more about
 * the company, its vision, its strength and why it exists; "Keep the whale"). The whale's reason is true of the
 * animal: humpbacks gather scattered fish with a ring of bubbles (docs/CLAIMS_REGISTER.md). The founder's words are
 * from the note on /about and the team section, unchanged. `HERO_LINES` gives two of the titles.
 */
export const STORY = {
  /** The scene's description for a screen reader. */
  scene:
    "A 3D scene behind the words: a person in a small boat, a humpback whale below, and business records adrift in the water. The whale swims in a circle and breathes out a ring of bubbles, and the records gather inside it, joined by threads. One turns red and rises to the person's hand.",
  scattered:
    "A delivery date sits in an email. A new price is in a WhatsApp chat. The stock is in Excel and the order is in the ERP. You are the person in the boat: you see the surface. What slipped, you hear from a customer.",
  why: {
    title: "Why a whale?",
    text: "Fish are scattered through the sea. So a humpback dives below them, swims in a circle and breathes out. The bubbles rise like a net, and what was scattered comes together.",
    after: "We saw our own work in that.",
  },
  connected: [
    "We build the net for what your company knows. The order meets the supplier's date. The invoice meets the payment. When two of them disagree, that is the one we show you, with the record behind it.",
    "Nobody in a busy company has the time to do this. It is the one thing we do.",
  ],
  founder: {
    title: "Why I started Deyora.",
    note: "Founders and company owners carry the whole business in their heads. The information exists somewhere, but it is scattered, and nobody has the time to put it side by side.",
    want: "I want to make life easier for the people who run companies. Less time chasing. More time deciding.",
    more: "Read the full note",
  },
  decide:
    "The whale gathers. It never takes the oars. What we build brings up what needs you and shows its reasons. A person decides, every time.",
  vision: { after: "One boat at a time. That is what we are building towards.", more: "Our vision and mission" },
};

export const HOME = {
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
        d: "Each risk DokyDoc lists opens to the order, payment or supply it came from, in the report your ERP exported.",
      },
      {
        t: "Measured, not promised.",
        d: "A DokyDoc check is switched on only after it finds the right answers on test records whose answers are kept hidden from it. We say what we measured, not what we hope.",
      },
    ],
  },
  team: {
    eyebrow: "The team",
    title: "The people behind Deyora.",
    more: "About us",
  },
  talk: {
    eyebrow: "Talk to us",
    title: "Two taps and an email.",
    lede: "You talk to the founder. Tell us where things slip in your business.",
  },
};
