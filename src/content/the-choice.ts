import { membership } from "./membership";
import type { TheChoiceContent } from "./types";

/*
 * /the-choice, "Making the choice": the persuasive core of the site. It makes
 * the case for keeping the possibility open honestly: two futures, both
 * provided for, in the conditional, with no odds, no dates and no pressure.
 *
 * Notes for whoever edits this file:
 * - The house rules at the top of types.ts apply to every string. Revival,
 *   return and waking stay conditional (would, could, might, if); never
 *   "will" about them.
 * - The experimental status is stated on this page only where the house
 *   rules allow it: beside the prices, where the page shows the membership
 *   terms from membership.ts word for word. Nowhere in this file.
 * - Every inclusion named here is one membership.ts or legacy.ts already
 *   states: `tiers`, `comparison`, `journey`, `payment`, the FAQ, the legacy
 *   instruments and outcomes. Add nothing they do not say. Statements about
 *   BitWill keep the “designed to” wording.
 * - The examples are illustrations, never members’ stories: no names, no
 *   quotation marks (so no apostrophes either, to leave no doubt), no
 *   feelings, opinions or outcomes. Their opening line says so in body text.
 * - Testimonials appear only through <MemberVoices />, from voices.ts.
 * - “What if I change my mind?” shows the membership answer to “Can I change
 *   my mind?” word for word, without its opening “Yes.”, found by its exact
 *   question, so the two pages never disagree. The fallback below repeats
 *   that answer as it stands.
 * - /questions shows the answers to “What if it never works?” and “Isn’t it
 *   selfish?” from this file, by their ids (never-works, selfish). Keep those
 *   ids, and remember each answer appears on both pages.
 * - The page’s name stays “Making the choice” (metaTitle, as site.explore
 *   gives it); the h1 makes the page’s case instead.
 * - The three figures under “Two futures” are facts about preservation, in
 *   the words /hope and /science already use. None of them is a claim about
 *   revival, and nothing here draws one from them.
 * - Sources are copied exactly from the site’s other lists, in order of
 *   first citation: mazur-1984 from membership.ts; hamzelou-2025, han-2023
 *   and gwynne-2017 from hope.ts. On 2026-12-13 each claim was checked
 *   against its source: Gwynne and Hamzelou on the articles, Han on the
 *   abstract. The Mazur sentence is the one science.ts makes with it.
 */

/** A membership answer, word for word, found by its exact question. */
function membershipAnswer(question: string, fallback: string): string {
  return membership.faq.find((item) => item.q === question)?.a ?? fallback;
}

export const theChoice: TheChoiceContent = {
  metaTitle: "Making the choice",

  intro: {
    title: "You need no certainty to decide",
    lede: "Provide for the people you love. Put your wishes in writing. And if medicine could one day offer more time, keep that chance open. A Cryspar membership, arranged in life, is built around all three. Here is the whole choice, laid out plainly: two futures, example plans, the cost and the hard questions.",
  },

  description:
    "Two futures, both provided for: how a Cryspar plan provides for your family either way and keeps a possibility open, with example plans, the cost and the hard questions.",

  contents: "On this page",

  futures: {
    anchor: "two-futures",
    title: "Two futures, both provided for",
    lede: "A plan can be made for two futures: one in which revival never becomes possible, and one in which, one day, it could. A Cryspar plan is written for both, and provides for the people you love in each.",
    never: {
      title: "If revival never becomes possible",
      items: [
        {
          title: "The people you love are provided for",
          body: "Your will takes effect at legal death. A BitWill plan, if you made one, is designed to pass on your Bitcoin once the conditions you set are met.",
        },
        {
          title: "Your estate passes as you chose",
          body: "Your property passes under your will. With Meridian or Continuum, the revival reserve goes to the heirs or charities you named, under the fallback clause your counsel drafts.",
        },
      ],
    },
    open: {
      title: "If revival one day becomes possible",
      items: [
        {
          title: "The people you love are provided for",
          body: "Exactly as in the first future. Your will takes effect at legal death, and your plan treats what passes to your heirs as theirs to keep.",
        },
        {
          title: "The possibility stays open",
          body: "After legal death, you would be preserved at −196 °C and cared for in liquid nitrogen, so the possibility would still be open to you.",
        },
        {
          title: "Something is kept waiting",
          body: "With Meridian and Continuum, a revival reserve keeps something waiting for you, drafted by your counsel to leave a future court the clearest instructions you can.",
        },
      ],
    },
    without: {
      title: "Without an arrangement made in life",
      body: "Only the first future exists. Preservation rests on your consent, a standby plan, your documents and funding, all put in place while you live.",
    },
    close:
      "You need no view on the odds. You need only think the second future is worth keeping open.",
    evidence: {
      title: "What the cold already keeps",
      figures: [
        {
          id: "cold",
          figure: "−196 °C",
          text: "In liquid nitrogen, the chemistry of decay effectively stops, so what is preserved can wait for decades or longer.",
          sourceIds: ["mazur-1984"],
        },
        {
          id: "embryo",
          figure: "30.5 years",
          text: "A boy was born in 2025 from an embryo frozen in 1994, MIT Technology Review reported.",
          sourceIds: ["hamzelou-2025"],
        },
        {
          id: "kidneys",
          figure: "100 days",
          text: "Vitrified rat kidneys, stored for up to 100 days, were nanowarmed and transplanted, and restored full, life-sustaining kidney function.",
          sourceIds: ["han-2023"],
        },
      ],
      link: { href: "/science", label: "See what preservation science has shown" },
    },
  },

  groundwork: {
    anchor: "arranged-in-life",
    title: "Why it can only be arranged in life",
    lede: "Preservation rests on four things, each put in place with you in advance, while you can decide for yourself. That is why membership is arranged in life.",
    items: [
      {
        id: "consent",
        title: "Your consent",
        body: "Preservation follows your own decision, given in writing while you are able to decide for yourself. It stays yours: while you can decide, your directives are yours to change or withdraw.",
      },
      {
        id: "standby",
        title: "A standby plan",
        body: "Timing matters most at the very start of the procedure. We write your standby plan with you around your health, your home and your travel, so a team can begin its work once legal death is pronounced.",
      },
      {
        id: "documents",
        title: "Your wishes, in writing",
        body: "Your own counsel drafts your will, directives and written preservation wishes under the law that applies to you, and confirms who has legal authority over your remains. We coordinate with them.",
      },
      {
        id: "funding",
        title: "Funding, agreed in advance",
        body: "Your membership agreement sets out your package and the funding terms, agreed with you during onboarding and read by your counsel before you sign. You can pay in US dollars or Bitcoin.",
      },
    ],
    link: { href: "/how-it-works#in-life", label: "See every step of arranging it in life" },
  },

  inLife: {
    anchor: "while-you-live",
    title: "What you have while you live",
    lede: "Membership is not only for later. These three parts of it are yours while you live.",
    items: [
      {
        id: "plan",
        title: "Your estate plan, in order now",
        body: "Your will and directives, coordinated with your counsel in every membership. Horizon includes an introduction to BitWill; Meridian sets up a BitWill inheritance plan, and Continuum one for each person covered.",
      },
      {
        id: "team",
        title: "A standby plan written around you",
        body: "We write your standby plan with you and issue your medical alert details. Once a year, we go through your plan, your contacts and your documents with you. Meridian adds a named care director; Continuum, a family liaison too.",
      },
      {
        id: "documents",
        title: "Your documents, where they can be found",
        body: "Your private member portal will keep copies of your will, directives and written wishes once it opens, and show the status of your BitWill plan. The preview shows how, with sample data.",
      },
    ],
    link: { href: "/dashboard", label: "Open the portal preview" },
  },

  examples: {
    anchor: "examples",
    title: "Example plans",
    lede: "These are illustrations of how a plan can come together, not stories of real members. Each shows a situation, the membership that would fit, the legacy parts that apply and what the family would receive.",
    label: "Illustration",
    fields: {
      fit: "Membership that would fit",
      parts: "Legacy parts to arrange",
      family: "What the family would receive",
    },
    items: [
      {
        id: "bitcoin",
        title: "Wealth held mostly in Bitcoin",
        situation: "Most of the estate is held in Bitcoin, secured by keys that only its owner can use.",
        tier: "meridian",
        fit: "Includes a BitWill inheritance plan, set up as part of membership, and a revival reserve designed with counsel. Horizon would include an introduction to BitWill instead.",
        parts: [
          "Will and directives, drafted by their own counsel",
          "A BitWill inheritance plan, signed on their own device",
          "A revival reserve, designed with their counsel",
        ],
        family: "The will would take effect at legal death, and the BitWill plan is designed to pass the Bitcoin to the chosen heirs without anyone taking custody. If revival does not come, the reserve would go to named heirs or charities.",
      },
      {
        id: "borders",
        title: "A life spread across borders",
        situation: "Homes in two countries and frequent travel for work. Where someone is at the time shapes what standby can do, and so do the laws in each place.",
        tier: "meridian",
        fit: "Worldwide standby with private medical transport, and a named care director. The legal review covers each country where they live and travel.",
        parts: [
          "Will and directives, with counsel advising which law should govern them",
          "A BitWill inheritance plan for any Bitcoin they hold",
          "A revival reserve, designed with their counsel",
        ],
        family: "The will would take effect at legal death, under the law counsel advised on, and the BitWill plan is designed to pass any Bitcoin on. If revival does not come, the reserve would go to the named heirs or charities.",
      },
      {
        id: "household",
        title: "A family arranging together",
        situation: "A couple and their two adult children, arranging together as one family. Each adult gives their own consent.",
        tier: "continuum",
        fit: "Everything in Meridian for each person covered, with a private vault bay and a family liaison. Terms and price are agreed privately.",
        parts: [
          "Family legacy planning, with a BitWill plan for each person",
          "Will and directives for each adult, coordinated with counsel",
          "A revival reserve for each person, designed with counsel",
        ],
        family: "Each will would provide for the people that adult chose, and each BitWill plan is designed to pass Bitcoin to them without anyone taking custody. If revival does not come, each reserve would go to the heirs or charities named.",
      },
      {
        id: "later",
        title: "Arranging later in life",
        situation: "Retired, living near family in one region, with a will and trusts already in place.",
        tier: "horizon",
        fit: "Standby and transport within the home region, with will and directives coordinated with the counsel who already holds the estate plan. Their physician joins the medical review.",
        parts: [
          "Written preservation wishes, added to the existing estate plan",
          "Confirmation, by counsel, of who has legal authority over their remains",
          "An introduction to BitWill, for any Bitcoin they hold",
        ],
        family: "The estate would pass under the will and trusts already in place, as planned. The family would also have the preservation wishes in writing, so they hear the choice from the one who made it.",
      },
    ],
    link: { href: "/legacy", label: "See how each part of a legacy plan works" },
  },

  cost: {
    anchor: "cost",
    title: "The cost, in proportion",
    lede: "The fee pays for more than the procedure itself, over what may be decades or longer. Here is what it covers, what it costs and how to weigh it against your estate.",
    paragraphs: [
      "The procedure is the same in all three memberships; a higher one buys wider reach and more support. Cryopreservation alone is offered elsewhere for much less, and it is fair to compare.",
      "You can pay in US dollars or Bitcoin; a Bitcoin amount is fixed at the rate agreed on the settlement day. Before you sign, your counsel and tax advisor can show what the fee means for your estate and for your heirs.",
    ],
    feeHeading: "What the fee pays for",
    pricesHeading: "What it costs",
    link: { href: "/membership", label: "Compare the three memberships in full" },
  },

  questions: {
    anchor: "questions",
    title: "The hard questions, answered plainly",
    lede: {
      fact: "People have chosen cryopreservation since January 1967.",
      sourceIds: ["gwynne-2017"],
      text: "These are the questions most worth weighing before deciding, each answered briefly, with where to read more.",
    },
    items: [
      {
        id: "never-works",
        q: "What if it never works?",
        a: "Then the plan has still done its work for the people you love. They were provided for from the start, your wishes were in writing and your estate passed as you chose. With Meridian and Continuum, the revival reserve goes to the heirs or charities you named. The fee pays for standby, preservation, long-term care, research and legacy planning in either future, on the terms of your signed agreement, so weigh it with your counsel before you sign.",
        links: [{ href: "/hope", label: "Read why hope is reasonable" }],
      },
      {
        id: "change-mind",
        q: "What if I change my mind?",
        a: membershipAnswer(
          "Can I change my mind?",
          "Yes. You make this arrangement in life, and while you are able to decide for yourself, your directives are yours to change or withdraw. What happens to fees you have already paid is a separate question. The membership agreement sets out how a membership ends and what follows. We go through those terms with you in the private consultation, before you sign.",
        ).replace(/^Yes\. /, ""),
        links: [],
      },
      {
        id: "family",
        q: "What will my family think?",
        a: "Families differ, and the surest way to know is to ask them yourself, in your own words. Tell them what you hope for and why, and what it means in practice; it is easier to hear from you than to find in a document. If someone objects, hear it early, while you can answer it yourself. Your family is welcome at the consultation.",
        links: [{ href: "/families#talking", label: "Read how to start the conversation" }],
      },
      {
        id: "selfish",
        q: "Isn’t it selfish?",
        a: "It need not be. Faced with death, people have long done two things: left something behind for the people they love, and hoped for more. A Cryspar plan does both. It provides for your family from the start, and keeps a possibility open for you. The fee is a real sum, so decide it as you decide the rest of your plans: openly, with your counsel and the people it affects.",
        links: [{ href: "/legacy", label: "See how the legacy plan provides for them" }],
      },
      {
        id: "wait",
        q: "Why not wait?",
        a: "You can. A conversation commits you to nothing, and you can take the time you need with your family and your advisers. It is worth knowing one thing about how membership works: an arrangement helps only if it is in place before it is needed. Once it is, we review it with you every year.",
        links: [{ href: "/how-it-works#in-life", label: "See what arranging it in life involves" }],
      },
    ],
    link: { href: "/questions", label: "Read every question, by topic" },
  },

  voices: {
    title: "In their own words",
    lede: "Members, their families and their advisers, quoted with written consent. Any connection to Cryspar is shown beside their words.",
  },

  sourcesHeading: {
    title: "Sources",
    lede: "The publications behind the statements above. Each number matches its mark in the text.",
  },

  closing: {
    title: "Decide in your own time.",
    body: "Begin with a private consultation: one conversation, with no obligation. Bring your physician, your lawyer, your family and every question you have.",
    action: "Request a private consultation",
    secondary: { href: "/how-it-works", label: "See how it works, step by step" },
  },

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
      id: "hamzelou-2025",
      authors: "Hamzelou J",
      year: 2025,
      title:
        "Exclusive: A record-breaking baby has been born from an embryo that’s over 30 years old",
      venue: "MIT Technology Review, July 29, 2025",
      url: "https://www.technologyreview.com/2025/07/29/1120769/exclusive-record-breaking-baby-born-embryo-over-30-years-old/",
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
      id: "gwynne-2017",
      authors: "Gwynne P",
      year: 2017,
      title: "Preserving bodies in a deep freeze: 50 years later",
      venue: "Inside Science, American Institute of Physics, January 12, 2017",
      url: "https://www.aip.org/inside-science/preserving-bodies-in-a-deep-freeze-50-years-later",
    },
  ],
};
