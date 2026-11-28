import type { LegacyContent } from "./types";

/**
 * Legacy page: wills, directives and asset continuity, with BitWill.
 *
 * Notes for whoever edits this file:
 * - Every statement about BitWill is limited to the facts approved in the
 *   content brief. Do not add a feature, number or price without checking it
 *   against bitwill.com and the brief first.
 * - Statements about BitWill use "designed to" on purpose. They describe a
 *   design, not a guarantee, and they are attributed to BitWill.
 * - Legal statements are general and hedged on purpose. Do not sharpen
 *   "some jurisdictions" into a named place, or "untested" into a prediction.
 * - Source links were checked on 2026-11-28.
 */
export const legacy: LegacyContent = {
  intro: {
    title: "Plan for every outcome",
    lede: "Cryopreservation begins only after legal death, and no one knows whether revival will ever be possible. So your legacy has to work either way. It must provide for the people you leave now and, as far as the law allows, keep something waiting for the person who might one day return.",
  },

  premise: [
    "Preservation can begin only after you have been declared legally dead. From that moment the law treats you as it treats anyone who has died. Your will takes effect. Your estate is settled and your property passes to others. Sole-name accounts are usually frozen, then paid out under your will or beneficiary designations. Bitcoin held under keys that only you can use may pass to your heirs on paper, but without the keys nobody can move it.",
    "If you hope to return, you therefore need one plan that does two things. It provides for the people you leave, now, as any estate plan does. And it sets something aside to wait, in a form meant to last for decades. Here the law runs out. Nobody has ever been revived, so no court has had to decide what a revived person owns, or whether they are legally the person who died.",
  ],

  instruments: [
    {
      id: "will-and-directives",
      name: "Will and directives",
      provider: "counsel",
      summary:
        "Your own lawyers draft your will, advance healthcare directive, healthcare proxy and written preservation wishes under the law that applies to you. Cryspar coordinates with them and will keep copies in your member portal once it opens.",
      points: [
        "Your will provides for your heirs and names who carries it out",
        "Your directive and healthcare proxy apply while you are alive but cannot decide for yourself",
        "Counsel confirms who has legal authority over your remains; written wishes alone may not bind",
        "Copies will sit in your member portal once it opens",
      ],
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
    },
    {
      id: "revival-reserve",
      name: "Revival reserve",
      provider: "counsel",
      summary:
        "Assets set aside in case you are ever revived, typically in a long-duration trust drafted by your counsel, with a fallback to heirs or charity. Whether a revived person could claim it has never been tested.",
      points: [
        "Some jurisdictions, including several US states, let a trust run for centuries or without limit",
        "Members of cryonics organizations have set up such trusts; nobody has been revived to claim one",
        "Open questions: who decides revival has happened, and whether you are legally the same person",
        "Whether Bitcoin can wait in the reserve is an open question for your counsel",
      ],
    },
    {
      id: "key-and-document-continuity",
      name: "Key and document continuity",
      // Two keepers, named in the points. "bitwill" renders as "With BitWill",
      // which reads as joint delivery; "cryspar" would label key recovery as
      // Cryspar's, and Cryspar never touches keys.
      provider: "shared",
      summary:
        "Two separate safeguards against things going missing. BitWill’s Key Assure addresses lost access to Bitcoin without any party holding a complete key. Cryspar’s member portal keeps your documents where the right people can find them.",
      points: [
        "Key Assure, from BitWill: designed to rebuild lost access from distributed fragments",
        "Document vault, from Cryspar: copies of your will, directives and written wishes",
        "The portal shows plan status only; it never holds keys or transaction data",
        "Cryspar never asks for your keys or seed phrase (a wallet’s backup words); BitWill never holds them",
      ],
    },
  ],

  bitwill: {
    title: "Bitcoin inheritance, delivered with BitWill",
    lede: "BitWill, Cryspar’s partner, has provided non-custodial Bitcoin inheritance since 2018 and delivers this part of the legacy service. The design below is as BitWill describes it, and BitWill briefs your lawyers and estate planners directly, so they can put their own questions.",
    principles: [
      {
        title: "No keys held",
        body: "You create and sign the transactions on your own device, and your keys stay with you. BitWill never holds them and cannot move your coins. Cryspar will never ask for your keys or seed phrase.",
      },
      {
        title: "No view of your holdings",
        body: "BitWill cannot see your balances. It holds encrypted instructions that it cannot read, and these are split and distributed across independent infrastructure. The Cryspar portal shows only the status of your plan.",
      },
      {
        title: "Designed not to depend on either company",
        body: "BitWill designs each plan to execute even if BitWill itself shuts down, and provides fallback documentation at setup. The plan does not rely on Cryspar either: the portal holds no keys and no transaction data. Ask your counsel to review the fallback.",
      },
    ],
    steps: [
      {
        title: "Private introduction",
        body: "Cryspar introduces you to BitWill, and you begin with a private, one-to-one consultation. BitWill’s pricing is a setup fee and an annual maintenance fee; what your membership covers depends on your package. Cryspar will not ask for your keys, now or later, and BitWill does not hold them.",
      },
      {
        title: "Plan design",
        body: "With BitWill and your counsel, you decide who receives what and on which conditions: inactivity windows, check-in cadence and who must confirm. BitWill supplies wording your lawyers can adapt for trust documents. Your counsel checks that the plan and your will agree.",
      },
      {
        title: "Signing on your own device",
        body: "You create and sign the transactions yourself, on your own device. They are then encrypted, split and distributed across independent infrastructure. Your keys stay with you throughout, and BitWill provides fallback documentation at this stage.",
      },
      {
        title: "Regular review",
        body: "Review the plan with your counsel regularly. If your wishes change, beneficiaries can be changed in a guided re-signing session. The Cryspar portal shows the plan’s status only. It never holds keys or transaction data.",
      },
    ],
  },

  outcomes: [
    {
      title: "If you are never revived",
      body: "Plan for this outcome first. It may be the only one. Your will takes effect at legal death and your Bitcoin plan runs once its conditions are met, so provision for your heirs does not wait on revival. The revival reserve then follows its fallback clause, which directs what remains to the heirs or charities you named.",
    },
    {
      title: "If you are revived",
      body: "Nobody can say this will happen. If it did, you would return to a legal system that has never had to decide who you are or what you own. Assume that what passed to your heirs stays with them. The revival reserve is the attempt to have something waiting; whether a court would honor it is untested.",
    },
    {
      title: "If Cryspar or BitWill no longer exists",
      body: "Your Bitcoin plan is designed not to depend on either company. BitWill builds it to execute even if BitWill shuts down, with fallback documentation provided at setup, and the Cryspar portal holds nothing the plan needs. Your will and trusts rest with your own lawyers and trustees. Your preservation itself is a separate question to raise with Cryspar.",
    },
  ],

  faq: [
    {
      q: "Am I legally dead while I am preserved?",
      a: "Yes. Preservation can begin only after you have been declared legally dead, and the law then treats you as dead: your will takes effect and your estate passes to others. No one has ever been revived, and we know of no legal system that treats a preserved person as alive. Your plan has to start from that fact.",
    },
    {
      q: "Can a trust hold assets for me in case I am revived?",
      a: "A trust can hold them; whether you could ever claim them is untested. Some jurisdictions, including several US states, allow trusts that last for centuries or without limit, and members of cryonics organizations have set up such trusts. Nobody has been revived to claim one. Open questions include who decides that revival has happened, and whether the law would treat you as the same person. Your counsel drafts a fallback to heirs or charity.",
    },
    {
      q: "Could Bitcoin be kept waiting for a possible revival?",
      a: "Possibly, but there is no standard answer, and BitWill’s Inheritance Protocol is built to pass Bitcoin to heirs. If you want Bitcoin in a revival reserve, raise it with your counsel; BitWill can brief them. Bitcoin’s own rules do support time-locked spending, where coins cannot move before a set time. A time lock only delays spending: when it expires, a working key or a transaction signed in advance must still exist, and it settles none of the legal questions.",
    },
    {
      q: "Does Cryspar or BitWill ever hold my Bitcoin or my keys?",
      a: "No. BitWill is non-custodial: it never holds your keys, cannot see your balances and cannot move your coins. The Cryspar portal shows plan status only and holds no keys or transaction data. Cryspar will never ask for your keys or seed phrase. If someone asks in either company’s name, do not answer. Paying a membership fee in Bitcoin is different: that is a payment, not custody.",
    },
    {
      q: "What if the law changes?",
      a: "Expect it to. A plan meant to last for decades cannot assume that trust law, tax law or even Bitcoin’s software will stay as it is today. Your counsel can build in ways to adapt, such as naming who may replace a trustee or update the arrangements, and the plan should be reviewed regularly while you are alive. Nobody can promise how a future court or legislature will treat documents signed today.",
    },
    {
      q: "Can my family contest this?",
      a: "Yes, and no document can rule that out. Relatives can challenge a will, and in many countries the law limits how far you can disinherit a child or a spouse. Families have also gone to court over cryopreservation itself. Clear documents, signed while your capacity is not in doubt, and relatives who already know your wishes are the usual safeguards. Your counsel advises on what local law allows.",
    },
    {
      q: "What does my own lawyer do?",
      a: "Everything that is legal or tax advice. Your lawyers draft your will, directives and any trust, advise on which law should govern them, and check that your Bitcoin plan agrees with your will and with any inheritance rules that bind you. BitWill briefs them on how the protocol works and supplies wording they can adapt. Cryspar coordinates and keeps copies. Neither company advises you on law or tax.",
    },
    {
      q: "What about assets that are not Bitcoin?",
      a: "They follow the usual route. Property, companies, securities and other digital assets are dealt with by your will and by any trusts your counsel sets up; BitWill’s Inheritance Protocol is built for Bitcoin. Make sure your counsel knows about every asset that depends on a password, key or device only you control. The same problem applies: what nobody can open, nobody can inherit in practice.",
    },
  ],

  disclosure:
    "This page is general information, not legal, tax or financial advice. It promises no legal or tax outcome. Human cryopreservation is experimental, and no one has ever been revived. Laws differ by country and change over time; your own counsel drafts and advises. BitWill is Cryspar’s partner. What membership includes depends on your package. Cryspar will never ask for your keys or seed phrase, and BitWill never holds them.",

  sources: [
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
      id: "re-js-2016",
      authors: "High Court of Justice, Family Division",
      year: 2016,
      title: "Re JS (Disposal of Body)",
      venue: "[2016] EWHC 2859 (Fam), Peter Jackson J, England and Wales",
      url: "https://caselaw.nationalarchives.gov.uk/ewhc/fam/2016/2859",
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
      id: "bearup-2024",
      authors: "Bearup GF",
      year: 2024,
      title: "Cryogenics and revival trusts – really?",
      venue: "Greenleaf Trust, March 6, 2024",
      url: "https://greenleaftrust.com/news/cryogenics-and-revival-trusts-really/",
    },
    {
      id: "todd-2014",
      authors: "Todd P",
      year: 2014,
      title: "BIP 65: OP_CHECKLOCKTIMEVERIFY",
      venue: "Bitcoin Improvement Proposals",
      url: "https://github.com/bitcoin/bips/blob/master/bip-0065.mediawiki",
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
      id: "bitwill-2026",
      authors: "BitWill",
      year: 2026,
      title: "Non-custodial Bitcoin inheritance",
      venue: "bitwill.com, the provider’s own description of its service",
      url: "https://bitwill.com/",
    },
  ],
};
