import type { LegacyContent } from "./types";

/**
 * /legacy: the estate plan. It provides for the people you love first, passes
 * Bitcoin on with BitWill, and can keep a share waiting in case you return.
 *
 * Notes for whoever edits this file:
 * - Statements about BitWill stay within what its own site says and use
 *   "designed to" or "built to": they describe a design, never a guarantee.
 * - Legal statements are general on purpose. Do not name a place beyond
 *   "several US states", and never predict how a court would rule. Never "yet"
 *   about a revived person: it would imply that one will exist.
 * - "Return" and "revival" are always conditional, and the reserve goes to
 *   heirs or charity only "if revival never becomes possible".
 * - The picture of the reserve shows shares only: no amounts, no returns, no
 *   interest.
 * - The keys line agrees with `payment.rules` in membership.ts. It stands once
 *   under `bitwill` and once in `faq`, word for word.
 * - Prices stay on /membership, beside their terms.
 * - /questions shows every item of `faq` by its exact `q`; this page shows the
 *   ones named in `questions.onPage`. Reword a question in all three places.
 * - `sources` follow the order of first citation on the page. All were opened
 *   on 2026-12-24 and agree with what cites them, except mullock-2023,
 *   friedman-2023 and bearup-2024, which turn scripts away (read those by
 *   hand), and the part of schilling-2024 behind its paywall.
 */
export const legacy: LegacyContent = {
  intro: {
    title: "Provide for them now.\nKeep something for you.",
    lede: "Your will, your wishes and your Bitcoin, settled for the people you love. And, if you choose, something set aside for you, in case you ever have a use for it.",
    link: { href: "#reserve", label: "See how some of it can wait" },
  },

  keepers: {
    title: "Everything has a keeper.",
    body: "Your own lawyers keep your will and your wishes. You keep your keys. Trustees you name keep what waits for you. Cryspar keeps the copies, and goes through them with you once a year.",
  },

  bitwill: {
    title: "Pass on your Bitcoin without handing over a key.",
    body: [
      {
        text: "A will can say who your Bitcoin goes to. If you hold it yourself, only your keys can move it.",
        sourceIds: ["nakamoto-2008"],
      },
      {
        text: "So with BitWill, our partner, you sign ahead of time, and what you signed waits until the conditions you set are met.",
        sourceIds: ["bitwill-2026"],
      },
    ],
    line: {
      sign: "You sign it on your own device.",
      check: "You check in, on a rhythm you set.",
      quiet: "If you go quiet for longer than you said,",
      reach: "it is designed to reach the people you chose.",
    },
    keys: "Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them.",
    design: {
      text: "BitWill has operated since 2018. It cannot see your balances or move your coins. What you sign is encrypted, split, kept in independent places and built to work even if BitWill closes. You settle the conditions with BitWill before you sign, and it briefs lawyers who ask.",
      sourceIds: ["bitwill-2026"],
    },
    included:
      "BitWill charges a setup fee and an annual one. Horizon includes an introduction, Meridian your plan, and Continuum a plan for each person.",
    link: { href: "https://bitwill.com", label: "Read more at bitwill.com" },
  },

  reserve: {
    title: "Some of it can wait for you.",
    body: "With your lawyer, you set part of your estate aside in a long trust. It waits there, in case you return. The rest goes to the people you love, as any estate would. You choose where the line falls.",
    picture: {
      whole: "What you leave, in ten parts.",
      move: "The waterline is yours to move.",
      control: "How much of it waits for you",
      now: "for the people you love, now",
      waiting: "waiting for you, in trust",
      none: "Nothing waits. That is a complete plan too.",
      half: "In many countries the law keeps a share for a spouse or a child. Your lawyer would say how far the line can go.",
    },
    outcomes: [
      {
        title: "If revival never becomes possible",
        body: "What waited goes to the heirs or the charity you named, under a clause your lawyer writes at the start.",
      },
      {
        title: "If it ever does",
        body: "Something would be waiting for you, with your lawyer’s instructions on how to confirm that you are you.",
      },
    ],
    included: "Meridian and Continuum include the design of a reserve with your lawyer.",
    begin: "The member portal has a planner for this, to fill in at your own pace.",
  },

  law: {
    title: "What the law says today.",
    lede: "Most of this is ordinary law. The last line is new ground, and a good plan says so.",
    facts: [
      {
        id: "at-once",
        figure: "At once",
        text: "Your will takes effect at legal death, and your estate passes as anyone’s would.",
        sourceIds: ["falconer-2024", "mullock-2023"],
      },
      {
        id: "centuries",
        figure: "Centuries",
        text: "In some places, including several US states, a trust may run that long, or without limit. People who chose cryopreservation have already set them up.",
        sourceIds: ["friedman-2023", "sdcl-43-5-8", "bearup-2024", "schilling-2024", "thomhave-2024"],
      },
      {
        id: "no-ruling",
        figure: "No ruling",
        text: "No court has had to decide what a revived person would own, so your lawyer writes the clearest instructions they can.",
        sourceIds: ["falconer-2024", "bearup-2024"],
      },
    ],
  },

  questions: {
    title: "What your family and your lawyer will ask.",
    onPage: [
      "What does my own lawyer do?",
      "Can my family contest this?",
      "Can I change my plan later?",
      "What about assets that are not Bitcoin?",
      "Could Bitcoin be kept waiting for a possible revival?",
    ],
    link: { href: "/questions#legacy-and-the-law", label: "More on legacy and the law" },
  },

  companies: {
    q: "What if Cryspar or BitWill no longer exists?",
    a: "Your Bitcoin plan is designed to need neither. BitWill builds it to run even if BitWill closes, and nothing it needs is kept by Cryspar. Your will and trusts rest with your own lawyers and trustees. What would happen to your preservation is set out in the membership agreement.",
    sourceIds: ["bitwill-2026"],
  },

  faq: [
    {
      q: "Am I legally dead while I am preserved?",
      a: "Yes. In law, a preserved person has died, and we know of no legal system that says otherwise. A good plan starts there: it provides for the people you love now, and sets aside separately anything meant to wait for you.",
      sourceIds: ["mullock-2023"],
    },
    {
      q: "What will my family have to do?",
      a: "What any family does: the executor named in your will carries it out. For your Bitcoin, BitWill says heirs need no technical knowledge, and its team guides them. The signed originals are with your lawyers and trustees, and Cryspar keeps copies.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "Can my family contest this?",
      a: "They can, as with any will, and families have gone to court over cryopreservation itself. The usual safeguards are clear documents, signed while nobody can doubt your capacity, and a family that has already heard your wishes from you.",
      sourceIds: ["re-js-2016", "alcor-2010"],
    },
    {
      q: "Can a trust hold assets for me in case I am revived?",
      a: "Yes. Some jurisdictions, including several US states, allow trusts that last for centuries or without limit, and people who chose cryopreservation have set them up. No court has had to decide a revived person’s claim, so your lawyer writes down who would confirm a revival, and adds a fallback to heirs or charity.",
      sourceIds: ["bearup-2024", "friedman-2023", "sdcl-43-5-8", "schilling-2024", "thomhave-2024"],
    },
    {
      q: "Could Bitcoin be kept waiting for a possible revival?",
      a: "Possibly, but it needs a design of its own: BitWill’s protocol is built to pass Bitcoin on to heirs. Coins can be time-locked until a date you set, but a working key or a pre-signed transaction must still exist when the lock opens. BitWill can brief your lawyer on how its protocol works.",
      sourceIds: ["todd-2014"],
    },
    {
      q: "Does Cryspar or BitWill ever hold my Bitcoin or my keys?",
      a: "No. BitWill cannot see your balances or move your coins. Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them. If anyone asks in either company’s name, do not answer.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "Can I change my plan later?",
      a: "Yes, for as long as you are able to decide for yourself. Your lawyer changes your will and directives, and BitWill changes beneficiaries in a guided re-signing session. How far a trust can be changed depends on how it is drafted, so say early if you expect to.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "What if the law changes?",
      a: "Expect it to. Trust law, tax law and even Bitcoin’s software may change over the decades a plan is meant to last. Your lawyer can build in ways to adapt, such as naming who may replace a trustee, and your annual review keeps the plan in step.",
    },
    {
      q: "What does my own lawyer do?",
      a: "Everything that is legal or tax advice. They draft your will, directives and any trust, and check that your Bitcoin plan agrees. Written wishes alone may not bind, so they also confirm who would have the authority to carry yours out. BitWill supplies wording to adapt, and Cryspar keeps copies.",
      sourceIds: ["mullock-2023", "bitwill-2026"],
    },
    {
      q: "What about assets that are not Bitcoin?",
      a: "They go the usual way, through your will and any trusts. Tell your lawyer about anything that opens only with a password, a key or a device you hold, so that it has a way to reach the people you love.",
    },
  ],

  disclosure:
    "This page is general information, not legal, tax or financial advice, and it promises no legal or tax outcome. Laws differ by country and change over time; your own lawyer drafts and advises. BitWill is Cryspar’s partner, and what is included depends on your membership.",

  closing: {
    title: "Every plan begins with a name.",
    body: "Tell us who comes first in yours, and we will start from there.",
    action: "Request a private consultation",
    secondary: { href: "/families", label: "How to tell the people you love" },
  },

  sources: [
    {
      id: "nakamoto-2008",
      authors: "Nakamoto S",
      year: 2008,
      title: "Bitcoin: a peer-to-peer electronic cash system",
      venue: "bitcoin.org",
      url: "https://bitcoin.org/bitcoin.pdf",
    },
    {
      id: "bitwill-2026",
      authors: "BitWill",
      year: 2026,
      title: "Non-custodial Bitcoin inheritance",
      venue: "bitwill.com, the provider’s own description of its service",
      url: "https://bitwill.com/",
    },
    {
      id: "falconer-2024",
      authors: "Falconer K",
      year: 2024,
      title:
        "You can now be frozen after death in Australia. If you get revived in the future, will you still legally be the same person?",
      venue: "The Conversation, June 2024",
      url: "https://theconversation.com/you-can-now-be-frozen-after-death-in-australia-if-you-get-revived-in-the-future-will-you-still-legally-be-the-same-person-230876",
    },
    {
      id: "mullock-2023",
      authors: "Mullock A, Romanis EC",
      year: 2023,
      title:
        "Cryopreservation and current legal problems: seeking and selling immortality",
      venue: "Journal of Law and the Biosciences 10(2):lsad028",
      url: "https://doi.org/10.1093/jlb/lsad028",
    },
    {
      id: "friedman-2023",
      authors: "Friedman LM",
      year: 2023,
      title: "Immortal longings: perpetuity in context",
      venue: "Buffalo Law Review 71(4):695–768",
      url: "https://digitalcommons.law.buffalo.edu/buffalolawreview/vol71/iss4/2",
    },
    {
      id: "sdcl-43-5-8",
      authors: "South Dakota Legislature",
      year: 1983,
      title: "Codified Law 43-5-8: Rule against perpetuities not in force",
      venue: "South Dakota Codified Laws, title 43, chapter 5",
      url: "https://sdlegislature.gov/Statutes/43-5-8",
    },
    {
      id: "bearup-2024",
      authors: "Bearup GF",
      year: 2024,
      title: "Cryogenics and revival trusts – really?",
      venue: "Greenleaf Trust, March 6, 2024",
      url: "https://greenleaftrust.com/news/cryogenics-and-revival-trusts-really/",
    },
    {
      id: "schilling-2024",
      authors: "Schilling E",
      year: 2024,
      title: "Rich people freeze themselves, and fortunes, for future revival",
      venue: "Bloomberg Law, July 9, 2024",
      url: "https://news.bloomberglaw.com/business-and-practice/rich-people-freeze-themselves-and-fortunes-for-future-revival",
    },
    {
      id: "thomhave-2024",
      authors: "Thomhave K",
      year: 2024,
      title: "These billionaires want to disrupt death—and keep their fortunes forever",
      venue: "Mother Jones, January/February 2024",
      url: "https://www.motherjones.com/politics/2024/01/alcor-cryonics-peter-thiel-billionaires-dynasty-trusts-aging-disease-death-immortality/",
    },
    {
      id: "re-js-2016",
      authors: "High Court of Justice, Family Division",
      year: 2016,
      title: "Re JS (Disposal of Body)",
      venue: "[2016] EWHC 2859 (Fam), Peter Jackson J, England and Wales",
      url: "https://caselaw.nationalarchives.gov.uk/ewhc/fam/2016/2859",
    },
    {
      id: "alcor-2010",
      authors: "Iowa Court of Appeals",
      year: 2010,
      title: "Alcor Life Extension Foundation v. Richardson",
      venue: "785 N.W.2d 717 (Iowa Ct. App. 2010), No. 09-1255",
      url: "https://www.iowacourts.gov/moduledocuments/embed/18885/0098_86FEF47040AE0.pdf",
    },
    {
      id: "todd-2014",
      authors: "Todd P",
      year: 2014,
      title: "BIP 65: OP_CHECKLOCKTIMEVERIFY",
      venue: "Bitcoin Improvement Proposals",
      url: "https://github.com/bitcoin/bips/blob/master/bip-0065.mediawiki",
    },
  ],
};
