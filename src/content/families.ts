import type { FamiliesContent } from "./types";

/**
 * /families, for two readers: the one who is planning, and the one who was
 * just sent the page. What a plan settles, how to say it, what to read if you
 * were sent it, what to do if someone disagrees, and a letter.
 *
 * Notes for whoever edits this file:
 * - `answers` are drawn from the invented member in src/lib/account/sample.ts
 *   (Alex, Jordan and Riley Morgan), and the letter on the page is the first
 *   letter there. Change the names or the wishes in both places, and always
 *   say that the people are invented.
 * - `talking` is speech, meant to be borrowed: contractions are welcome, tips
 *   are not. Nothing in it says that revival will happen, or gives odds. The
 *   cost is answered without a figure: prices stay beside their terms.
 * - What relatives may do in law depends on the place. Say so, and do not say
 *   more than the source shows.
 * - Letters are kept in the writer's account. Do not promise that Cryspar
 *   delivers them.
 * - Testimonials appear only through <MemberVoices />.
 * - `sources` follow the order of first citation on the page. gwynne-2017 is
 *   copied from hope.ts, re-js-2016 and alcor-2010 from legacy.ts, word for
 *   word. The two courts dealt with families who disagreed: cite them, and do
 *   not tell their stories here.
 */
export const families: FamiliesContent = {
  meta: {
    title: "For families",
    description:
      "What a Cryspar plan settles for the people you love, words for telling them, what to do if someone disagrees, and what to read if you were sent this page.",
  },

  intro: {
    title: "The kindest plan leaves them nothing to guess.",
    lede: "If the plan is yours, here is how to tell them. If someone you love sent you this, here is what it means for you.",
    link: { href: "#sent", label: "Someone sent me this page" },
  },

  answers: {
    title: "Six questions, already answered.",
    lede: "In the middle of a hard week, every family needs the same few answers. This is how Alex’s plan gives them to Jordan and Riley.",
    items: [
      { q: "Who should hear first?", a: "Jordan, before anyone else." },
      {
        q: "Did Alex really want this?",
        a: "Yes. “I would like the people after me to know I tried to keep the door open.”",
      },
      {
        q: "Was there anything Alex asked for?",
        a: "The record on the shelf by the window, if there is time. The garden, for as long as it is wanted.",
      },
      { q: "Where is the will?", a: "With Ines Carvalho, the family’s lawyer. There is a copy on file." },
      { q: "Who is provided for?", a: "Jordan and Riley, in the shares Alex chose." },
      { q: "Did Alex leave me anything to read?", a: "Yes, Riley. It is called “For your first house.”" },
    ],
    note: "From the sample plan in our tour. The people in it are invented.",
    link: { href: "/tour", label: "Walk through the whole plan" },
  },

  talking: {
    anchor: "talking",
    title: "Tell them yourself, on an ordinary day.",
    lede: "It is easier to hear from you than to find in a document. Borrow these words until you have your own.",
    setting: "An ordinary evening, before dinner.",
    speakers: { you: "You", them: "Them" },
    turns: [
      {
        who: "you",
        text: "There’s something I’ve decided, and I wanted you to hear it from me. When I die, I’d like to be preserved, in case medicine one day learns what it can’t do now.",
      },
      { who: "them", text: "Is this serious?" },
      {
        who: "you",
        text: "Yes. People have been choosing it since 1967. Medicine keeps learning, and I’d like to be somewhere it could still reach me.",
        sourceIds: ["gwynne-2017"],
      },
      { who: "them", text: "And what about us?" },
      {
        who: "you",
        text: "You come first. The will, the house, the letters: all of that is settled for you, whatever medicine does.",
      },
      { who: "them", text: "What does it cost?" },
      { who: "you", text: "A lot. I’d like us to go through the figures together before I sign anything." },
      { who: "them", text: "What would we have to do?" },
      {
        who: "you",
        text: "Nothing you’d have to work out that day. There’d be a team, with the plan in its hands. There’d be no burial or cremation. You could still hold a goodbye, any way you like.",
      },
      { who: "them", text: "Would you want me to do it too?" },
      { who: "you", text: "Only if you wanted to. That one is yours to decide." },
      { who: "them", text: "I’m not sure I like it." },
      {
        who: "you",
        text: "You don’t have to. Ask me anything, tonight or next month. I’m not going anywhere. Now, what’s for dinner?",
      },
    ],
    message: {
      title: "Easier in\u00a0writing? Send\u00a0them\u00a0this.",
      text: "I’ve been making a plan, and you come first in it. Read this when you have ten quiet minutes, then ask me anything.",
      action: "Copy the message",
      done: "Copied. It is ready to paste.",
    },
  },

  sent: {
    anchor: "sent",
    title: "If someone you love sent you this.",
    lede: "They could have left it for you to find. They sent it instead, so that you could ask.",
    body: [
      "It need not mean that anything is wrong. They are thinking about being preserved at −196 °C after legal death, in case medicine could one day do more than it can now.",
      "The choice is theirs, they can change their mind, and it commits you to nothing. What is meant for you does not wait: the will is carried out like any other.",
      "You do not need an opinion tonight. If you want somewhere to begin, ask what first made them think of it.",
    ],
    links: [
      { href: "/how-it-works", label: "Everything that happens, in order" },
      { href: "/questions", label: "Read every question" },
    ],
  },

  disagree: {
    anchor: "if-someone-disagrees",
    title: "They may not agree. Tell them anyway.",
    body: [
      {
        text: "Depending on where you live, a relative may be able to object, and families have ended up in court over it.",
        sourceIds: ["re-js-2016", "alcor-2010"],
      },
      { text: "Three things help." },
    ],
    helps: [
      { when: "First,", text: "say it yourself, more than once." },
      { when: "Then", text: "have your lawyer write it down, and confirm who could carry it out." },
      { when: "And every year,", text: "read it through again. Families change." },
    ],
  },

  letters: {
    anchor: "letters",
    title: "Some of what you leave is not property.",
    lede: "This is the letter Alex left for Riley. Yours will be better, because you know who it is for.",
    note: "Letters are kept in your account, and Cryspar’s team has no screen that opens them. Leave a signed copy with your lawyer, too.",
    link: { href: "/tour/letters", label: "Read the other sample letters" },
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  closing: {
    title: "Bring each other to the first conversation.",
    body: "Come together, or send your questions ahead. We like the difficult ones.",
    action: "Request a private consultation",
    secondary: { href: "/legacy", label: "How the legacy plan works" },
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
      id: "re-js-2016",
      authors: "High Court of Justice, Family Division",
      year: 2016,
      title: "Re JS (Disposal of Body)",
      venue: "[2016] EWHC 2859 (Fam), Peter Jackson J, England and Wales",
      url: "https://caselaw.nationalarchives.gov.uk/ewhc/fam/2016/2859",
    },
    {
      id: "alcor-2010",
      authors: "Iowa Court of Appeals",
      year: 2010,
      title: "Alcor Life Extension Foundation v. Richardson",
      venue: "785 N.W.2d 717 (Iowa Ct. App. 2010), No. 09-1255",
      url: "https://www.iowacourts.gov/moduledocuments/embed/18885/0098_86FEF47040AE0.pdf",
    },
  ],
};
