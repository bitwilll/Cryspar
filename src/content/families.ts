import { legacy } from "./legacy";
import { membership } from "./membership";
import type { FamiliesContent, FamilyAnswer, QA } from "./types";

/*
 * For families: /families. The family question, answered with love and
 * practicality: what the family gains, how to start the conversation, how to
 * arrange membership together, what to do if someone objects, and letters.
 *
 * Notes for whoever edits this file:
 * - Every service named here is named, in the same words, in membership.ts or
 *   legacy.ts: coordinating your will and directives with your counsel (every
 *   membership), the standby plan written together and the annual review
 *   (the joining journey), a named care director (Meridian), a family liaison
 *   (Continuum), a BitWill inheritance plan (Meridian, and one for each person
 *   in Continuum) and copies of documents in the portal once it opens. Do not
 *   add a service, and do not describe what a care director or a family
 *   liaison does beyond what membership.ts says.
 * - Two answers are not written here at all. “What will my family have to
 *   do?” comes from legacy.ts and “Can I change my mind?” from membership.ts,
 *   word for word, found by their exact question. If a question is renamed
 *   there, the page leaves that answer out until this file is updated.
 * - The other consent, objection and family facts restate the membership FAQ
 *   (“Can my family join?”, “What should I tell my family?”, “What if someone
 *   in my family objects?”) and the legacy FAQ (“Can my family contest
 *   this?”). If those answers change, change these.
 * - Letters are something to try in the portal preview, not a member feature.
 *   The note about sample data is the legacy page’s, word for word.
 * - The experimental status is not stated here: the site footer carries it.
 *   Revival stays in the conditional, with no “will”, no odds and no dates.
 * - No testimonials, quotes, names or numbers about members. Real, consented
 *   testimonials appear only through <MemberVoices />. The letter prompts are
 *   first lines to write from, never quotes, and are shown without quotation
 *   marks.
 * - Sources are listed in order of first citation on the page, so the marks
 *   number in reading order. bitwill-2026 is copied exactly from legacy.ts and
 *   cited for BitWill’s own description of its design, as legacy.ts cites it.
 *   gwynne-2017 is copied exactly from hope.ts; its claim (the first person
 *   cryopreserved, on January 12, 1967) was checked on the source page on
 *   2026-12-13.
 */

/** An answer from the membership or legacy FAQ, word for word, found by its exact question. */
function answer(faq: (QA & { sourceIds?: string[] })[], q: string): FamilyAnswer | undefined {
  const item = faq.find((entry) => entry.q === q);
  return item ? { q: item.q, a: item.a, sourceIds: item.sourceIds } : undefined;
}

export const families: FamiliesContent = {
  meta: {
    title: "For families",
    description:
      "How a Cryspar plan provides for your family from the start, how to start the conversation, how to arrange membership together and how to leave the people you love your own words.",
  },

  intro: {
    title: "The people you love come first",
    lede: "Choosing cryopreservation is personal, and it touches everyone who loves you. A Cryspar plan provides for them from the start and puts your wishes in writing. This page is for you and for them: what your family gains, how to start the conversation and how to arrange it together.",
    link: { href: "#talking", label: "See how to start the conversation" },
  },

  gains: {
    anchor: "gains",
    title: "What your family gains",
    lede: "If revival never becomes possible, your plan has still provided for the people you love, and your estate passes as you chose. If it does, the possibility was kept open. Either way, your family gains these four things.",
    items: [
      {
        id: "provided",
        title: "Provided for from the start",
        body: "Your will takes effect at legal death, as anyone’s does, so the people you love do not wait to learn which future comes. Meridian includes a BitWill inheritance plan, and Continuum one for each person, designed to pass Bitcoin on without anyone taking custody.",
        sourceIds: ["bitwill-2026"],
      },
      {
        id: "wishes",
        title: "Your wishes, in writing",
        body: "Your own lawyers draft your will, directives and written preservation wishes, and every membership includes coordinating them with your counsel. Counsel confirms who has legal authority over your remains, and your family hears your choice in your own words.",
      },
      {
        id: "team",
        title: "A team that knows your wishes",
        body: "Together we write your standby plan, and once a year we go through it, your contacts and your documents with you. Meridian adds a named care director, and Continuum a family liaison as well.",
      },
      {
        id: "letters",
        title: "A letter from you",
        body: "Some of what you leave is not property. Begin a letter to the people you love in the portal preview, and keep the finished letters with your counsel.",
      },
    ],
    question: answer(legacy.faq, "What will my family have to do?"),
    link: { href: "/legacy", label: "See how the legacy plan provides for them" },
  },

  talking: {
    anchor: "talking",
    title: "How to start the conversation",
    lede: "It is easier for the people you love to hear this from you than to find it in a document. Here is one way to begin.",
    steps: [
      {
        title: "Begin with why",
        body: "Tell them what you hope for, and what brought you to it. The details can follow once they know what this means to you.",
      },
      {
        title: "Say plainly what is known",
        body: "Share what has been shown and what is still the frontier, without overstating either. You are not proposing something new: people have chosen cryopreservation since January 1967.",
        sourceIds: ["gwynne-2017"],
      },
      {
        title: "Be practical",
        body: "Tell them what would happen. A standby team can begin its work once your death is pronounced, and there is no burial or cremation.",
        link: { href: "/how-it-works#at-the-time", label: "See what happens at the time, step by step" },
      },
      {
        title: "Show them they are provided for",
        body: "Walk them through your will and your legacy plan. If revival never becomes possible, they are provided for all the same.",
      },
      {
        title: "Listen, and leave room",
        body: "Let them ask anything, and come back to it as often as they need. When they are ready, bring them and their questions to the consultation.",
      },
    ],
    words: {
      title: "If someone asks why",
      body: "Our page on why hope is reasonable sets out the evidence, each fact with its source, and offers three sentences you could say aloud to a spouse, a friend or an adviser.",
      label: "Read the words for when someone asks",
    },
  },

  together: {
    anchor: "together",
    title: "Arranging it together",
    lede: "Your family can join you, each in their own name or under one arrangement for the whole household.",
    ways: [
      {
        id: "own-name",
        title: "Each in their own name",
        body: "Family members can each hold Horizon or Meridian in their own name, chosen for how each of them lives: mostly in one region, or across borders.",
      },
      {
        id: "household",
        title: "One arrangement for the household",
        body: "Continuum covers a family or household under one private arrangement, with terms and price agreed privately. Each person covered receives everything in Meridian, and the family also has a private vault bay, family legacy planning with a BitWill plan for each person, and a family liaison.",
      },
    ],
    consent: {
      title: "Whichever way you arrange it",
      notes: [
        {
          title: "Every adult’s own consent",
          body: "Each adult who is able to decide gives their own consent, so a choice made together is still each person’s own.",
        },
        {
          title: "Children, and relatives who can no longer decide",
          body: "For children, or for a relative who can no longer decide, the answer depends on the law and the circumstances. We go through it with you in the private consultation.",
        },
      ],
    },
    links: [
      { href: "/membership", label: "Compare the three memberships" },
      { href: "/the-choice#examples", label: "See example plans, including a household" },
    ],
  },

  disagree: {
    anchor: "if-someone-disagrees",
    title: "If someone you love disagrees",
    lede: "Listen first, then answer in person, in your own words. That is something no document can do.",
    context:
      "It matters in practice: in many places, next of kin have a say over what happens to a body, so an objection could delay a preservation.",
    helps: [
      {
        title: "Tell them yourself",
        body: "A family that has heard your wishes from you is the first safeguard. If they would like to hear from us as well, bring them to the consultation.",
      },
      {
        title: "Put your wishes in writing",
        body: "Your counsel drafts clear documents, signed while your capacity is not in doubt, and confirms who has legal authority over your remains. Every membership includes coordinating them with your counsel.",
      },
      {
        title: "Keep them current",
        body: "Families change. Your annual review brings your contacts and documents up to date, so they still say what you want.",
      },
    ],
    change: answer(membership.faq, "Can I change my mind?"),
    link: { href: "/questions", label: "Read every question, grouped by topic" },
  },

  letters: {
    anchor: "letters",
    title: "Leave them your own words",
    body: "A will passes on what you own. A letter passes on who you are. Write to the people you love: what you want them to know, what you hope for them and why you made this choice.",
    promptsLabel: "A first line to write from, if it helps",
    prompts: [
      { to: "Your partner", prompt: "Why I chose this, and what it means to me." },
      { to: "Your children", prompt: "What I want you to know." },
      { to: "Your grandchildren", prompt: "What I hope for you." },
    ],
    action: { href: "/dashboard/letters", label: "Write a letter in the portal preview" },
    note: "The preview uses sample data, and what you write is saved only in this browser. Keep the finished letters with your counsel.",
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Bring your family to the first conversation.",
    body: "One private consultation, with no obligation. Bring the people you love, your physician and your lawyer. If someone shared this page with you, come with them, and bring your own questions.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Read about making the choice" },
  },

  sources: [
    {
      id: "bitwill-2026",
      authors: "BitWill",
      year: 2026,
      title: "Non-custodial Bitcoin inheritance",
      venue: "bitwill.com, the provider’s own description of its service",
      url: "https://bitwill.com/",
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
