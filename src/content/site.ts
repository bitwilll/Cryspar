/**
 * Site-wide words: navigation, the hero and the home page's own headings, the
 * closing, the footer and the standing disclosure. Page content lives in the
 * sibling modules. The home sections that make the case for hope (the moving
 * line, the three fields, the vision, the two kinds of continuity, letters and
 * the lineage) render hope.ts, so the home page and /hope never disagree; do
 * not copy their words here.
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
    { href: "/science", label: "Science" },
    { href: "/research", label: "Research" },
    { href: "/membership", label: "Membership" },
    { href: "/legacy", label: "Legacy" },
  ],
  portal: { href: "/dashboard", label: "Member portal" },
  signIn: { href: "/sign-in", label: "Sign in" },
  consultation: { href: "/consultation", label: "Request a consultation" },

  hero: {
    titleLines: ["Beyond one lifetime.", "An afterlife of possibility,", "kept open for tomorrow."],
    lede: "Cryspar preserves you at −196 °C after legal death and keeps a plan in place for the people you love. What comes after is unwritten: medicine not yet invented, a world not yet imagined. Preservation keeps that future open.",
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

  descentHeading: {
    title: "From body temperature to −196 °C",
    lede: "Four stages, each colder than the last, and each protecting the one after it.",
    action: { href: "/science", label: "How preservation works, in detail" },
  },

  /** Under the three fields' chart. The second sentence shows only if a step on the chart is a preprint. */
  fieldsCaption: "One time scale for all three. Each line goes on past its latest step.",
  fieldsPreprint: "An open ring marks a preprint, not yet peer reviewed.",

  researchHeading: {
    title: "Preservation buys time. Research puts it to work.",
    link: { href: "/research", label: "Read about the research program" },
  },

  /**
   * Shown under the lede of the vision on the home page, where Cryspar’s own
   * research questions sit just above it, and on /hope: the four directions
   * belong to the wider field, and this line says which part is Cryspar’s.
   * Say what Cryspar does, not what it does not.
   */
  visionOurs: "Our own part is four focused questions, set out on the research page.",
  /** Leads the result under each direction that shows where it begins. */
  visionToday: "Today",

  /** Beside the button that opens the letters in the portal preview. */
  lettersNote: "Letters you write in the preview stay in this browser only.",

  /** The still from the portal preview beside the letters. Its figures come from the preview’s own sample data. */
  portalGlimpse: {
    sample: "Sample data",
    vault: "Your place in the vault",
    reserve: "Held in reserve for you",
    readiness: "Readiness steps in place",
  },

  membershipHeading: {
    title: "Membership, arranged in life",
    lede: "Three ways to join, each covering preservation, long-term care, research and a plan for the people you love. Bitcoin is accepted.",
    link: { href: "/membership", label: "Compare the three memberships in full" },
  },

  faqHeading: {
    title: "Questions worth asking first",
    link: { href: "/membership#questions", label: "Read every question" },
    /** Under the answers, followed by the numbered marks of the sources they rest on. */
    sources: "Sources for these answers",
  },

  /**
   * The source list at the foot of the home page. Every citation mark on the
   * page is numbered from it, in order of first citation.
   */
  sourcesHeading: {
    title: "Sources",
    lede: "The publications behind the statements above. Numbers match the marks in the text.",
  },

  closing: {
    title: "Start with a conversation, not a contract.",
    body: "A private consultation is one conversation with no obligation. Bring your physician, your lawyer, your family and every question you have.",
    action: "Request a private consultation",
  },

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
