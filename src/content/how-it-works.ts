import type { HowItWorksContent } from "./types";

/*
 * How it works: the whole path in three parts, from a first conversation to
 * long-term care, so a visitor and the people they decide with can see every
 * step before they take the first.
 *
 * Notes for whoever edits this file:
 * - Every step restates what another module already says. In life:
 *   membership.ts (the journey, the tiers, payment) and legacy.ts (the four
 *   instruments, letters). At the time: science.ts (the four stages) and
 *   membership.ts (transport, the family answer). Long term: science.ts (the
 *   last stage), legacy.ts (the outcomes) and membership.ts (what the fee
 *   pays for). Change those modules first; then bring this one into line.
 * - Add no service, inclusion, timing, place or person. The named care
 *   director and the family liaison are named only, never described.
 * - The member portal is "when it opens"; letters are something to try in
 *   the portal preview, never a promised member feature.
 * - The four stages are rendered straight from science.ts (temperature,
 *   name, timing, summary and sources), so this file holds no stage words.
 * - The three questions are membership.ts answers, shown word for word and
 *   matched by their exact `q`. If a question there is reworded, update it
 *   here too, or the page leaves that question out.
 * - This page does not state the experimental status: the site footer
 *   carries it. Revival stays in the conditional, with no odds and no dates.
 * - Source ids are science.ts ids, listed at the foot of the page in order
 *   of first citation.
 * - Each in-life step's `id` also picks its sign in
 *   src/components/art/how-it-works/InLifeMarks.tsx. A new id draws none
 *   until a sign is added there.
 * - `voices` only heads <MemberVoices />, which shows real, consented words
 *   from voices.ts and nothing while that list is empty. Never write a quote
 *   or a member's words anywhere in this file.
 */
export const howItWorks: HowItWorksContent = {
  intro: {
    title: "See every step before you take the first",
    lede: "Membership has three parts: what you arrange in life, what happens at the time, and how care continues. Here is each step in order, who takes it with you and what comes next, so you, your family and your counsel can weigh the whole path together.",
  },

  meta: {
    title: "How it works",
    description:
      "Every step of Cryspar membership, in order: what you arrange in life, what happens after legal death, and how long-term care at −196 °C continues.",
  },

  overview: {
    title: "Most of it happens in life",
    lede: "Three parts, in order. The first is yours to shape, at your own pace, with the people you choose. The second is the work of a standby team after legal death. The third continues for decades, perhaps longer.",
    parts: [
      {
        id: "in-life",
        title: "What you arrange in life",
        window: "From your first conversation",
        summary:
          "Seven steps, from a private consultation to a standby plan written with you. Each is taken at your pace, and the whole plan is brought up to date with you every year.",
        jump: "The seven steps in life",
        lede: "Seven steps, taken at your pace. The first is a conversation that commits you to nothing, and nothing is signed until you and your counsel have read the agreement.",
      },
      {
        id: "at-the-time",
        title: "What happens at the time",
        window: "Only after legal death",
        summary:
          "A standby team protects the body with cold, replaces much of its water with cryoprotectant and cools it through the glass transition, then on to −196 °C.",
        jump: "The four stages at the time",
        lede: "Four stages, each colder than the last and each protecting the one after it, from the moment care begins down to −196 °C.",
      },
      {
        id: "long-term",
        title: "How care continues",
        window: "For decades, perhaps longer",
        summary:
          "Care in liquid nitrogen, with vessels monitored and nitrogen replenished, while your legacy plan provides for the people you love and research goes on.",
        jump: "What carries on over the long term",
        lede: "Three things carry on together: the care itself, the plan that provides for the people you love, and the research that looks furthest ahead.",
      },
    ],
  },

  inLife: {
    steps: [
      {
        id: "consultation",
        title: "A private consultation",
        window: "Your first conversation",
        body: "We begin with a private conversation about what membership is and how it works, and walk you through the membership agreement. Bring your physician, your lawyer, your family and every question you have. It is one conversation, with no obligation.",
      },
      {
        id: "review",
        title: "A review, and the membership that fits",
        window: "Before you sign",
        body: "Your health, home and travel shape what standby can do, as do the laws on death and on moving a body in each place. We review them with you, your physician and counsel. The procedure is the same in all three; what changes is reach, support and who is covered.",
        link: { href: "/membership", label: "Compare the three memberships" },
      },
      {
        id: "agreement",
        title: "The agreement, read with your counsel",
        window: "On signing",
        body: "You sign the membership agreement once you and your counsel have read it. It sets out your membership and its funding terms. You pay by bank wire in US dollars or in Bitcoin, to details we issue privately and confirm with you directly before anything is sent.",
      },
      {
        id: "legacy",
        title: "A plan for the people you love",
        window: "Within the first months",
        body: "Your own lawyers draft your will and directives, and we coordinate with them. Horizon includes an introduction to BitWill; with Meridian and Continuum, a BitWill inheritance plan is set up as part of membership, and your counsel designs a revival reserve. Your keys stay with you.",
        link: { href: "/legacy", label: "How the legacy plan works" },
      },
      {
        id: "wishes",
        title: "Your wishes, in your own words",
        window: "With your will and directives",
        body: "Your written wishes let your family hear your choice in your own words, and copies will be kept in your member portal once it opens. Some of what you leave is not property: in the portal preview, you can already try writing a letter to the people you love.",
        link: { href: "/dashboard/letters", label: "Write a letter in the portal preview" },
        note: "The preview uses sample data, and what you write is saved only in this browser.",
      },
      {
        id: "standby",
        title: "Your standby plan, written with you",
        window: "Within the first months",
        body: "We write your standby plan together, around your health, home and travel, and issue your medical alert details. Standby covers your home region with Horizon, and reaches worldwide with Meridian and Continuum, with private medical transport. Meridian adds a named care director, and Continuum a family liaison as well.",
      },
      {
        id: "annual-review",
        title: "Your annual review",
        window: "Every year",
        body: "Lives change. People move, marry, change physicians and counsel, and change their minds. Once a year we go through your standby plan, your contacts and your documents with you, and bring them up to date.",
      },
    ],
    then: "Then your plan waits, ready for whenever the day comes.",
    question: "Can I change my mind?",
  },

  atTheTime: {
    plain: {
      title: "The procedure, in plain words",
      text: "The procedure begins only after legal death has been pronounced. A team cools the body and replaces much of the water in its tissues with a cryoprotectant, a medical antifreeze, then cools it until the tissue sets as a glass instead of ice, which is called vitrification. It is then kept at −196 °C, where biological change effectively stops.",
      sourceIds: ["best-2008", "fahy-wowk-2015", "mazur-1984"],
    },
    stagesNote: "Each number is the temperature a stage ends at.",
    transport:
      "Transport is part of the procedure: within your home region with Horizon, and worldwide, by private medical transport, with Meridian and Continuum.",
    family: {
      text: "For your family, it means in practice that a standby team can begin its work once your death is pronounced, and that there is no burial or cremation. Your written wishes tell them what you chose, in your own words.",
      link: { href: "/families#talking", label: "How to start the conversation with your family" },
    },
    detail: { href: "/science#stages", label: "Each stage in detail, with sources" },
    question: "When does the procedure begin?",
  },

  longTerm: {
    carryOn: [
      {
        id: "care",
        title: "Care that holds steady",
        paragraphs: [
          {
            text: "At −196 °C, the chemistry of decay effectively stops. A dewar holds that cold without electricity or moving parts; the liquid nitrogen that slowly boils away is replenished at regular intervals, and the vessels are monitored.",
            sourceIds: ["mazur-1984", "best-2008"],
          },
          {
            text: "Embryos have been kept frozen for decades: in 2025, a baby was reported born from one frozen 30.5 years earlier.",
            sourceIds: ["hamzelou-2025"],
          },
          {
            text: "Because care may need to last for decades or longer, your membership agreement sets out how it is funded.",
          },
        ],
      },
      {
        id: "plan",
        title: "The people you love, provided for",
        paragraphs: [
          {
            text: "Your will takes effect at legal death, and your Bitcoin plan runs once its conditions are met, so the people you love are provided for from the start.",
          },
          {
            text: "With Meridian and Continuum, a revival reserve also keeps something waiting, in case you return, with a fallback to the heirs or charities you named.",
          },
        ],
        link: { href: "/legacy#outcomes", label: "How your plan provides in either future" },
      },
      {
        id: "research",
        title: "Research, looking furthest ahead",
        paragraphs: [
          {
            text: "Part of the fee funds Cryspar’s gene-editing research. It asks how human cells withstand cold and cryoprotectants, how to measure what survives rewarming, and what a member’s cells and genome could offer future medicine.",
          },
        ],
        link: { href: "/research", label: "Read about the research program" },
      },
    ],
    open: {
      text: "Beyond that, the path stays open. If medicine one day could repair what preservation holds, your membership agreement sets out who would decide to attempt revival, and how. We walk you through it before you sign.",
      link: { href: "/hope", label: "Why hope is reasonable" },
    },
    question: "What happens if Cryspar ceases to exist?",
    questions: { href: "/questions", label: "All questions, answered plainly" },
  },

  sourcesHeading: {
    title: "Sources",
    lede: "The publications behind the statements above. Numbers match the marks in the text.",
  },

  // Shown only once src/content/voices.ts holds real, consented words; until then the section renders nothing.
  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "The first step is one conversation.",
    body: "It is private, and it commits you to nothing. Bring your physician, your lawyer and your family, and we will walk you through each step, and the agreement behind it.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Weigh the choice, with example plans" },
  },
};
