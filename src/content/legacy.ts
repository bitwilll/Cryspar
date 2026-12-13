import type { LegacyContent } from "./types";

/**
 * Legacy page: one plan that provides for the people you love first and, as
 * far as the law allows, keeps a possibility open for later. Wills,
 * directives and asset continuity, with BitWill.
 *
 * Notes for whoever edits this file:
 * - Every statement about BitWill is limited to the facts approved in the
 *   content brief. Do not add a feature, number or price without checking it
 *   against bitwill.com and the brief first. The wording of `bitwill`, and of
 *   every BitWill line elsewhere in this file, is the approved wording.
 * - Statements about BitWill use "designed to" on purpose. They describe a
 *   design, not a guarantee, and they are attributed to BitWill.
 * - Legal statements are general on purpose. Do not sharpen "some
 *   jurisdictions" into a named place, and never predict how a court would
 *   rule. Open legal questions are new questions no court has had to answer.
 *   Never "yet" about a revived person: it would imply that one will exist.
 * - Wherever the copy says the reserve goes to heirs or charity, it states
 *   the condition ("if revival never becomes possible", "a fallback"), so the
 *   two futures never contradict each other.
 * - "Return" and "revival" are always conditional: "if you return", "in case
 *   you return", "if revival becomes possible", "you would return". Never
 *   "when you return" or "your return", and never "will" about either.
 * - The keys line appears twice on this page, word for word: in the BitWill
 *   principles and in the questions. Do not add it anywhere else here.
 * - This page does not restate the experimental status. The site footer
 *   carries it.
 * - What each membership includes is read from membership.ts:
 *   `byMembership.rows` names rows of `membership.comparison`, so the two
 *   pages never disagree. Prices stay on /membership, beside their terms.
 * - /questions shows the questions in `faq` by their exact wording. Change a
 *   question only together with that page; answers can change freely.
 * - Sources are listed in order of first citation on the page, so the marks
 *   number in reading order. Source links were checked on 2026-11-28, and
 *   each cited claim was confirmed against its source on 2026-12-13.
 */
export const legacy: LegacyContent = {
  intro: {
    title: "An estate plan written for two futures",
    lede: "A Cryspar legacy plan has two jobs, in this order. First, it provides for the people you love: your will, your Bitcoin and your wishes, arranged with your own counsel and BitWill. Then, as far as the law allows, it can keep something waiting in case you return.",
  },

  futures: {
    title: "In either future, your family is provided for",
    lede: "Your plan is written for both futures at once, so the people you love do not wait to learn which one comes.",
    cases: [
      {
        title: "If revival never becomes possible",
        body: "The people you love are provided for from the start. Your will takes effect at legal death, and your Bitcoin plan runs once its conditions are met. Your estate passes as you chose, and any revival reserve goes to the heirs or charities you named, under the fallback clause your counsel drafts.",
        sourceIds: [],
      },
      {
        title: "If revival becomes possible",
        body: "A good plan assumes that what passed to your heirs stays with them. A revival reserve keeps something waiting for you, drafted by your counsel to leave a future court the clearest instructions you can. You would return to a legal system meeting a new question: who you are, and what you own.",
        sourceIds: ["falconer-2024"],
      },
    ],
    note: "A will alone provides for the first future. Only an arrangement made in life, with your consent, a team on standby and your documents in place, keeps the second open.",
    link: { href: "/the-choice", label: "See how to weigh the two futures" },
  },

  continuity: {
    title: "Why your plan has two parts",
    lede: "What you put in place now is for the people you love. What you keep open is for you. The law has long handled the first; the second is new legal ground, so each takes its own form.",
    now: {
      title: "What you put in place now",
      items: [
        "Your will and directives, drafted by your own counsel",
        "Your Bitcoin, passed on through a BitWill plan designed so that no one takes custody",
        "Your wishes, in writing, so your family hears your choice from you",
        "Letters to the people you love, in your own words",
      ],
    },
    open: {
      title: "What you keep open",
      items: [
        "Preservation at −196 °C, and long-term care",
        "A revival reserve designed with your counsel, with a fallback to heirs or charity",
        "A letter to yourself, in case you read it one day",
      ],
    },
  },

  premise: [
    {
      text: "At legal death, the law treats you as it treats anyone who has died. Your will takes effect and your property passes to the people you chose. Accounts in your sole name are usually held, then paid out under your will or beneficiary designations. Bitcoin you hold yourself is different: it moves only when your keys sign for it. It may pass to your heirs on paper, but it reaches them only if your plan provides the way.",
      sourceIds: ["falconer-2024", "mullock-2023", "nakamoto-2008"],
    },
    {
      text: "Keeping something for yourself is newer ground. In case you return, your plan can set assets aside to wait, in a form meant to last for decades. No court has had to decide what a revived person owns, or whether they are legally the person who died, so good planning works within that open question, with your own counsel.",
      sourceIds: ["falconer-2024", "bearup-2024"],
    },
  ],

  instrumentsHeading: {
    title: "Four parts, each with one clear keeper",
    lede: "The people you love know who to ask about each part, and no one is asked to hold more than they should.",
  },

  instruments: [
    {
      id: "will-and-directives",
      name: "Will and directives",
      provider: "counsel",
      summary:
        "Your will provides for the people you love. Your own lawyers draft it under the law that applies to you, with your advance directive, healthcare proxy and written preservation wishes. Cryspar coordinates with them and will keep copies in your member portal once it opens.",
      points: [
        "Your will names the person who carries it out",
        "Your directive and healthcare proxy apply while you are alive but cannot decide for yourself",
        "Written wishes alone may not bind, so counsel confirms who has legal authority over your remains",
        "Your wishes, in writing, let your family hear your choice in your own words",
      ],
      sourceIds: ["mullock-2023"],
    },
    {
      id: "bitcoin-inheritance",
      name: "Bitcoin inheritance",
      provider: "bitwill",
      summary:
        "BitWill’s Inheritance Protocol is designed to pass Bitcoin to the people you choose without anyone taking custody. You sign the transactions in advance on your own device. They run only when inactivity conditions you set are met.",
      points: [
        "Pre-signed transactions are encrypted, split and distributed across independent infrastructure",
        "You set the conditions: inactivity windows, check-in cadence and multi-party confirmation",
        "BitWill says heirs need no technical knowledge, and its team guides them",
        "You can change beneficiaries later in a guided re-signing session",
      ],
      sourceIds: ["bitwill-2026"],
    },
    {
      id: "revival-reserve",
      name: "Revival reserve",
      provider: "counsel",
      summary:
        "Assets set aside for you, in case you return, typically in a long-duration trust drafted by your counsel. No court has had to rule on a revived person’s claim, so counsel builds in a fallback to heirs or charity. Meridian and Continuum include its design.",
      points: [
        "Some jurisdictions, including several US states, let a trust run for centuries or without limit",
        "People who chose cryopreservation have already set up such trusts",
        "Counsel plans for who would confirm a revival, and whether the law would recognize you",
        "Holding Bitcoin in the reserve is a design question for your counsel",
      ],
      sourceIds: ["bearup-2024", "friedman-2023", "sdcl-43-5-8", "schilling-2024"],
    },
    {
      id: "key-and-document-continuity",
      name: "Key and document continuity",
      // Two keepers, named in the points. "bitwill" renders as "With BitWill",
      // which reads as joint delivery; "cryspar" would label key recovery as
      // Cryspar's, and Cryspar never touches keys.
      provider: "shared",
      summary:
        "Two safeguards that keep what matters within reach. BitWill’s Key Assure addresses lost access to Bitcoin without any party holding a complete key. Cryspar’s member portal will keep copies of your documents where the right people can find them.",
      points: [
        "Key Assure, from BitWill: designed to rebuild lost access from distributed fragments",
        "Document vault, from Cryspar: copies of your will, directives and written wishes",
        "Signed originals stay with your counsel and your trustees",
        "Your annual review brings your documents up to date as your life changes",
      ],
      sourceIds: ["bitwill-2026"],
    },
  ],

  companies: {
    title: "If Cryspar or BitWill no longer exists",
    body: "Your Bitcoin plan is designed not to depend on either company: BitWill builds it to execute even if BitWill shuts down, and the Cryspar portal holds nothing it needs. Your will and trusts rest with your own lawyers and trustees. Your membership agreement sets out what happens to your preservation, and we walk you through it before you sign.",
    sourceIds: ["bitwill-2026"],
  },

  byMembership: {
    title: "What each membership puts in place",
    lede: "Every membership coordinates your will and directives with your counsel. Meridian adds a BitWill inheritance plan and a revival reserve. Continuum arranges both for each person it covers, in one arrangement for your family or household.",
    rows: ["Will and directives", "BitWill inheritance plan", "Revival reserve"],
    links: [
      { href: "/the-choice#examples", label: "See example plans" },
      { href: "/membership", label: "Compare the three memberships in full" },
    ],
  },

  bitwill: {
    title: "Bitcoin inheritance, delivered with BitWill",
    lede: "BitWill, Cryspar’s partner, has provided non-custodial Bitcoin inheritance since 2018 and delivers this part of the legacy service. The design below is as BitWill describes it, and BitWill briefs your lawyers and estate planners directly, so they can put their own questions.",
    sourceIds: ["bitwill-2026"],
    principles: [
      {
        title: "Non-custodial by design",
        body: "You create and sign the transactions on your own device, and BitWill cannot move your coins. Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them.",
      },
      {
        title: "Your holdings stay private",
        body: "BitWill cannot see your balances. It holds encrypted instructions that it cannot read, and these are split and distributed across independent infrastructure. The Cryspar portal shows only the status of your plan.",
      },
      {
        title: "Designed not to depend on either company",
        body: "BitWill designs each plan to execute even if BitWill itself shuts down, and provides fallback documentation at setup. Nor does the plan rely on Cryspar: nothing it needs is kept in the Cryspar portal. Your counsel can review the fallback with you.",
      },
    ],
    steps: [
      {
        title: "Private introduction",
        body: "Cryspar introduces you to BitWill, and you begin with a private, one-to-one consultation. BitWill’s pricing is a setup fee and an annual maintenance fee; what your membership covers depends on your package.",
      },
      {
        title: "Plan design",
        body: "With BitWill and your counsel, you decide who receives what and on which conditions: inactivity windows, check-in cadence and who must confirm. BitWill supplies wording your lawyers can adapt for trust documents. Your counsel checks that the plan and your will agree.",
      },
      {
        title: "Signing on your own device",
        body: "You create and sign the transactions yourself, on your own device. They are then encrypted, split and distributed across independent infrastructure, and BitWill provides fallback documentation at this stage.",
      },
      {
        title: "Regular review",
        body: "Review the plan with your counsel regularly, so it keeps pace with your life. If your wishes change, or your family grows, beneficiaries can be changed in a guided re-signing session.",
      },
    ],
  },

  letters: {
    title: "Some of what you leave is not property",
    body: "A will passes on what you own. A letter passes on who you are. Write to the people you love, or to yourself, in case you read it one day.",
    action: "Write a letter in the portal preview",
    note: "The preview uses sample data, and what you write is saved only in this browser.",
    family: {
      text: "Tell them in person, too. Your wishes are easier to hear from you than to find in a document.",
      link: { href: "/families#talking", label: "How to start the conversation with your family" },
    },
  },

  questions: {
    title: "Questions your family and your lawyer will ask",
    link: { href: "/questions", label: "Read every question, grouped by topic" },
  },

  faq: [
    {
      q: "Am I legally dead while I am preserved?",
      a: "Yes. In law, a preserved person has died: your will takes effect and your estate passes to your heirs. We know of no legal system that treats a preserved person as alive, so a good plan starts there. It provides for the people you love now and sets aside, in a form meant to last, anything you want kept waiting for you.",
      sourceIds: ["mullock-2023"],
    },
    {
      q: "What will my family have to do?",
      a: "For your estate, the same as any family: the executor named in your will carries it out. For your Bitcoin, BitWill says heirs need no technical knowledge, and its team guides them. Copies of your will, directives and written wishes will be kept in your member portal once it opens, and the signed originals stay with your counsel and trustees.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "Can my family contest this?",
      a: "They can, as with any will. Relatives may challenge it, and in many countries the law limits how far you can disinherit a child or a spouse. Families have also gone to court over cryopreservation itself. Your counsel advises on what local law allows. The usual safeguards are clear documents, signed while your capacity is not in doubt, and a family that already knows your wishes, from you.",
      sourceIds: ["re-js-2016"],
    },
    {
      q: "Can a trust hold assets for me in case I am revived?",
      a: "A trust can hold them. Some jurisdictions, including several US states, allow trusts that last for centuries or without limit, and people who chose cryopreservation have already set them up. No court has had to decide a revived person’s claim, so your counsel plans for who would confirm a revival and drafts a fallback to heirs or charity.",
      sourceIds: ["bearup-2024", "friedman-2023", "sdcl-43-5-8", "schilling-2024"],
    },
    {
      q: "Could Bitcoin be kept waiting for a possible revival?",
      a: "Possibly, and it is a design question for your counsel; BitWill can brief them. BitWill’s Inheritance Protocol is built to pass Bitcoin to heirs, so a reserve needs its own design. Bitcoin’s rules support time-locked spending, where coins cannot move before a set time. A time lock delays spending: a working key or a pre-signed transaction must still exist when it expires, and it is the trust, not the lock, that addresses the legal questions.",
      sourceIds: ["todd-2014"],
    },
    {
      q: "Does Cryspar or BitWill ever hold my Bitcoin or my keys?",
      a: "No. BitWill is non-custodial: it cannot see your balances or move your coins. Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them. If anyone asks in either company’s name, do not answer. Paying a membership fee in Bitcoin is different: that is a payment, not custody.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "Can I change my plan later?",
      a: "Yes. While you are able to decide for yourself, your will and directives are yours to change, with your counsel. You can change your BitWill beneficiaries in a guided re-signing session. How far a trust can be changed depends on how your counsel drafts it. Your annual review is a natural time to bring everything up to date.",
      sourceIds: ["bitwill-2026"],
    },
    {
      q: "What if the law changes?",
      a: "Expect it to, and plan for it. Trust law, tax law and even Bitcoin’s software may all change over the decades a plan is meant to last. Your counsel can build in ways to adapt, such as naming who may replace a trustee or update the arrangements. Review the plan regularly, so it changes as the law does.",
    },
    {
      q: "What does my own lawyer do?",
      a: "Everything that is legal or tax advice. Your lawyers draft your will, directives and any trust, advise on which law should govern them, and check that your Bitcoin plan agrees with your will and with any inheritance rules that bind you. BitWill briefs them on how the protocol works and supplies wording they can adapt. Cryspar coordinates and keeps copies. Neither company advises you on law or tax.",
    },
    {
      q: "What about assets that are not Bitcoin?",
      a: "They follow the usual route. Property, companies, securities and other digital assets are dealt with by your will and by any trusts your counsel sets up; BitWill’s Inheritance Protocol is built for Bitcoin. Make sure your counsel knows about every asset that depends on a password, key or device only you control, so each one has a way to reach the people you love.",
    },
  ],

  disclosure:
    "This page is general information, not legal, tax or financial advice, and it promises no legal or tax outcome. Laws differ by country and change over time; your own counsel drafts and advises. BitWill is Cryspar’s partner, and what membership includes depends on your package.",

  closing: {
    title: "Provide for them first. Keep the question open.",
    body: "One private conversation, with no obligation. Bring your counsel, your family and every question you have.",
    action: "Request a private consultation",
    secondary: { href: "/families", label: "Read what it means for your family" },
  },

  sources: [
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
      id: "nakamoto-2008",
      authors: "Nakamoto S",
      year: 2008,
      title: "Bitcoin: a peer-to-peer electronic cash system",
      venue: "bitcoin.org",
      url: "https://bitcoin.org/bitcoin.pdf",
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
      id: "bitwill-2026",
      authors: "BitWill",
      year: 2026,
      title: "Non-custodial Bitcoin inheritance",
      venue: "bitwill.com, the provider’s own description of its service",
      url: "https://bitwill.com/",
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
      id: "schilling-2024",
      authors: "Schilling E",
      year: 2024,
      title: "Rich people freeze themselves, and fortunes, for future revival",
      venue: "Bloomberg Law, July 9, 2024",
      url: "https://news.bloomberglaw.com/business-and-practice/rich-people-freeze-themselves-and-fortunes-for-future-revival",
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
      id: "todd-2014",
      authors: "Todd P",
      year: 2014,
      title: "BIP 65: OP_CHECKLOCKTIMEVERIFY",
      venue: "Bitcoin Improvement Proposals",
      url: "https://github.com/bitcoin/bips/blob/master/bip-0065.mediawiki",
    },
  ],
};
