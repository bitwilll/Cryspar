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
 */

export const membership: MembershipContent = {
  intro: {
    title: "Membership buys preservation, not a promise",
    lede: "Membership is an arrangement you make in life for care that begins after legal death. It pays for a team on standby, whole-body cryopreservation and long-term care in liquid nitrogen. It cannot pay for revival. No human has been revived after whole-body cryopreservation, and nobody knows whether anyone ever will be.",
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
      "This website never publishes a payment address. We issue payment details to you privately during onboarding and confirm them with you directly before anything is sent. If payment details ever reach you any other way, do not use them, and confirm with us before you send. Nobody at Cryspar will ever ask for your keys or a seed phrase, and BitWill never holds them.",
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
    title: "What the fee pays for",
    lede: "Four things: a team that stands ready, long-term care, research and the work of putting your affairs in order. None of them is a promise of revival.",
    items: [
      {
        title: "Standby and the procedure",
        body: "The fee keeps a standby team prepared to begin once legal death has been pronounced. It pays for stabilization, transport, vitrification and cooling to −196 °C. This part depends most on timing, which is why standby reach differs between packages.",
      },
      {
        title: "Long-term care",
        body: "The fee pays for storage in liquid nitrogen, the monitoring and upkeep it needs, and the people who do that work. Nobody can say how long care must last. The membership agreement sets out how long-term care is funded.",
      },
      {
        title: "Gene-editing research",
        body: "Part of the fee funds Cryspar’s gene-editing research program. It is research: it asks questions and may not answer them. Nobody can say whether its findings will ever bear on revival. You are funding the inquiry, not buying a result.",
      },
      {
        title: "Legacy planning",
        body: "The fee pays for coordinating your will and directives with your counsel. Depending on your package, it also covers a BitWill inheritance plan and the design of a revival reserve. BitWill is non-custodial: it never holds your keys.",
      },
    ],
  },

  journey: [
    {
      title: "Private consultation",
      window: "First conversation",
      body: "We begin with a private conversation about what membership is and what it is not. You ask what you need to ask. We walk you through the membership agreement, including the questions this page leaves to it. Where nobody knows the answer, we say so.",
    },
    {
      title: "Medical and legal review",
      window: "Before you sign",
      body: "Your health, where you live and where you travel shape what standby can do. So do the laws on death and on moving a body in each place. We review both with you, your physician and your counsel, and tell you what limits we find.",
    },
    {
      title: "Agreement and funding",
      window: "On signing",
      body: "You sign the membership agreement, which sets out your package and the funding terms. We issue payment details to you privately and confirm them with you directly before anything is sent. Nobody at Cryspar will ever ask for your keys or a seed phrase, and BitWill never holds them.",
    },
    {
      title: "Readiness",
      window: "Within the first months",
      body: "We prepare for a day nobody can schedule. We write your standby plan with you, issue your medical alert details and set up your member portal when it opens. We coordinate your legacy documents with your counsel and, where your package includes it, with BitWill.",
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
      q: "Will this work?",
      a: "Nobody knows. No human and no other mammal has been revived after whole-body cryopreservation, and no method for doing so exists. Preservation causes damage that cannot be repaired today. What is established is narrower: at −196 °C, biological activity effectively stops, so decay is halted for practical purposes. Whether that is enough to bring a person back is an open question. Revival may never be possible. We will not tell you otherwise.",
    },
    {
      topic: "science",
      q: "When does the procedure begin?",
      a: "Only after legal death has been pronounced, by a physician or another person the law authorizes where you are. Nothing begins before that. Once it has happened, the standby team can begin stabilization and cooling. A sudden death, a death in a remote place or a required autopsy can delay that start, and delay harms preservation. Your standby plan is there to reduce that risk. It cannot remove it.",
    },
    {
      topic: "science",
      q: "Who will decide to attempt revival, and when?",
      a: "Not you, and nobody can say when. No method of revival exists, and one may never exist, so membership cannot promise an attempt. Because you could not decide for yourself at the time, who decides for you matters. The membership agreement sets out how that decision would be made and by whom. We walk you through it in the private consultation.",
    },
    {
      topic: "membership",
      q: "Is this legal where I live?",
      a: "It depends on where you live. Because cryopreservation begins after legal death, the law that applies is mainly the law on human remains: who may take charge of a body, move it and keep it. Those rules differ between countries, and sometimes between states or provinces. A few places restrict the practice or its sale. Before you sign, the legal review covers where you live and travel, with your counsel.",
    },
    {
      topic: "membership",
      q: "Can I change my mind?",
      a: "Yes. You make this arrangement in life, and while you are able to decide for yourself, your directives are yours to change or withdraw. What happens to fees you have already paid is a separate question. The membership agreement sets out how a membership ends and what follows. We go through those terms with you in the private consultation, before you sign.",
    },
    {
      topic: "membership",
      q: "What happens if Cryspar ceases to exist?",
      a: "The membership agreement sets out what happens to you, and to everyone in our care, if Cryspar cannot continue. We walk you through it in the private consultation. No company can promise to last as long as this care may need to, and we do not. Few parts of the agreement matter more, so read it with your counsel before you sign.",
    },
    {
      topic: "money",
      q: "Why does it cost what it costs?",
      a: "Because it pays for more than the procedure. The fee covers a standby team, the procedure itself, long-term care for a length of time nobody can predict, a research program and legacy planning. Cryopreservation alone is offered elsewhere for much less, and it is fair to compare. A higher package buys wider reach and more support, not a better procedure. Nobody can tell you it improves the odds.",
    },
    {
      topic: "money",
      q: "Can I pay in Bitcoin?",
      a: "Yes. You pay on-chain, and the amount is fixed at the exchange rate agreed on the settlement day. We issue the address privately during onboarding and confirm it with you directly before you send, never on this website. Nobody at Cryspar will ever ask for your keys or a seed phrase, and BitWill never holds them. In many countries, paying in Bitcoin is taxed as a sale, which is a question for your tax advisor.",
    },
    {
      topic: "money",
      q: "What happens to my assets?",
      a: "They pass as anyone’s would. In law, a cryopreserved person has died, so your estate follows your will and the law that applies to it. Any inheritance plan you make with BitWill is non-custodial: it never holds your keys. A revival reserve, with Meridian and Continuum, makes provision in case you are ever revived. Nobody knows how the law would treat a revived person, and the reserve may never be used.",
    },
    {
      topic: "family",
      q: "What should I tell my family?",
      a: "The truth, early, in your own words. Tell them it is experimental and may never work, and that you chose it knowing that. Tell them what it means in practice: a standby team can begin its work once your death is pronounced, and there is no burial or cremation. It is easier to hear from you than to find in a document. Bring their questions to us.",
    },
    {
      topic: "family",
      q: "Can my family join?",
      a: "Yes. Family members can each hold Horizon or Meridian in their own name, and Continuum covers a family or household under one private arrangement. Each adult who is able to decide gives their own consent. For children, or for a relative who can no longer decide, the answer depends on the law and the circumstances. We go through it with you in the private consultation.",
    },
    {
      topic: "family",
      q: "What if someone in my family objects?",
      a: "An objection can delay a preservation, so it is better to hear it while you can still answer it. In many places, next of kin have a say over what happens to a body, and disputes with relatives have reached court. Two things help: telling your family yourself, and having your wishes in writing. Every package includes coordinating your will and directives with your counsel.",
    },
  ],

  disclosure:
    "Human cryopreservation is experimental. It is not a medical treatment, and it begins only after legal death has been pronounced. No human and no other mammal has been revived after whole-body cryopreservation, and revival may never be possible. Membership pays for preservation and care. It does not promise revival. Nothing on this page is medical, legal, tax or financial advice.",
};
