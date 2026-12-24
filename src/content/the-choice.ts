import { membership } from "./membership";
import type { TheChoiceContent } from "./types";

/*
 * /the-choice: for someone who is nearly decided. Two futures and the one
 * line between them, a few choices of their own, three example plans, the
 * cost in proportion, and what gives people pause.
 *
 * - Revival, return and waking stay conditional; no odds, no dates, no wager.
 *   The page states the experimental status only beside the prices, in the
 *   words of `membership.disclosure`.
 * - Every inclusion named here is one membership.ts or legacy.ts states.
 *   Statements about BitWill keep “designed to”.
 * - The examples are illustrations, never members’ stories: no names, no
 *   quotation marks, no feelings, no outcomes.
 * - The choices use the words of src/lib/account/model.ts, so that this page
 *   and a plan begun in an account say the same.
 * - /questions shows the answers with the ids never-works and selfish. Keep
 *   the ids.
 * - The page states no scientific fact, so it has no sources.
 */

/** A membership answer, word for word, found by its exact question. */
function membershipAnswer(question: string): string {
  return membership.faq.find((item) => item.q === question)?.a ?? "";
}

export const theChoice: TheChoiceContent = {
  metaTitle: "Making the choice",
  description:
    "Two futures and a plan that is good in either, three example plans, the cost in proportion to an estate, and what gives people pause.",

  intro: {
    title: "An ending, or an open question.",
    lede: "You can provide for the people you love and leave it there. Or you can provide for them, and keep a question open for yourself: whether medicine could one day do more than\u00a0it\u00a0can\u00a0today.",
  },

  futures: {
    title: "Two futures, one line apart.",
    lede: "Nobody can tell you which it would be. So\u00a0the\u00a0plan is written for both, and most of it is the same.",
    either: {
      heading: "In either future",
      lines: [
        "Your family has what you meant them to have.",
        "Your will is in your own lawyer’s hands.",
        "What you wanted said is in writing, in your words.",
      ],
    },
    never: {
      heading: "If revival never becomes possible",
      body: "Then that was the plan, and it was a good one. Anything you held in reserve goes to the heirs or charities you named.",
    },
    open: {
      heading: "If one day it does",
      body: "Then the question would still include you. You would have been kept at −196 °C, with anything you held in reserve set aside for that day.",
    },
    reserve: "A revival reserve is part of Meridian and Continuum, designed with your lawyer.",
    link: { href: "/legacy#reserve", label: "See how a reserve works" },
    life: "It can only be arranged in life, while the decision is yours to make.",
  },

  fit: {
    title: "What matters to you?",
    lede: "Choose whatever is true. It stays on this page, and is gone when you leave it.",
    whom: "Who would it be for?",
    travel: "Where do you spend your time?",
    unsaid: "As you choose, your reasons are written here.",
    empty: {
      heading: "Which would fit",
      lines: [
        { tier: "horizon", text: "One person, one home region" },
        { tier: "meridian", text: "One person, often on the move" },
        { tier: "continuum", text: "More than one person" },
      ],
    },
    verdict: "would fit.",
    firstStep: {
      me: "A\u00a0good first step is one conversation, alone or with your physician or lawyer beside you.",
      us: "A\u00a0good first step is to come to the first conversation together.",
      family:
        "A\u00a0good first step is to bring them to the first conversation. Each adult gives their own consent.",
      someone:
        "A\u00a0good first step is to ask them. It has to be their own choice, and they are welcome at the first conversation.",
    },
  },

  examples: {
    title: "Three situations, three plans.",
    lede: "These are illustrations. None of them is a real member.",
    fields: { parts: "What would be in place", family: "What the family would have" },
    items: [
      {
        id: "home",
        tier: "horizon",
        situation: "Retired, living near family, with a will and trusts already in order.",
        parts:
          "Standby and transport within the home region, and preservation wishes in writing beside the estate plan.",
        family: "The estate, as already planned, and those wishes in the person’s own words.",
      },
      {
        id: "borders",
        tier: "meridian",
        situation: "Homes in two countries, always traveling, and much of the estate in Bitcoin.",
        parts:
          "Worldwide standby, a named care director, a BitWill plan and a revival reserve designed with a lawyer.",
        family:
          "What the will leaves them, and a plan designed to pass the Bitcoin on without anyone taking custody.",
      },
      {
        id: "household",
        tier: "continuum",
        situation: "A couple and their two grown children, arranging it together.",
        parts:
          "Everything in Meridian for each person, a private vault bay and a family liaison. Each adult gives their own consent.",
        family: "What each will leaves them, and a BitWill plan for every person covered.",
      },
    ],
    link: { href: "/membership", label: "Compare the three memberships" },
  },

  cost: {
    title: "A real sum, in proportion.",
    lede: "Set the fee beside the size of an estate. The figure you choose stays on this page.",
    estate: "The estate, in US dollars",
    choose: "The membership",
    fee: "The fee",
    rest: "Passes as you choose",
    note: "Plain arithmetic, before taxes and other costs. Your lawyer and tax adviser can show you what it would mean for yours.",
    link: { href: "/membership#same-title", label: "See what the fee pays for" },
  },

  questions: {
    title: "What gives you pause?",
    lede: "Ask these of yourself first. Then ask them of us.",
    items: [
      {
        id: "never-works",
        q: "What if it never works?",
        a: "Then the plan has still done its work: your family was provided for and your estate passed as you chose. A revival reserve goes to the heirs or charities you named. The fee is spent in either future, so weigh it with your lawyer before you sign.",
      },
      {
        id: "selfish",
        q: "Isn’t it selfish?",
        a: "It need not be. Faced with death, people have long done two things: left something for those they love, and hoped for more. This plan does both, and it does the first one first. The fee is a real sum, so decide it openly, with the people it affects.",
      },
      {
        id: "family",
        q: "What will my family think?",
        a: "The surest way to know is to ask them. The first sentence is the hard one, so we have written one you can borrow, on the page for families.",
        link: { href: "/families#talking", label: "How to tell the people you love" },
      },
      {
        id: "change-mind",
        q: "What if I change my mind?",
        a: membershipAnswer("Can I change my mind?").replace(/^Yes\. /, ""),
      },
      {
        id: "wait",
        q: "Why not wait?",
        a: "You can. Take the time you need. If you would like to know what waiting would change in your own case, ask us that in the first conversation. It commits you to nothing.",
      },
    ],
    link: { href: "/questions", label: "Read every question" },
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Decide in your own time.",
    body: "When you are ready, tell us the question you have been keeping back.",
  },

  sources: [],
};
