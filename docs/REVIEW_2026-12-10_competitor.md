# Website review, 10 December 2026: morsa.ai against deyoraintelligence.com and dokydoc.com

The founder's request: "see our competitor website and our website, do a proper evaluation and make its UI and
website and everything more user attractive and engaging based on our new code" (release 2.3). Pages read and
screenshotted on 10 Dec 2026, desktop (1440 px) and phone (390 px).

## What morsa.ai does well

- **One buyer, one job, first.** "AI COO for your factory" and "AI that runs the floor for you". A plant owner knows in
  three seconds that it is for them.
- **The product is the picture.** The first screen is a working-looking app screen with a real-feeling person, dates,
  promises and a verdict. You see what you would buy before you read about it.
- **A story told in the buyer's words.** "The plant decides. Morsa makes sure it happens." Decisions made in chats, no
  owner, no due date: a problem every owner recognises.
- **Proof furniture.** Customers, guides, testimonials, a video, integration logos, a founder's own story, FAQs, and one
  closing ask ("bring one problem").
- **Calm, light design** with a single dark call to action repeated.

## Where it is weak, and where we can be different

- **It watches people.** Its showcase screen grades a named shift supervisor's reliability ("goes quiet when a job is
  slipping"). Many owners will like it; many supervisors, and unions, will not. DokyDoc checks records, not people.
- **Big claims.** "AI that runs the floor", agents for every department, "operates inside your security perimeter".
  Our site's guard forbids claims we cannot back; that restraint is a selling point to a careful buyer.
- **Its input is chat** (WhatsApp, email, Teams). Ours is the TallyPrime reports a manufacturer already has, which is
  where the money and the stock are.

## Where our sites stood

**deyoraintelligence.com (this repository).**
- The first screen says "See what's hidden" and "company brain", but not who it is for or what it does. The approved
  6 Dec memo (a193) narrows us to one job for Tally-run manufacturers and cuts "company brain" as a public word.
- No product screen anywhere; the product card shows a picture of dokydoc.com's home page.
- No "how it works", no questions answered, nothing on where records are kept.
- The sections below the hero appear only on scroll (fine for people; the full text is in the HTML).

**dokydoc.com (the product repository; this session does not change it).**
- "The company brain that checks your promises" in its first pill (the memo cuts "company brain").
- Six industry buttons (manufacturing, software, retail, pharma, banking, other), against the memo's one buyer.
- "Pay only for what you use" sits beside a pricing decision that is still open (t302).
- Its hero lines are good and match this site's new hero.

## What changed here (prepared, not live)

A new home page, shown only after release 2.3 (`lib/tally.json` "live"; a review build with
`NEXT_PUBLIC_PREVIEW_TALLY=1` shows it now). Every sentence has a row in `docs/CLAIMS_REGISTER.md`, and the claims
check passes.

1. **Hero: the one job.** "See the orders your stock can't cover." For manufacturers on TallyPrime, with three plain
   ticks and two buttons.
2. **DokyDoc's own Today screen as a sample** beside it, with DokyDoc's real words (check names, "Needs your decision",
   Accept, Assign, Not right, See why) and invented figures labelled as such. "See why" opens the records behind a card.
3. **Works with TallyPrime reports** (the band already prepared on 8 Dec).
4. **Where orders slip**: the order book, the godown and the purchase orders, three records in three reports.
5. **How it works**: three steps from TallyPrime.
6. **It checks records. It does not judge people.** The three rules, under the founder's own line.
7. **Your records**: nothing changed in TallyPrime, kept in the EU, says when it cannot tell, every provider listed.
8. **Questions**: six short answers.
9. **The vision with the whale**, lower down, without the "company brain" line.
10. **The team and the conversation**, as before.

Not added, on purpose: customer logos, testimonials, numbers of customers, a video, savings or percentages. We have
none that are true yet; the claims check would refuse them, and so should we. Add each the day it is true.

## For the founder

- **a153 against a193.** a153 (October) made the home page about the company and its vision. The new page leads with
  the product's job, as the 6 Dec memo does. Approve, or keep a153's order.
- **"Your company brain: connected."** Dropped from the new page under the memo; it stays on today's page.
- **Going live** needs release 2.3 deployed, then "push main for the website" with `lib/tally.json` set to "live".

## For dokydoc.com (a prompt for the DokyBrain session, if the founder agrees)

Bring dokydoc.com's first screen in line with the memo: drop "company brain" from the pill; lead with manufacturers on
TallyPrime and hide the other industry buttons until a buyer asks; show the Today screen as a sample, as this site now
does; keep "Pay only for what you use" only if t302 keeps the wallet.
