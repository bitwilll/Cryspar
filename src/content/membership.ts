import type { MembershipContent } from "./types";

/*
 * Membership: the three packages, payment, the joining journey and the FAQ.
 *
 * Status of the facts in this file:
 * - Tier names, prices and positioning are fixed. The inclusions are
 *   proposals the founder still has to confirm.
 * - Where an answer says the membership agreement sets something out, the
 *   real terms were not available to the writer. Those answers are
 *   placeholders for facts only the founder can supply.
 *
 * Fixed wording:
 * - `disclosure` (the terms beside the prices) and the answer to “Will this
 *   work?” are two of the site’s agreed statements of the experimental
 *   status, word for word. Keep them consistent with the footer, the
 *   consultation consent and /disclosures, and do not restate the status
 *   anywhere else in this file. In every answer, “yet” is only for
 *   milestones in the field, never for revival.
 *
 * Waiting for the founder, so not on the page yet:
 * - a “From the day you join” band listing new inclusions;
 * - one line offering plain help when time is short.
 *
 * `value` is not that band. It sorts what `tiers`, `comparison` and `journey`
 * already include into what a member has in life and what is kept for later,
 * and names the memberships each item belongs to. Add nothing to it that
 * those three do not already say.
 *
 * Fixed outside this file: the question texts. /questions finds these
 * answers by their exact `q`, so change a question only together with it.
 *
 * `home` numbers the six questions the home page shows, in order. The sources
 * use the same ids and details as the site’s other source lists. re-js-2016
 * is copied exactly from legacy.ts; on 2026-12-13 the judgment was checked
 * for the family answer’s claim: parents in dispute over their daughter’s
 * cryopreservation, decided in the High Court.
 */

export const membership: MembershipContent = {
  intro: {
    // No-break spaces keep each phrase whole, so the balanced heading can only break between them.
    title: "Your family provided for. The possibility kept open.",
    lede: "Membership is one arrangement, made in life. It puts a plan in place now for the people you love and keeps a team on standby for you. After legal death, it pays for whole-body cryopreservation at −196 °C and long-term care, and part of the fee funds gene-editing research.",
  },

  value: {
    title: "Membership begins in life, not after it",
    lede: "Part of what membership gives you is yours while you live: a plan for the people you love, and a team that knows your wishes. The rest is kept ready for later.",
    now: {
      heading: "Yours in life",
      items: [
        {
          title: "A plan for the people you love",
          body: "Your will and directives, coordinated with your own counsel. With Meridian, a BitWill inheritance plan is set up as part of membership; Continuum includes one for each person, and Horizon an introduction to BitWill.",
        },
        {
          title: "A team that knows your wishes",
          body: "Together we write your standby plan around your health, your home and your travel, and issue your medical alert details. Meridian adds a named care director, and Continuum a family liaison as well.",
        },
        {
          title: "Everything kept up to date",
          body: "Once a year we go through your standby plan, your contacts and your documents with you. Your member portal will keep copies of your documents once it opens, and the preview shows how.",
          link: { href: "/dashboard/documents", label: "See documents in the portal preview" },
        },
      ],
    },
    later: {
      heading: "Kept for later",
      items: [
        {
          title: "Standby, then preservation",
          body: "After legal death, your standby team can begin stabilization and cooling, then vitrification and cooling to −196 °C. Horizon’s standby covers your home region; Meridian’s and Continuum’s reach worldwide, with private medical transport.",
        },
        {
          title: "Long-term care at −196 °C",
          body: "Care in liquid nitrogen, with the monitoring and upkeep it needs. Because it may need to last for decades or longer, your membership agreement sets out how it is funded. Continuum adds a private vault bay.",
        },
        {
          title: "Something set aside, in case you return",
          body: "With Meridian and Continuum, a revival reserve is designed with your counsel: assets kept waiting for you, with a fallback to your heirs or chosen charities if revival does not come.",
        },
      ],
    },
    close:
      "If revival never becomes possible, your plan has still provided for the people you love, and your estate has passed as you chose. If it does become possible, that future was kept open for you.",
    link: { href: "/the-choice", label: "Read about making the choice" },
  },

  headings: {
    compare: {
      title: "The procedure is the same in all three",
      lede: "What changes from one membership to the next is how far standby reaches, how much support you have, and who is covered.",
      link: { href: "/the-choice#examples", label: "See which membership fits, in example plans" },
    },
    joining: {
      title: "How joining works",
      lede: "Taken at your pace, from a first conversation to your annual review. Nothing is signed until you and your counsel have read the agreement.",
      link: {
        href: "/how-it-works",
        label: "See the whole path, from first conversation to long-term care",
      },
    },
    voices: {
      title: "In their own words",
      lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
    },
    questions: {
      title: "Questions, answered plainly",
      lede: "The questions closest to membership, starting with the hardest one.",
      link: { href: "/questions", label: "Read every question, grouped by topic" },
    },
  },

  tiers: [
    {
      id: "horizon",
      name: "Horizon",
      priceUsd: 1000000,
      priceIsFrom: false,
      audience: "One person who lives mostly in one region",
      summary:
        "Whole-body cryopreservation and long-term care for one person, with standby and transport within your home region. We coordinate your will and directives with your counsel and introduce you to BitWill.",
      includes: [
        "Whole-body cryopreservation after legal death",
        "Long-term care in liquid nitrogen at −196 °C",
        "Standby and transport within your home region",
        "Private member portal",
        "Will and directives coordinated with your counsel",
        "An introduction to BitWill",
      ],
    },
    {
      id: "meridian",
      name: "Meridian",
      priceUsd: 2500000,
      priceIsFrom: false,
      audience: "One person who travels often or lives across borders",
      summary:
        "The preservation is the same as Horizon. What changes is reach: worldwide standby with private medical transport. You also have a named care director, a revival reserve designed with your counsel and a BitWill inheritance plan.",
      includes: [
        "Everything in Horizon",
        "Worldwide standby",
        "Private medical transport",
        "A named care director",
        "A revival reserve designed with your counsel",
        "A BitWill inheritance plan, set up as part of membership",
      ],
    },
    {
      id: "continuum",
      name: "Continuum",
      priceUsd: 5000000,
      priceIsFrom: true,
      audience: "A family or household making the arrangement together",
      summary:
        "For a family or household, arranged together and agreed privately. Each person covered receives everything in Meridian. The family also has a private vault bay, family legacy planning with a BitWill inheritance plan for each person, and a family liaison.",
      includes: [
        "Everything in Meridian for each person covered",
        "A private vault bay",
        "Family legacy planning, with a BitWill plan for each person",
        "A family liaison",
        "One arrangement for your family or household",
        "Terms and price agreed privately",
      ],
    },
  ],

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
        "Coordinated with your counsel",
        "Coordinated with your counsel",
        "Coordinated with your counsel",
      ],
    },
    {
      label: "BitWill inheritance plan",
      values: ["Introduction only", "Included", "Plan for each person"],
    },
    {
      label: "Revival reserve",
      values: ["—", "Designed with your counsel", "Designed with your counsel"],
    },
    {
      label: "Private vault bay",
      values: ["—", "—", "Included"],
    },
  ],

  payment: {
    title: "How payment works",
    paragraphs: [
      "Prices are in US dollars. You can pay by bank wire or in Bitcoin. We agree on the funding terms with you during onboarding and write them into your membership agreement. If you pay in Bitcoin, the amount is fixed at the exchange rate agreed on the settlement day, so you know the exact figure before you send it.",
      "We issue payment details to you privately during onboarding and confirm them with you directly before anything is sent. This website never publishes a payment address, so if details reach you any other way, check with us before you send anything. Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them.",
    ],
    methods: [
      {
        name: "Bank wire",
        detail:
          "In US dollars, to account details we issue privately during onboarding and confirm with you directly before anything is sent.",
      },
      {
        name: "Bitcoin",
        detail:
          "On-chain, to an address we issue privately during onboarding and confirm with you directly before you send. A confirmed Bitcoin payment cannot be reversed.",
      },
    ],
  },

  feeCovers: {
    title: "Where your fee goes",
    lede: "Four kinds of work: a team kept ready, care that may last for decades or longer, research that looks furthest ahead, and a plan for the people you love.",
    items: [
      {
        title: "Standby and the procedure",
        body: "The fee keeps a standby team prepared and pays for the procedure itself: stabilization, transport, vitrification and cooling to −196 °C. Timing matters most in this part, which is why standby reach differs between packages.",
      },
      {
        title: "Long-term care",
        body: "The fee pays for care in liquid nitrogen at −196 °C, the monitoring and upkeep it needs, and the people who do that work. Because care may need to last for decades or longer, the membership agreement sets out how it is funded.",
      },
      {
        title: "Gene-editing research",
        body: "Part of the fee funds Cryspar’s gene-editing research program, the part of membership that looks furthest ahead. It asks how human cells withstand cold and cryoprotectants, how to measure what survives rewarming, and what a member’s cells and genome could offer future medicine.",
      },
      {
        title: "Legacy planning",
        body: "The fee pays for coordinating your will and directives with your counsel. Depending on your package, it also covers a BitWill inheritance plan and the design of a revival reserve: provision for the people you love now, and something set aside in case you return.",
      },
    ],
  },

  journey: [
    {
      title: "Private consultation",
      window: "First conversation",
      body: "We begin with a private conversation about what membership is and how it works. We walk you through the membership agreement, including the questions this page leaves to it. Bring every question you have, and we answer plainly, from what is established to where the frontier is.",
    },
    {
      title: "Medical and legal review",
      window: "Before you sign",
      body: "Your health, where you live and where you travel shape what standby can do. So do the laws on death and on moving a body in each place. We review both with you, your physician and your counsel, and shape your standby plan around what we find.",
    },
    {
      title: "Agreement and funding",
      window: "On signing",
      body: "You sign the membership agreement once you and your counsel have read it. It sets out your package and the funding terms. We issue payment details to you privately and confirm them with you directly before anything is sent.",
    },
    {
      title: "Readiness",
      window: "Within the first months",
      body: "We prepare with you for whenever the day comes. We write your standby plan together, issue your medical alert details and set up your member portal when it opens. We coordinate your legacy documents with your counsel and, where your package includes it, with BitWill.",
    },
    {
      title: "Annual review",
      window: "Every year",
      body: "Lives change. People move, marry, change physicians and counsel, and change their minds. Once a year we go through your standby plan, your contacts and your documents with you, and bring them up to date.",
    },
  ],

  faq: [
    {
      topic: "science",
      home: 1,
      q: "Will this work?",
      a: "No one can promise it, and it is not possible with today’s medicine: no person has been revived after cryopreservation. Here is what has been shown. At −196 °C, biological change effectively stops. Animal kidneys have been vitrified, rewarmed and transplanted, and a 2026 preprint reports human-sized pig kidneys making urine after the same steps. Rewarming and repairing a whole body remain the frontier.",
      sourceIds: ["mazur-1984", "fahy-2009", "han-2023", "han-2026"],
    },
    {
      topic: "science",
      home: 2,
      q: "When does the procedure begin?",
      a: "Once legal death has been pronounced, by a physician or another person the law authorizes where you are. From that moment, the standby team can begin stabilization and cooling. A sudden death, a remote place or a required autopsy can delay that start, and time matters. Your standby plan exists to shorten any delay, which is why we review your health, home and travel with you in advance.",
    },
    {
      topic: "science",
      q: "Who would decide to attempt revival, and when?",
      a: "Since you could not decide for yourself at the time, the membership agreement sets out who would decide, and how. It names no date, and neither do we. We walk you through the decision process in the private consultation, before you sign.",
    },
    {
      topic: "membership",
      q: "Is this legal where I live?",
      a: "It depends on where you live. Because cryopreservation begins after legal death, the law that applies is mainly the law on human remains: who may take charge of a body, move it and keep it. Those rules differ between countries, and sometimes between states or provinces. A few places restrict the practice or its sale. Before you sign, the legal review covers where you live and travel, with your counsel.",
    },
    {
      topic: "membership",
      home: 4,
      q: "Can I change my mind?",
      a: "Yes. You make this arrangement in life, and while you are able to decide for yourself, your directives are yours to change or withdraw. What happens to fees you have already paid is a separate question. The membership agreement sets out how a membership ends and what follows. We go through those terms with you in the private consultation, before you sign.",
    },
    {
      topic: "membership",
      q: "What happens if Cryspar ceases to exist?",
      a: "The membership agreement sets out what happens to you, and to everyone in our care, if Cryspar cannot continue. We walk you through it in the private consultation. Your will and trusts rest with your own lawyers, and a BitWill inheritance plan is designed not to depend on either company. Few parts of the agreement matter more, so read it with your counsel before you sign.",
    },
    {
      topic: "money",
      home: 3,
      q: "Why does it cost what it costs?",
      a: "Because it pays for more than the procedure. The fee covers a standby team, the procedure, long-term care that may need to last for decades or longer, a research program and legacy planning. A higher package buys wider reach and more support, and the procedure is the same in all three. Cryopreservation alone is offered elsewhere for much less, and it is fair to compare.",
    },
    {
      topic: "money",
      q: "Can I pay in Bitcoin?",
      a: "Yes. You pay on-chain, and the amount is fixed at the exchange rate agreed on the settlement day. We issue the address privately during onboarding and confirm it with you directly before you send, never on this website. Your keys stay with you. In many countries, paying in Bitcoin is taxed as a sale, which is a question for your tax advisor.",
    },
    {
      topic: "money",
      q: "What happens to my assets?",
      a: "They pass as anyone’s would. In law, a cryopreserved person has died, so your estate follows your will and the law that applies to it. With Meridian and Continuum, a revival reserve also sets something aside, in case you return. How the law would treat a revived person is new legal ground, so your counsel designs the reserve with a fallback to your heirs or chosen charities.",
    },
    {
      topic: "family",
      home: 5,
      q: "Can my family join?",
      a: "Yes, and you can arrange it together. Family members can each hold Horizon or Meridian in their own name, and Continuum covers a family or household under one private arrangement. Each adult who is able to decide gives their own consent. For children, or for a relative who can no longer decide, the answer depends on the law and the circumstances. We go through it with you in the private consultation.",
    },
    {
      topic: "family",
      home: 6,
      q: "What should I tell my family?",
      a: "Tell them what you hope for and why, what has been shown and what is still the frontier, and what it means in practice: a standby team can begin its work once your death is pronounced, and there is no burial or cremation. Do it early, in your own words: it is easier to hear from you than to find in a document. You are welcome to bring them, and their questions, to the consultation.",
    },
    {
      topic: "family",
      q: "What if someone in my family objects?",
      a: "Hear it early, while you can answer it yourself. In many places, next of kin have a say over what happens to a body, and disputes with relatives have reached court, so an objection can delay a preservation. Two things help: telling your family yourself, and having your wishes in writing. Every package includes coordinating your will and directives with your counsel.",
      sourceIds: ["re-js-2016"],
    },
  ],

  disclosure:
    "Cryopreservation is an experimental procedure carried out after legal death, not a medical treatment. Revival is not possible with today’s medicine, and no membership can promise it. Membership pays for standby, preservation, long-term care, research and legacy planning, on the terms of your signed agreement. Nothing here is medical, legal, tax or financial advice.",

  sources: [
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
      authors: "Han Z, Namsrai B, Chimedtseren A, et al.",
      year: 2026,
      title:
        "Functional recovery of vitrified and nanowarmed human-scale pig kidneys",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.10.07.756990",
    },
    {
      id: "re-js-2016",
      authors: "High Court of Justice, Family Division",
      year: 2016,
      title: "Re JS (Disposal of Body)",
      venue: "[2016] EWHC 2859 (Fam), Peter Jackson J, England and Wales",
      url: "https://caselaw.nationalarchives.gov.uk/ewhc/fam/2016/2859",
    },
  ],
};
