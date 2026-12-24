import type { MembershipContent } from "./types";

/*
 * Membership: the three arrangements, what they share, what changes between
 * them, joining, paying and the questions.
 *
 * - Names, prices and inclusions are fixed. Add no promise, drop none, and
 *   sharpen none: every line about what a membership includes says what
 *   `comparison` says, or what a step of `joining` says.
 * - `disclosure` and the answer to “Will this work?” are agreed statements of
 *   the experimental status, word for word. Nothing else here restates it.
 * - /questions, the home page, /how-it-works and /the-choice find answers
 *   here by their exact `q`. Change a question only with all of them.
 * - /legacy finds three rows of `comparison` by their label.
 * - Where an answer says the agreement sets something out, only the founder
 *   can supply the terms themselves.
 * - The sources are shared, word for word, with the site’s other lists.
 *   bc-cifsa-14 and mullock-2023 were read on 2026-12-24: British Columbia
 *   forbids offering or selling cryonics “on the expectation of the
 *   resuscitation of human remains at a future time”; in France burial or
 *   cremation is mandatory.
 */

export const membership: MembershipContent = {
  intro: {
    title: "One standard of preservation. Three ways to arrange it.",
    lede: "Horizon stays close to home. Meridian goes where you go. Continuum takes in the family.",
  },

  tiers: [
    {
      id: "horizon",
      name: "Horizon",
      priceUsd: 1000000,
      priceIsFrom: false,
      audience: "One person who lives mostly in one region",
      apart: "Standby and transport within your home region",
    },
    {
      id: "meridian",
      name: "Meridian",
      priceUsd: 2500000,
      priceIsFrom: false,
      audience: "One person who travels often or lives across borders",
      apart: "Standby worldwide, with private medical transport",
    },
    {
      id: "continuum",
      name: "Continuum",
      priceUsd: 5000000,
      priceIsFrom: true,
      priceNote: "Price and terms agreed privately",
      audience: "A family or household making the arrangement together",
      apart: "Everything in Meridian for each person, and a private vault bay",
    },
  ],

  same: {
    title: "The cold is the same for everyone.",
    lede: "The same procedure after legal death, the same −196 °C, the same long-term care. None of that depends on what anyone paid.",
    feeHeading: "What every fee pays for",
    items: [
      {
        title: "A team on standby, and the procedure",
        body: "People kept ready, then stabilization, transport, vitrification of the whole body and cooling to −196 °C.",
      },
      {
        title: "Long-term care",
        body: "Liquid nitrogen, monitoring and upkeep, for what may be decades or longer. Your agreement sets out how that is funded.",
      },
      {
        title: "Research",
        // The word joiner keeps "gene-editing" whole: so short a line should not break at its hyphen.
        body: "Part of every fee funds our gene-\u2060editing research.",
      },
      {
        title: "Your plan, while you live",
        body: "A standby plan written with you, your will and directives coordinated with your lawyer, your member portal, and a review of it all once a year.",
      },
    ],
  },

  compare: {
    title: "What changes, line by line.",
    lede: "Time matters most at the very start. So the first thing a higher membership buys is reach, and the second is help.",
    sourceIds: ["best-2008"],
    link: { href: "/the-choice#examples", label: "See three example plans" },
  },

  comparison: [
    {
      label: "People covered",
      values: ["One person", "One person", "Family or household"],
    },
    {
      label: "Cryopreservation and long-term care",
      values: ["Included", "Included", "Included"],
    },
    {
      label: "Standby and medical transport",
      values: [
        "Within your home region",
        "Worldwide, with private transport",
        "Worldwide, with private transport",
      ],
    },
    {
      label: "Named care director",
      values: ["—", "Included", "Included, plus family liaison"],
    },
    {
      label: "Member portal",
      values: ["Included", "Included", "Included"],
    },
    {
      label: "Will and directives",
      values: [
        "Coordinated with your lawyer",
        "Coordinated with your lawyer",
        "Coordinated with your lawyer",
      ],
    },
    {
      label: "BitWill inheritance plan",
      values: ["Introduction only", "Included", "Plan for each person"],
    },
    {
      label: "Revival reserve",
      values: ["—", "Designed with your lawyer", "Designed with your lawyer"],
    },
    {
      label: "Private vault bay",
      values: ["—", "—", "Included"],
    },
  ],

  joining: {
    title: "Five steps, at your own pace.",
    lede: "Nothing is signed until you and your lawyer have read the agreement.",
    steps: [
      {
        title: "Private consultation",
        when: "First conversation",
        body: "What you want, what membership is and what the agreement says.",
      },
      {
        title: "Medical and legal review",
        when: "Before you sign",
        body: "With your physician and your lawyer, we look at your health, your travel and the law where you live.",
      },
      {
        title: "Agreement and funding",
        when: "On signing",
        body: "The agreement sets out your membership and how it is funded, on terms agreed with you.",
      },
      {
        title: "Readiness",
        when: "Within the first months",
        body: "We write your standby plan together, issue your medical alert details, and coordinate your legacy documents with your lawyer.",
      },
      {
        title: "Annual review",
        when: "Every year",
        body: "Once a year we go through your plan, contacts and documents with you, and bring them up to date.",
      },
    ],
    link: { href: "/how-it-works", label: "Everything that happens, in order" },
  },

  payment: {
    title: "In dollars, or in Bitcoin.",
    lede: "By bank wire or on-chain, on the funding terms written into your agreement.",
    rate: "What you pay is fixed at the rate agreed on the day you settle, so you know the exact figure before you send it.",
    rulesHeading: "Before you send anything",
    rules: [
      {
        title: "Payment details come to you privately.",
        body: "We issue them, and we confirm them with you directly.",
      },
      {
        title: "No payment address ever appears on this website.",
        body: "If one reaches you any other way, check with us first, through this website.",
      },
      {
        title: "Your keys stay with you.",
        body: "Nobody at Cryspar will ask for them, or for a seed phrase.",
      },
      {
        title: "A confirmed Bitcoin payment cannot be reversed.",
        body: "So take your time.",
      },
    ],
  },

  questions: {
    title: "What to ask before you sign.",
    ask: [
      "Why does it cost what it costs?",
      "What happens if Cryspar ceases to exist?",
      "Can I change my mind?",
      "Is this legal where I live?",
      "What happens to my assets?",
      "Can my family join?",
    ],
    link: { href: "/questions", label: "Read every question" },
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    // Breaks between the sentences.
    title: "Bring your\u00a0lawyer. We\u00a0would.",
    body: "Ask what the agreement says about anything that worries you. The conversation commits you to nothing.",
  },

  faq: [
    {
      topic: "science",
      q: "Will this work?",
      a: "No one can promise it, and it is not possible with today’s medicine: no person has been revived after cryopreservation. Here is what has been shown. At −196 °C, biological change effectively stops. Animal kidneys have been vitrified, rewarmed and transplanted, and a 2026 preprint reports human-sized pig kidneys making urine after the same steps. Rewarming and repairing a whole body remain the frontier.",
      sourceIds: ["mazur-1984", "fahy-2009", "han-2023", "han-2026"],
    },
    {
      topic: "science",
      q: "When does the procedure begin?",
      a: "Once legal death has been pronounced, by a physician or whoever the law authorizes where you are. A sudden death, a remote place or an autopsy can delay the start, and time matters, so we go through your health, home and travel with you in advance.",
    },
    {
      topic: "science",
      q: "Who would decide to attempt revival, and when?",
      a: "You could not decide for yourself at the time, so the membership agreement sets out who would, and how. It names no date, and neither do we. We go through it with you before you sign.",
    },
    {
      topic: "membership",
      q: "Is this legal where I live?",
      a: "It depends on the place. What applies is mainly the law on a body after death: who may take charge of it, move it and keep it. France requires burial or cremation. British Columbia, in Canada, forbids selling cryopreservation on the expectation of revival. Before you sign, the legal review covers where you live and travel.",
      sourceIds: ["mullock-2023", "bc-cifsa-14"],
    },
    {
      topic: "membership",
      q: "Can I change my mind?",
      a: "Yes. While you are able to decide for yourself, your directives are yours to change or withdraw. Fees you have already paid are a separate question: the agreement sets out how a membership ends, and we go through those terms with you before you sign.",
    },
    {
      topic: "membership",
      q: "What happens if Cryspar ceases to exist?",
      a: "The membership agreement sets out what happens to you, and to everyone in our care, if Cryspar cannot continue. Read that part closely with your lawyer: few matter more. Your will and trusts rest with your own lawyers, and a BitWill plan is designed not to depend on either company.",
    },
    {
      topic: "money",
      q: "Why does it cost what it costs?",
      a: "Because it pays for more than the procedure: a team on standby, care that may need to last for decades or longer, research, and your legacy plan. A higher membership buys wider reach and more help. Cryopreservation alone is offered elsewhere for much less, and it is fair to compare.",
      sourceIds: ["gwynne-2017"],
    },
    {
      topic: "money",
      q: "Can I pay in Bitcoin?",
      a: "Yes, on-chain. The amount is fixed at the rate agreed on the day you settle. We give you the address privately and confirm it with you directly, never on this website. Paying in Bitcoin may be taxed as a sale where you live, so ask your tax adviser first.",
      sourceIds: ["irs-2026", "hmrc-2026"],
    },
    {
      topic: "money",
      q: "What happens to my assets?",
      a: "They pass as anyone’s would: in law, a cryopreserved person has died, so your estate follows your will. With Meridian and Continuum, you can also set something aside in a revival reserve, in case you return. The law on that is new ground, so the reserve has a fallback: your heirs, or charities you choose.",
    },
    {
      topic: "family",
      q: "Can my family join?",
      a: "Yes, together or one by one. Relatives can each hold Horizon or Meridian in their own name, or Continuum can cover a family or household in one private arrangement. Each adult gives their own consent. For a child, or a relative who can no longer decide, the answer depends on the law and the circumstances.",
    },
    {
      topic: "family",
      q: "What should I tell my family?",
      a: "What you hope for and why, what has been shown and what has not, and what would happen: a standby team begins its work once your death is pronounced, and there is no burial or cremation. Tell them early, in your own words. They are welcome at the consultation.",
    },
  ],

  disclosure:
    "Cryopreservation is an experimental procedure carried out after legal death, not a medical treatment. Revival is not possible with today’s medicine, and no membership can promise it. Membership pays for standby, preservation, long-term care, research and legacy planning, on the terms of your signed agreement. Nothing here is medical, legal, tax or financial advice.",

  sources: [
    {
      id: "best-2008",
      authors: "Best BP",
      year: 2008,
      title: "Scientific justification of cryonics practice",
      venue: "Rejuvenation Research 11(2):493–503",
      url: "https://doi.org/10.1089/rej.2008.0661",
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
      id: "bc-cifsa-14",
      authors: "Legislative Assembly of British Columbia",
      year: 2004,
      title: "Cremation, Interment and Funeral Services Act, section 14",
      venue: "Statutes of British Columbia 2004, chapter 35",
      url: "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/04035_01",
    },
    {
      id: "mazur-1984",
      authors: "Mazur P",
      year: 1984,
      title: "Freezing of living cells: mechanisms and implications",
      venue: "American Journal of Physiology – Cell Physiology 247(3):C125–C142",
      url: "https://doi.org/10.1152/ajpcell.1984.247.3.C125",
    },
    {
      id: "fahy-2009",
      authors: "Fahy GM, Wowk B, Pagotan R, et al.",
      year: 2009,
      title: "Physical and biological aspects of renal vitrification",
      venue: "Organogenesis 5(3):167–175",
      url: "https://doi.org/10.4161/org.5.3.9974",
    },
    {
      id: "han-2023",
      authors: "Han Z, Rao JS, Gangwar L, et al.",
      year: 2023,
      title:
        "Vitrification and nanowarming enable long-term organ cryopreservation and life-sustaining kidney transplantation in a rat model",
      venue: "Nature Communications 14:3407",
      url: "https://doi.org/10.1038/s41467-023-38824-8",
    },
    {
      id: "han-2026",
      authors: "Han Z, Namsrai BE, Chimedtseren A, et al.",
      year: 2026,
      title:
        "Functional recovery of vitrified and nanowarmed human-scale pig kidneys",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.10.07.756990",
    },
    {
      id: "gwynne-2017",
      authors: "Gwynne P",
      year: 2017,
      title: "Preserving bodies in a deep freeze: 50 years later",
      venue: "Inside Science, American Institute of Physics, January 12, 2017",
      url: "https://www.aip.org/inside-science/preserving-bodies-in-a-deep-freeze-50-years-later",
    },
    {
      id: "irs-2026",
      authors: "US Internal Revenue Service",
      year: 2026,
      title: "Frequently asked questions on digital asset transactions",
      venue: "IRS.gov, questions 62 and 63, reviewed June 29, 2026",
      url: "https://www.irs.gov/individuals/international-taxpayers/frequently-asked-questions-on-digital-asset-transactions",
    },
    {
      id: "hmrc-2026",
      authors: "HM Revenue & Customs",
      year: 2026,
      title: "Check if you need to pay tax when you sell cryptoassets",
      venue: "GOV.UK, updated October 5, 2026",
      url: "https://www.gov.uk/guidance/check-if-you-need-to-pay-tax-when-you-sell-cryptoassets",
    },
  ],
};
