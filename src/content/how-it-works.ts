import type { HowItWorksContent } from "./types";

/*
 * How it works: everything that happens, in order.
 *
 * - The steps in life are the five steps of `joining` in membership.ts, told
 *   by what each leaves you with. Every stage restates science.ts. Change
 *   those first. Add no service, timing, place or person.
 * - `questions.ask` names membership.ts questions by their exact `q`.
 * - Source ids are science.ts ids.
 * - The experimental status is not stated here: the footer carries it. Revival
 *   stays in the conditional, with no odds and no dates.
 */
export const howItWorks: HowItWorksContent = {
  meta: {
    title: "How cryopreservation works",
    description:
      "Everything that happens, in order: what you arrange in life, the four stages after legal death, and long-term care at −196 °C.",
  },

  intro: {
    title: "Everything that happens, in order.",
    lede: "Most of it happens in life, at a table, with your own lawyer beside you. The rest begins only after legal death, in four stages. Here is all of it, so that nothing is left to imagine.",
    link: { href: "#at-the-time", label: "Go to the four stages" },
  },

  inLife: {
    title: "The first part is yours.",
    lede: "Take it at your own pace. Each step leaves you with something worth having, whatever you decide next.",
    gives: "What it leaves you with",
    steps: [
      {
        id: "conversation",
        title: "A private conversation",
        body: "Ask the question you expect us to avoid. Bring anyone who would ask it better.",
        gives: "The whole picture, and nothing signed.",
      },
      {
        id: "review",
        title: "A look at how you live",
        body: "Your health, your travels and local law decide what a standby team can do. We go through them with your physician and your lawyer.",
        gives: "A straight answer about where you live.",
        link: { href: "/membership", label: "Compare the three memberships" },
      },
      {
        id: "agreement",
        title: "An agreement you have read",
        body: "Your membership, how your care is funded, and who would decide about any attempt at revival. You pay by bank wire or in Bitcoin.",
        gives: "All of it in writing.",
      },
      {
        id: "plans",
        title: "Two plans, written with you",
        body: "Together we write your standby plan and issue your medical alert details. Your own lawyers draft your will and directives.",
        gives: "A team that knows what to do. A family that knows your mind.",
        link: { href: "/legacy", label: "How the legacy plan works" },
      },
      {
        id: "review-yearly",
        title: "A review, once a year",
        body: "People move, marry, change physicians and change their minds. We go through the whole plan with you and bring it up to date.",
        gives: "A plan that is still true.",
      },
    ],
    then: "Then you get on with living.",
  },

  atTheTime: {
    title: "What is done, and why.",
    lede: "Nothing begins until legal death has been pronounced. Then a standby team takes the body from 37 °C to −196 °C in four stages, each making the next one possible.",
    sourceIds: ["best-2008"],
    stages: [
      {
        id: "cool",
        celsius: 10,
        title: "Buy time with cold.",
        when: "As soon as death is pronounced",
        what: "A machine presses on the chest, so blood and oxygen keep moving. Medicines protect the tissue. Circulating ice water draws the heat out of the body, down to about 10 °C.",
        why: "Without circulation, injury begins within minutes, above all in the brain. Cold slows it down.",
        sourceIds: ["best-2008"],
      },
      {
        id: "replace",
        celsius: 0,
        title: "Replace the water.",
        when: "Over the following hours",
        what: "The blood is washed out through the body’s own vessels, and a protective solution takes its place, made stronger in steps. It works as a medical antifreeze.",
        why: "Where it reaches, it replaces much of the water in the tissue, and water is what would have turned to ice. Near 0 °C, the solution is also gentler on the cells.",
        sourceIds: ["best-2008", "fahy-2009", "best-2015"],
      },
      {
        id: "glass",
        celsius: -130,
        title: "Turn it to glass.",
        when: "Once the solution is in place",
        what: "The body is cooled quickly through the range where ice could form. By −130 °C the solution has stopped flowing and set as a glass.",
        why: "A crystal pushes things aside as it grows. A glass holds them where they are.",
        sourceIds: ["best-2008", "fahy-1990"],
      },
      {
        id: "hold",
        celsius: -196,
        title: "Hold it still.",
        when: "For decades, perhaps longer",
        what: "Cooling slows now, to limit cracking, until the body reaches −196 °C. It is then kept in liquid nitrogen, in a vessel insulated by a vacuum.",
        why: "At this temperature the chemistry of change has all but stopped. A year and a century are much the same.",
        sourceIds: ["best-2008", "mazur-1984"],
      },
    ],
  },

  longTerm: {
    title: "After that, almost nothing happens.",
    text: "That is the point. The vessel needs no electricity. It is called a dewar, and it works the way a good flask keeps coffee hot, only the other way around.",
    sourceIds: ["best-2008"],
    parts: [
      {
        id: "level",
        title: "A level that is watched.",
        text: "A little nitrogen boils away. It is monitored, and topped up.",
      },
      {
        id: "nitrogen",
        title: "Liquid nitrogen.",
        text: "It holds −196 °C for as long as there is some of it left.",
      },
      {
        id: "walls",
        title: "Two walls, nothing between.",
        text: "A vacuum keeps the warmth of the room outside.",
      },
    ],
  },

  meanwhile: {
    title: "Meanwhile, the world goes on.",
    items: [
      {
        id: "that-day",
        when: "That day",
        title: "There is no burial and no cremation.",
        text: "Transport is part of the procedure: within your home region with Horizon, worldwide with Meridian and Continuum. Your written wishes tell everyone that you chose this.",
        link: { href: "/families#talking", label: "How to tell the people you love" },
      },
      {
        id: "plan",
        when: "From then on",
        title: "Your plan does its work.",
        text: "Your will takes effect, and your estate passes as you chose. If you planned a revival reserve, it is set aside for you, with a fallback to your heirs or charities.",
        link: { href: "/legacy#reserve", label: "See how a reserve works" },
      },
      {
        id: "research",
        when: "All the while",
        title: "Research goes on.",
        text: "Part of every membership pays for it, beginning with how to help human cells withstand the cold.",
        link: { href: "/research", label: "See what our research is asking" },
      },
      {
        id: "question",
        when: "If the day comes",
        title: "The question is still open.",
        text: "If medicine could one day repair what has been kept, your agreement already says who would decide to attempt it, and how. You read that part before you signed.",
      },
    ],
  },

  questions: {
    title: "What people ask next.",
    ask: [
      "When does the procedure begin?",
      "What happens if Cryspar ceases to exist?",
      "Who would decide to attempt revival, and when?",
    ],
    link: { href: "/questions", label: "Read every question" },
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Now you have seen all of it.",
    body: "The first step is still the smallest: one private conversation.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Weigh both futures for yourself" },
  },
};
