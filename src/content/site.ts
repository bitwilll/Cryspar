/**
 * Site-wide words: navigation, the hero and the home page's own headings, the
 * closing, the footer and the standing disclosure. Page content lives in the
 * sibling modules. The home sections that make the case for hope (the moving
 * line, the three fields, letters and the lineage) render hope.ts, so the home
 * page and /hope never disagree; do not copy their words here.
 * The one exception is the two kinds of continuity: the home page frames them
 * as the two futures a plan is made for (`twoFutures`), and still renders the
 * items themselves from hope.ts. In the same way, the three parts of the path
 * come from how-it-works.ts; only their heading here is the home page's own.
 *
 * Notes for whoever edits this file:
 * - The house rules at the top of types.ts apply to every string.
 * - `disclosure` is the footer's statement of the experimental status, as
 *   agreed in the strategy. Beyond the footer the status is stated only on
 *   /disclosures, beside the membership prices, beside the consultation
 *   consent and in the answer to "Will this work?". Keep the five consistent,
 *   and do not restate the status anywhere else in this file.
 * - The hero's sea band carries a sourced line of hope, never the status.
 * - Frame the legal timing as readiness (a team on standby), never as a
 *   restriction, and give it once on the home page: the first stage of the
 *   descent says it (science.ts), so the descent's lede does not repeat it.
 */
export const site = {
  name: "Cryspar",
  year: 2026,

  /** "Why hope" comes first: it is where a careful visitor should start. The footer's Cryspar column repeats this list. */
  nav: [
    { href: "/hope", label: "Why hope" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/science", label: "Science" },
    { href: "/research", label: "Research" },
    { href: "/membership", label: "Membership" },
    { href: "/legacy", label: "Legacy" },
  ],
  /** The guides beyond the main navigation: the footer's Explore column, and the menu on small screens. */
  explore: [
    { href: "/the-choice", label: "Making the choice" },
    { href: "/families", label: "For families" },
    { href: "/questions", label: "All questions" },
    { href: "/about", label: "About Cryspar" },
  ],
  portal: { href: "/dashboard", label: "Member portal" },
  signIn: { href: "/sign-in", label: "Sign in" },
  /** The consultation reads the same wherever it is offered: the header, the menu and the footer. */
  consultation: { href: "/consultation", label: "Request a private consultation" },

  hero: {
    /** Approved by the owner. Do not change. */
    titleLines: ["Beyond one lifetime.", "An afterlife of possibility,", "kept open for tomorrow."],
    lede: "Cryspar preserves you at −196 °C after legal death and puts a plan in place now for the people you love, whichever future comes. What medicine could do next is unwritten: treatments not yet invented, a world not yet imagined. Preservation keeps that future open.",
    primary: "Request a private consultation",
    secondary: { href: "/hope", label: "Why hope is reasonable" },
    /**
     * The words in the sea band under the hero, one sentence to a line. Their
     * source is kept in science.ts; its mark is numbered by the home page’s
     * source list.
     */
    band: {
      lines: ["At −196 °C, time holds still.", "Medicine does not."],
      sourceIds: ["mazur-1984"],
    },
  },

  /** The evidence section takes its heading and lede from science.ts, as /science does. */
  evidenceLink: { href: "/science#evidence", label: "Read all of the evidence, with sources" },

  /**
   * The home page's short version of /how-it-works: the whole path in three
   * parts, just above the descent, which then shows the second part stage by
   * stage. The parts themselves (title, when, summary) are the overview in
   * how-it-works.ts, so the two pages never disagree; only the heading, the
   * lede and the link are the home page's own. lede: 20–35 words, facts from
   * membership.ts (the first conversation, nothing signed until read with
   * counsel) and science.ts (care that may last for decades).
   */
  howItWorks: {
    title: "How it works, in three parts",
    lede: "From a first conversation that commits you to nothing, to care that may last for decades. You, your family and your counsel can weigh every step before anything is signed.",
    link: { href: "/how-it-works", label: "See how it works, step by step" },
  },

  descentHeading: {
    title: "From body temperature to −196 °C",
    lede: "What happens at the time, in four stages. Each is colder than the last, and each protects the one after it.",
    action: { href: "/science", label: "How preservation works, in detail" },
    /** The second link after the stages, to the same four stages drawn on the body. 4–12 words. */
    body: {
      href: "/how-it-works#at-the-time",
      label: "The four stages drawn on the body, in plain words",
    },
  },

  /** Under the three fields' chart. The second sentence shows only if a step on the chart is a preprint. */
  fieldsCaption: "One time scale for all three. Each line goes on past its latest step.",
  fieldsPreprint: "An open ring marks a preprint, not yet peer reviewed.",

  researchHeading: {
    title: "Preservation buys time. Research puts it to work.",
    link: { href: "/research", label: "Read about the research program" },
  },

  /**
   * Shown under the lede of the vision on /hope: the four directions belong to
   * the wider field, and this line says which part is Cryspar’s. Say what
   * Cryspar does, not what it does not.
   */
  visionOurs: "Our own part is four focused questions, set out on the research page.",
  /** Leads the result under each direction that shows where it begins. */
  visionToday: "Today",

  /**
   * The home page's two kinds of continuity, told as the two futures a plan is
   * made for. The columns keep their items from hope.ts; only the headings and
   * the framing are the home page's own. The asymmetry stays conditional: it is
   * a reason a plan makes sense either way, never a wager about odds. `close`
   * is a fact about how membership works, never a deadline.
   */
  twoFutures: {
    title: "Your family, provided for in either future",
    lede: "If revival never becomes possible, your plan has still provided for the people you love, and your estate passes as you chose. If it does become possible, that future was kept open for you.",
    now: "In place in either future",
    open: "Kept open, in case revival becomes possible",
    close: "Without an arrangement made in life, only the first future exists.",
    /** The same words /hope uses for the same link. */
    link: { href: "/the-choice", label: "See how a plan provides for both futures" },
  },

  /** Beside the button that opens the letters in the portal preview. */
  lettersNote: "Letters you write in the preview stay in this browser only.",

  /** The still from the portal preview beside the letters. Its figures come from the preview’s own sample data. */
  portalGlimpse: {
    sample: "Sample data",
    vault: "Your place in the vault",
    reserve: "Held in reserve for you",
    readiness: "Readiness steps in place",
  },

  /**
   * Testimonials on the home page, just before the prices. Shown only once
   * voices.ts holds real, consented words; until then nothing renders. The
   * lede says how they were gathered, in /membership's words, and presumes
   * nothing about who is quoted.
   */
  voicesHeading: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  /**
   * The procedure is the same in all three; what differs is how far standby
   * reaches, how much support there is and who is covered (membership.ts).
   */
  membershipHeading: {
    title: "One standard of preservation, three ways to arrange it",
    lede: "Every membership includes preservation at −196 °C, long-term care and a plan for the people you love. What changes is how far standby reaches, how much support you have and who is covered. Pay in US dollars or Bitcoin.",
    link: { href: "/membership", label: "Compare the three memberships in full" },
    /** The labelled illustrations on /the-choice. */
    examples: { href: "/the-choice#examples", label: "See example plans for different situations" },
  },

  faqHeading: {
    title: "Asked first, answered plainly",
    link: { href: "/questions", label: "Read every question" },
    /** The questions end with the family; this follows them there, in the words /hope uses. */
    families: { href: "/families#talking", label: "Read how to begin the conversation with your family" },
    /** Under the answers, followed by the numbered marks of the sources they rest on. */
    sources: "Sources for these answers",
  },

  /**
   * The source list at the foot of the home page. Every citation mark on the
   * page is numbered from it, in order of first citation.
   */
  sourcesHeading: {
    title: "Sources",
    lede: "Read the research for yourself. Each number in the text leads here, and each entry links to the publication.",
  },

  closing: {
    title: "Start with a conversation, not a contract.",
    body: "A private consultation is one conversation with no obligation. Bring your physician, your lawyer, your family and every question you have.",
    action: "Request a private consultation",
  },
  /** The home page's closing only: a text link beside the button, for a reader not ready to talk. */
  closingSecondary: { href: "/the-choice", label: "Read about making the choice" },

  footer: {
    line: "Cryopreservation after legal death, gene-editing research and a legacy plan for the people you love.",
    partner: "Bitcoin inheritance with BitWill",
    partnerHref: "https://bitwill.com",
  },

  disclosure:
    "Cryopreservation is an experimental procedure carried out after legal death, not a medical treatment. Revival is not possible with today’s medicine, and no one can promise it. Nothing on this website is medical, legal, tax or financial advice.",
  /** Follows the disclosure in the footer. */
  disclosureLink: { href: "/disclosures", label: "Disclosures and privacy" },
} as const;
