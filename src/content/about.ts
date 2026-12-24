import type { AboutContent } from "./types";

/*
 * /about: what Cryspar is for, what it does and does not do, how it decides,
 * and how to check it.
 *
 * For whoever edits this file:
 * - No people, places, founding dates, partners other than BitWill, or figures
 *   about Cryspar. If a line needs a fact that is not on the site, write a
 *   different line.
 * - Everything here restates another page: services and the agreement
 *   (membership.ts), keys and BitWill (legacy.ts), advice, payment and privacy
 *   (/disclosures). If one of those changes, change it here too.
 * - “We do not give odds” is a rule of the site, not a statement of the
 *   experimental status, which is not made on this page.
 */
export const about: AboutContent = {
  meta: {
    title: "About Cryspar",
    description:
      "Why Cryspar exists, what it does and does not do, how it decides, and five ways to check it for yourself.",
  },

  intro: {
    title: "Why keep a question open?",
    lede: "Because the answer has changed before. Until 1947, no electric shock had saved a quivering human heart. Then one saved a boy. Cryspar keeps the question open for those who want it open, and helps them provide for their families either way.",
    sourceIds: ["beck-1947"],
  },

  work: {
    does: {
      title: "We do",
      items: [
        {
          title: "Keep a person at −196 °C after legal death.",
          body: "A team on standby, the procedure, then care that may need to last for decades.",
        },
        {
          title: "Pay for research into repair.",
          body: "Part of every fee funds our own research in gene editing.",
        },
        {
          title: "Put the plan in writing now.",
          body: "Your will and directives with your own lawyers, your Bitcoin plan with BitWill, your letters in your own words.",
          sourceIds: ["bitwill-2026"],
        },
      ],
    },
    doesNot: {
      title: "We do not",
      items: [
        "Begin before legal death has been pronounced.",
        "Give odds, or name a date.",
        "Advise on medicine, law or tax. You have people for that, and we want them in the room.",
        "Hold your Bitcoin, or ask for your keys.",
        "Hurry anyone.",
      ],
    },
  },

  decide: {
    title: "How we decide.",
    rules: [
      {
        title: "The living come first.",
        body: "Every membership includes your will and your directives, coordinated with your own lawyer. Whatever becomes of the science, your family has a plan.",
      },
      {
        title: "Evidence before enthusiasm.",
        body: "A scientific claim without a published source does not go on this site. A\u00a0result in a rat is called a result in a rat.",
      },
      {
        title: "In writing, or not at all.",
        body: "What we owe you is in one agreement. You and your lawyer read it before you sign, down to what happens if you change your mind.",
      },
    ],
  },

  check: {
    title: "Do not take our word for it.",
    ways: [
      {
        link: { href: "/science#sources", label: "Read the papers" },
        body: "The science on this site names its sources, and each one links to the original.",
      },
      {
        link: { href: "/questions", label: "Ask the hard questions" },
        body: "The hardest is at the top of the page, already answered.",
      },
      {
        link: { href: "/disclosures", label: "Read the small print" },
        body: "It is the same size as the rest.",
      },
      {
        link: { href: "/tour", label: "Tour the member portal" },
        body: "A sample member shows what an account keeps, before you open one.",
      },
      {
        link: { href: "/consultation", label: "Bring your physician and your lawyer" },
        body: "The first conversation is as much for them as for you.",
      },
    ],
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Bring a skeptic.",
    body: "Whoever doubts us most is welcome in the first conversation.",
    action: "Request a private consultation",
    secondary: { href: "/hope", label: "Why hope is reasonable" },
  },

  sources: [
    {
      id: "beck-1947",
      authors: "Beck CS, Pritchard WH, Feil HS",
      year: 1947,
      title: "Ventricular fibrillation of long duration abolished by electric shock",
      venue: "JAMA 135(15):985–986",
      url: "https://doi.org/10.1001/jama.1947.62890150005007a",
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
