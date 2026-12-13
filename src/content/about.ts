import type { AboutContent } from "./types";

/*
 * About Cryspar: why it exists, what it does, what it believes and how it
 * works. The page earns trust by pointing to what the rest of the site
 * already says, so a careful reader can check every line.
 *
 * Notes for whoever edits this file:
 * - The house rules at the top of types.ts apply to every string.
 * - No people, founders, staff, places, facilities, founding dates or figures
 *   about Cryspar. The only numbers here are sourced facts already on the
 *   site, the temperature of long-term care and BitWill’s “since 2018”, as
 *   legacy.ts states it.
 * - The headline and the why section say what the site says elsewhere: a
 *   plan for the people you love and a possibility kept open, made for both
 *   at once (membership.ts, legacy.ts), and the answer to “Isn’t it selfish?”
 *   on /questions. “A Cryspar plan is made for both” names what the plan is
 *   for, never what it delivers: more time is a hope, not an inclusion.
 * - Every service and practice restates another module, and the link beside
 *   each practice opens the place that sets it out:
 *   sources (the site’s house rules and every source list), the
 *   consultation (site.ts closing, /consultation), the agreement and counsel
 *   (membership.ts journey and FAQ, legacy.ts FAQ), payment details
 *   (membership.ts payment), keys (membership.ts payment, /disclosures) and
 *   privacy (/disclosures). If one of those changes, change it here too.
 * - “Sources, published” names journals the site cites: JAMA (beck-1947, on
 *   this page) and Nature (science.ts). It never claims a mark on every
 *   line: short summaries, such as work.preservation here and the overview
 *   cards on /how-it-works, carry none and link to pages that cite them.
 * - Beliefs are views, never new promises, services or caveats. The
 *   experimental status is not stated on this page: the footer carries it,
 *   and /questions holds the one direct answer to “Will this work?”.
 * - The partner section restates legacy.ts and keeps its “designed to”
 *   wording. The keys line appears once on this page, in the practices.
 * - The source objects are copied exactly: gwynne-2017, beck-1947 and
 *   hamzelou-2025 from hope.ts, bitwill-2026 from legacy.ts. “Since January
 *   1967” is the site’s wording for gwynne-2017 (hope.ts, the-choice.ts,
 *   families.ts). The thirty-year embryo rests on news reporting, so the copy
 *   names MIT Technology Review, as hope.ts does, and “what counts as
 *   irreversible has changed” is hope.ts’s own reading of the 1947 rescue.
 * - Testimonials appear only through <MemberVoices />, from voices.ts. The
 *   heading below is membership.ts’s consent line; never write quotes here.
 * - Return is always conditional: “in case you return”.
 */
export const about: AboutContent = {
  meta: {
    title: "About Cryspar",
    description:
      "Why Cryspar exists, what we do, what we believe and how we work: preservation and long-term care, gene-editing research, and a legacy plan with your counsel and BitWill.",
  },

  intro: {
    title: "You need not choose between hope and a plan",
    lede: "With Cryspar, you have both. We keep a possibility open for you, with cryopreservation after legal death, long-term care at −196 °C and gene-editing research. And we help you provide for the people you love from the start, through a legacy plan made with your own counsel and BitWill.",
  },

  why: {
    title: "A possibility stays open only if someone keeps it",
    paragraphs: [
      {
        text: "People who plan for the long term tend to want two things at the end of a life: the people they love provided for, and more time. A will takes care of the first. Since January 1967, people have chosen cryopreservation in the hope of the second. A Cryspar plan is made for both.",
        sourceIds: ["gwynne-2017"],
      },
      {
        text: "There are reasons for that hope, and you can check them. What counts as irreversible has changed before: in 1947, an electric shock restored a quivering heart’s rhythm, the first successful human defibrillation. And the cold can keep cells for decades: in 2025, a boy was born from an embryo stored for a record 30.5 years, MIT Technology Review reported.",
        sourceIds: ["beck-1947", "hamzelou-2025"],
      },
      {
        text: "Keeping the possibility open is practical work: a team ready when the time comes, care that may need to last for decades or longer, and a plan your family can rely on. That is the work Cryspar exists to do, with you, your physician and your counsel.",
        sourceIds: [],
      },
    ],
    link: { href: "/hope", label: "Why hope is reasonable, with the evidence" },
  },

  work: {
    // No-break spaces keep “for you and yours” on one line, so the heading breaks after the comma.
    title: "What we do, for you and yours",
    lede: "Preservation and research keep a possibility open for you. Legacy planning provides for the people you love, from the start.",
    items: [
      {
        id: "preservation",
        title: "Preservation and long-term care",
        body: "Once legal death has been pronounced, a team on standby protects the body while it cools. Cryoprotectant then replaces much of the water in its tissue, and cooling continues until that solution becomes a glass, not ice. Long-term care follows, in liquid nitrogen at −196 °C.",
        link: { href: "/how-it-works#at-the-time", label: "What happens at the time, step by step" },
      },
      {
        id: "research",
        title: "Gene-editing research",
        body: "Preservation buys time, and research looks at how that time could be used. Part of the membership fee funds Cryspar’s gene-editing research program. It asks how human cells withstand cold and cryoprotectants, how to measure what survives rewarming, and what a member’s cells and genome could offer future medicine.",
        link: { href: "/research", label: "Read about the research program" },
      },
      {
        id: "legacy",
        title: "Legacy planning, with your counsel",
        body: "We coordinate your will and directives with your own counsel, so the people you love are provided for from the start. Your Bitcoin can pass on through a non-custodial plan with BitWill. With Meridian or Continuum, a revival reserve designed with your counsel sets something aside in case you return.",
        link: { href: "/legacy", label: "See how legacy planning works" },
      },
    ],
  },

  beliefs: {
    title: "What we believe, in four sentences",
    lede: "Each one shapes what we say on this site, and how we work with you.",
    items: [
      {
        id: "evidence",
        title: "Hope should rest on evidence you can check.",
        body: "Not on slogans, and not on our word. Reasonable hope is what you feel when the evidence points somewhere and the work is under way. So we show you both, with sources, and leave the judgment to you.",
      },
      {
        id: "plain",
        title: "The hardest questions deserve the plainest answers.",
        body: "Will it work? What does it cost? What if I change my mind? Each has a direct answer on this site, written to be read with your physician and your lawyer. What has been shown is set apart from what is still the frontier.",
      },
      {
        id: "dignity",
        title: "A decision this personal deserves time and respect.",
        body: "In life, that means privacy and your own pace: one conversation, with no obligation, and anyone you want beside you. In care, it means the respect owed to a person, for as long as care continues.",
      },
      {
        id: "family",
        title: "Any plan should provide for your family first.",
        body: "A plan that keeps a possibility open for you should provide for them from the start. That is why every membership, from Horizon to Continuum, includes coordinating your will and directives with your counsel.",
      },
    ],
  },

  practices: {
    title: "Private, unhurried and in writing",
    lede: "How we work with you, from the first conversation on. Each practice links to where it is set out in full, so you can check it.",
    items: [
      {
        id: "sources",
        title: "Sources, published",
        body: "The science on this site is cited to the publications behind it, from JAMA to Nature, so you and your physician can read the original; short summaries link to pages that cite them. Preprints, not yet peer reviewed, are labelled.",
        link: { href: "/science#sources", label: "See the sources behind the science" },
      },
      {
        id: "consultation",
        title: "One conversation, no obligation",
        body: "The first step is a private conversation that commits you to nothing. Bring your physician, your lawyer and your family, ask anything, and take as long as you need afterwards.",
        link: { href: "/consultation", label: "How a consultation works" },
      },
      {
        id: "counsel",
        title: "Your counsel reads it first",
        body: "We walk you through the membership agreement before you sign, including what happens if you change your mind. You sign once you and your counsel have read it. Neither Cryspar nor BitWill advises you on law or tax.",
        link: { href: "/membership#joining", label: "How joining works" },
      },
      {
        id: "payment",
        title: "Payment details, only in private",
        body: "We issue payment details privately during onboarding and confirm them with you directly before anything is sent. This website never publishes a payment address.",
        link: { href: "/membership#payment", label: "How payment works" },
      },
      {
        id: "keys",
        title: "Your keys stay with you",
        body: "Nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them. If someone asks in our name, it is not us.",
        link: { href: "/disclosures#payment", label: "Read the payment disclosures" },
      },
      {
        id: "privacy",
        title: "No trackers on this website",
        body: "This website sets no advertising or analytics cookies and loads no third-party trackers. If you send a consultation request, what you enter is used only to reply to you.",
        link: { href: "/disclosures#privacy", label: "Privacy on this website" },
      },
    ],
  },

  partner: {
    title: "Our partner, BitWill",
    lede: {
      text: "BitWill has provided non-custodial Bitcoin inheritance since 2018, and it delivers the Bitcoin part of a Cryspar legacy plan. Its Inheritance Protocol is designed to pass Bitcoin to the people you choose without anyone taking custody. What follows is the design as BitWill describes it.",
      sourceIds: ["bitwill-2026"],
    },
    points: [
      {
        title: "Non-custodial by design",
        body: "You create and sign the transactions in advance, on your own device, and BitWill cannot move your coins. They run only when inactivity conditions you set are met.",
      },
      {
        title: "Your holdings stay private",
        body: "BitWill cannot see your balances. It holds encrypted instructions that it cannot read, split and distributed across independent infrastructure. The Cryspar portal shows only the status of your plan.",
      },
      {
        title: "Designed not to depend on either company",
        body: "BitWill designs each plan to execute even if BitWill itself shuts down, and provides fallback documentation at setup. Nothing the plan needs is kept in the Cryspar portal.",
      },
      {
        title: "Your lawyers, briefed directly",
        body: "BitWill briefs your lawyers and estate planners directly, so they can put their own questions, and supplies wording they can adapt for trust documents.",
      },
    ],
    tiers:
      "Horizon includes an introduction to BitWill. Meridian includes a BitWill inheritance plan, and Continuum a plan for each person covered.",
    link: { href: "/legacy#bitwill", label: "How a BitWill plan is made" },
    site: { href: "https://bitwill.com", label: "Visit bitwill.com" },
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Ask us anything, and bring the people you trust.",
    body: "A private consultation is one conversation, with no obligation. Your physician, your lawyer and your family are welcome, and so is every question you have.",
    action: "Request a private consultation",
    secondary: { href: "/questions", label: "Read every question, answered plainly" },
  },

  sources: [
    {
      id: "gwynne-2017",
      authors: "Gwynne P",
      year: 2017,
      title: "Preserving bodies in a deep freeze: 50 years later",
      venue: "Inside Science, American Institute of Physics, January 12, 2017",
      url: "https://www.aip.org/inside-science/preserving-bodies-in-a-deep-freeze-50-years-later",
    },
    {
      id: "beck-1947",
      authors: "Beck CS, Pritchard WH, Feil HS",
      year: 1947,
      title: "Ventricular fibrillation of long duration abolished by electric shock",
      venue: "JAMA 135(15):985",
      url: "https://doi.org/10.1001/jama.1947.62890150005007a",
    },
    {
      id: "hamzelou-2025",
      authors: "Hamzelou J",
      year: 2025,
      title:
        "Exclusive: A record-breaking baby has been born from an embryo that’s over 30 years old",
      venue: "MIT Technology Review, July 29, 2025",
      url: "https://www.technologyreview.com/2025/07/29/1120769/exclusive-record-breaking-baby-born-embryo-over-30-years-old/",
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
