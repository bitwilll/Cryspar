/**
 * Content schema for cryspar.com.
 *
 * Every module in this folder exports one typed object. Pages render these
 * objects directly, so the word limits in the comments are layout constraints,
 * not suggestions.
 *
 * House rules for every string:
 * - Hope is the voice: confident, warm and grounded in published evidence.
 *   The visitor hopes; Cryspar works, plans and cares.
 * - Never state or imply that revival will happen, or is likely by any date.
 *   Facts in the indicative; the future in the conditional (would, could,
 *   might, if). Never "will" about revival, return or waking; no odds, no dates.
 * - State the experimental status only in the site footer, on /disclosures,
 *   beside the membership prices and beside the consultation consent, plus the
 *   one direct answer to "Will this work?". Nowhere else.
 * - Frame open questions as the frontier: the question, where the work stands,
 *   what comes next. Scope notes (species, scale, preprint) sit beside the
 *   claim in a few words, never as the last word of a paragraph.
 * - No invented facts about Cryspar: no people, numbers, places, facilities,
 *   partners, approvals, awards, press, testimonials or results. Every
 *   scientific claim cites a real source; preprints are labelled.
 * - No pressure: no scarcity, urgency, countdowns, guilt or fear.
 * - Sentence case, plain verbs, active voice. No hype, no all-caps.
 * - Plain text only: no markdown, HTML or JSX. Use ’ “ ” and the Unicode
 *   minus sign − for negative numbers (−196 °C).
 */

export type Source = {
  /** Short stable id, for example "fahy-2009". Referenced from sourceIds. */
  id: string;
  /** For example "Fahy GM, Wowk B, Pagotan R, et al." */
  authors: string;
  year: number;
  title: string;
  /** Journal with volume and pages, or the publisher. */
  venue: string;
  /** A working link. Prefer https://doi.org/… */
  url: string;
};

export type QA = {
  /** The question as a member would ask it. */
  q: string;
  /** 35–80 words. Answer first, then context. */
  a: string;
};

export type TitledText = {
  /** 2–7 words. */
  title: string;
  /** 30–60 words unless a narrower limit is given where the field is used. */
  body: string;
};

/* ───────────────────────── Preservation science ───────────────────────── */

export type DescentStage = {
  id: string;
  /** Temperature reached by the end of this stage, in °C. Integer. */
  temperatureC: number;
  /** One or two words naming the stage, for example "Stabilize". */
  phase: string;
  /** When it happens, 2–6 words, for example "The first minutes". */
  window: string;
  /** 4–8 words. */
  title: string;
  /** 30–45 words. Shown on the home page beside the temperature gauge. */
  summary: string;
  /** Exactly two paragraphs of 50–80 words each. Shown on the science page. */
  detail: string[];
  sourceIds: string[];
  /**
   * The stage in plain words, for a first-time reader, beside its drawing on
   * the body (src/components/art/body). title: 2–6 words. what: one sentence
   * of 12–30 words, what happens. why: one sentence of 10–25 words, why it
   * matters. Neither repeats the experimental status, and no new fact
   * appears here that the summary and detail above do not already source.
   * label: the drawing's description for screen readers, 15–35 words.
   */
  plain: { title: string; what: string; why: string; label: string };
};

export type LedgerItem = {
  /** One full sentence of 6–14 words. */
  claim: string;
  /**
   * 25–45 words: what the result shows and what it opens up next. Keep scope
   * notes (species, scale, preprint) to a few words, beside the claim.
   */
  detail: string;
  sourceIds: string[];
};

/** How far one rung of the scale ladder has come, in the wider field. */
export type RungStatus = "routine" | "shown" | "preprint";

/**
 * One rung of the scale ladder: a reported result in which the cold kept
 * cells, tissue or organs, from single cells upward. Structure kept only with
 * a fixative is not a rung, and the frontier is open sky above the last rung,
 * never a rung of its own.
 */
export type ScaleRung = {
  id: string;
  /** 2–5 words naming what was preserved, for example "Early embryos". */
  scale: string;
  /** 12–30 words: the result, in the indicative. */
  result: string;
  /** Up to 10 words on species, scale or kind of evidence, shown under the status. */
  scope?: string;
  /** The year the rung was first reached. */
  year: number;
  /** "preprint" for any rung that rests on a preprint. */
  status: RungStatus;
  /** At least one. */
  sourceIds: string[];
};

/** One open problem, told as work in progress. */
export type FrontierProblem = {
  id: string;
  /** 2–7 words. */
  title: string;
  /** 25–45 words: the question itself. */
  body: string;
  /** "Where it stands": 15–35 words, sourced, in the indicative. */
  standing: string;
  /** "What would come next": 10–30 words, in the conditional. */
  next: string;
  sourceIds: string[];
};

export type ScienceContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /**
   * Why ice is the problem and what turning to glass means. title: 2–7
   * words. lede: 15–30 words with its sources, shown under the title: why
   * the principle matters to the reader. Then exactly three paragraphs of
   * 50–80 words, each with its sources; the third names the challenges as
   * the work ahead.
   */
  vitrification: {
    title: string;
    lede: { text: string; sourceIds: string[] };
    paragraphs: { text: string; sourceIds: string[] }[];
  };
  /**
   * The heading over the four stages. title: 2–6 words. lede: 10–30 words.
   * link: the text link after the last stage, to the page that shows the
   * whole path; its label (4–12 words) names where it goes.
   */
  stagesHeading: { title: string; lede: string; link: { href: string; label: string } };
  /** Exactly four stages, warmest first, ending at −196. */
  stages: DescentStage[];
  /**
   * The scale ladder. title: 4–9 words. lede: 15–35 words. 7–10 rungs ordered
   * by size, smallest first; the frontier is the open sky the figure draws
   * above the last rung, not a rung. close: 15–30 words, the one scope line,
   * following the template "These are [what they are]. They show that…".
   */
  scale: { title: string; lede: string; rungs: ScaleRung[]; close: string };
  /** The heading over the ledger. title: 4–10 words. lede: 15–30 words. */
  evidence: { title: string; lede: string };
  /**
   * What the evidence shows, and the open questions research is working on
   * now. 4–5 items each. The home page shows the first three of each column,
   * so each column leads with its strongest items.
   */
  ledger: { established: LedgerItem[]; frontier: LedgerItem[] };
  /**
   * The frontier: the problems research is working on, each with what is
   * being tried now. title: 4–9 words. lede: 10–25 words. Exactly four
   * problems, in the order of the drawings in ProblemMarks. link: the text
   * link after the problems, to the research questions; label 4–12 words.
   */
  frontier: {
    title: string;
    lede: string;
    problems: FrontierProblem[];
    link: { href: string; label: string };
  };
  /** The band that leads to /hope. title: 3–6 words. body: 20–40 words. action: 2–6 words. */
  hopeLink: { title: string; body: string; action: string };
  /** 6–10 terms. Definitions of 15–30 words. */
  glossary: { term: string; definition: string }[];
  /**
   * The page's closing, passed to ClosingCall under the site's closing title.
   * body: 20–35 words, with no restatement of the experimental status.
   * secondary: the text link set beside the consultation button.
   */
  closing: { body: string; secondary: { href: string; label: string } };
  /**
   * Every source the page cites, oldest first, each cited by at least one
   * sourceIds entry. The home page numbers its marks from this same list.
   */
  sources: Source[];
};

/* ───────────────────────── Gene-editing research ───────────────────────── */

/** How mature the surrounding field is, not how far Cryspar has got. */
export type ResearchMaturity = "demonstrated" | "early" | "speculative";

export type ResearchAim = {
  id: string;
  /** 3–7 words. */
  title: string;
  /** One sentence ending in a question mark. */
  question: string;
  /** 45–70 words on the research direction. Directions and questions, never results. */
  approach: string;
  maturity: ResearchMaturity;
  /** Up to 22 words on what exists in the wider field today. */
  maturityNote: string;
  sourceIds: string[];
};

/** A paragraph of plain text with the sources behind it. */
export type ResearchParagraph = {
  text: string;
  sourceIds: string[];
};

/** One dated step in the pace of gene-editing medicine, in the wider field. */
export type ResearchPaceStep = {
  id: string;
  /** The year it happened. Steps are drawn on a true linear scale of years. */
  year: number;
  /** 3–6 words. */
  title: string;
  /** 15–40 words. Measured results in the indicative; never "cure". */
  body: string;
  /** Up to 10 words of scope (one patient, draft guidance), shown beside the body. */
  scope?: string;
  sourceIds: string[];
};

/** Something gene editing cannot do yet, and where the work stands. */
export type ResearchFrontier = {
  id: string;
  /** 3–7 words, in "not yet" form: lead with the work, not the absence. */
  title: string;
  /** 30–55 words: the question, where the work stands, what comes next. */
  body: string;
  sourceIds: string[];
};

/** One step of the zoom from the body to a cell to DNA. */
export type ResearchZoomStep = {
  /** Picks the step's drawing in src/components/art/body/BodyZoom.tsx. */
  id: "body" | "cell" | "dna";
  /** 2–6 words. */
  title: string;
  /** 20–60 words, in plain words. Facts in the indicative, each sourced. */
  text: string;
  sourceIds: string[];
  /** The step's drawing, described for screen readers: 10–30 words. */
  label: string;
};

export type ResearchContent = {
  /** title: 4–9 words. lede: 35–55 words, also the lede of the home page's research section. */
  intro: { title: string; lede: string };
  /** What CRISPR is. Exactly two paragraphs of 50–80 words. */
  primer: ResearchParagraph[];
  /**
   * #where-it-comes-in: where gene editing comes in, drawn as a zoom from the
   * body (the same figure as the stages) to a cell to DNA. title: 3–9 words.
   * plain: two or three sentences in plain words that open the section and
   * define gene editing. steps: exactly three, body, cell and dna. asks: what
   * our research asks, 35–70 words, directions and questions only, the future
   * in the conditional; never revival. label: the wide drawing described for
   * screen readers, 20–45 words. link: to the four questions.
   */
  zoom: {
    title: string;
    plain: ResearchParagraph;
    steps: ResearchZoomStep[];
    asks: ResearchParagraph;
    label: string;
    link: { href: string; label: string };
  };
  /**
   * How fast the field has moved: 6–8 steps, oldest first, then one scope
   * line of 15–30 words that says what the steps are and what they show.
   */
  pace: { steps: ResearchPaceStep[]; close: string };
  /** Exactly four aims. */
  aims: ResearchAim[];
  /** What gene editing cannot do yet, and where the field is heading. Exactly three. */
  frontier: ResearchFrontier[];
  /** How the research is conducted. 3–4 items, body 25–45 words. */
  principles: TitledText[];
  /**
   * The headings of the page's sections, in page order. Titles 3–9 words;
   * ledes 10–35 words, saying why the section matters to the reader.
   * questions.link: the text link after the aims; label 4–12 words.
   */
  headings: {
    primer: { title: string };
    pace: { title: string; lede: string };
    questions: { title: string; lede: string; link: { href: string; label: string } };
    frontier: { title: string; lede: string };
    principles: { title: string; lede: string };
  };
  /**
   * The page's closing, passed to ClosingCall under the site's closing title.
   * body: 20–35 words, with no restatement of the experimental status.
   * secondary: the text link set beside the consultation button.
   */
  closing: { body: string; secondary: { href: string; label: string } };
  sources: Source[];
};

/* ───────────────────────────── Membership ───────────────────────────── */

export type TierId = "horizon" | "meridian" | "continuum";

export type Tier = {
  id: TierId;
  name: string;
  priceUsd: number;
  /** True when the price is a starting point and shown as "from". */
  priceIsFrom: boolean;
  /** Who it is for, up to 14 words. */
  audience: string;
  /** 25–40 words. */
  summary: string;
  /** 6–8 inclusions of up to 12 words each, no trailing full stop. */
  includes: string[];
};

export type ComparisonRow = {
  /** Up to 6 words. */
  label: string;
  /** One value per tier in the order horizon, meridian, continuum. "Included", "—" or up to 5 words. */
  values: [string, string, string];
};

export type FaqTopic = "science" | "membership" | "money" | "family";

/** A text link within the site. label: 2–9 words that say where it goes, no trailing full stop. */
export type MembershipLink = { href: string; label: string };

/**
 * One thing membership gives, on the side of the value section it belongs
 * to. Only what `tiers`, `comparison` and `journey` already include, named
 * with the memberships that include it. title: 3–7 words. body: 20–40 words.
 */
export type MembershipValueItem = TitledText & {
  /** Where the reader can see it today, if anywhere. */
  link?: MembershipLink;
};

/** A section's heading, its lede and the one link that leads on from it. title: 2–8 words. lede: 10–35 words. */
export type MembershipSectionHeading = { title: string; lede: string; link?: MembershipLink };

/** One membership question. The /membership page groups them by topic. */
export type MembershipFaqItem = QA & {
  topic: FaqTopic;
  /**
   * Its place among the home page questions, 1–6. Exactly six questions
   * carry one, and the home page shows those six in this order.
   */
  home?: number;
  /** Sources for a scientific answer, from `MembershipContent.sources`. */
  sourceIds?: string[];
};

export type MembershipContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /** Exactly three, in the order horizon, meridian, continuum. */
  tiers: Tier[];
  /**
   * What membership gives: first what is yours in life, then what is kept
   * for later. Existing inclusions only; this is not the “From the day you
   * join” band, which waits for the founder. title: 4–10 words. lede: 20–40
   * words. Exactly three items a side. close: the two futures, 25–45 words,
   * in the conditional; it is not a caveat and never restates the
   * experimental status.
   */
  value: {
    title: string;
    lede: string;
    now: { heading: string; items: MembershipValueItem[] };
    later: { heading: string; items: MembershipValueItem[] };
    close: string;
    link: MembershipLink;
  };
  /** The headings of the page's other sections, each with the one link that leads on from it. */
  headings: {
    compare: MembershipSectionHeading;
    joining: MembershipSectionHeading;
    /** Passed to MemberVoices, which shows nothing until real, consented words exist. */
    voices: { title: string; lede: string };
    questions: MembershipSectionHeading;
  };
  /** 8–10 rows. */
  comparison: ComparisonRow[];
  /** Two paragraphs of 40–70 words, then 2 methods with a detail of up to 30 words. */
  payment: {
    title: string;
    paragraphs: string[];
    methods: { name: string; detail: string }[];
  };
  /** What the fee pays for. Exactly four items, body 25–45 words. No percentages. */
  feeCovers: { title: string; lede: string; items: TitledText[] };
  /** Joining, as a sequence. Exactly five steps, body 30–50 words. */
  journey: { title: string; window: string; body: string }[];
  /**
   * 10–12 questions, at least two per topic. “Will this work?” comes first and
   * carries the one direct answer word for word; it is the only answer that
   * states the experimental status.
   */
  faq: MembershipFaqItem[];
  /**
   * The terms statement, word for word, shown directly under the full tier
   * ledger, beside the prices. 40–70 words.
   */
  disclosure: string;
  /** The publications behind the science answers, each cited by a question’s sourceIds. */
  sources: Source[];
};

/* ─────────────────────── Legacy and asset protection ─────────────────────── */

export type LegacyProvider = "cryspar" | "bitwill" | "counsel" | "shared";

export type LegacyInstrument = {
  id: string;
  /** 2–5 words, for example "Will and directives". */
  name: string;
  /** Who delivers it. "counsel" means the member’s own lawyers; "shared" means Cryspar and BitWill each hold a part. */
  provider: LegacyProvider;
  /** 25–45 words. */
  summary: string;
  /** 3–4 points of up to 16 words each, no trailing full stop. */
  points: string[];
  /** Sources for the summary and the points, from `LegacyContent.sources`. May be empty. */
  sourceIds: string[];
};

/** One side of the two kinds of continuity. */
export type ContinuityColumn = {
  /** 3–7 words, for example "What you put in place now". */
  title: string;
  /** 2–4 items of up to 16 words each, no trailing full stop. */
  items: string[];
};

/** A paragraph of plain text with the sources behind it. */
export type LegacyParagraph = {
  text: string;
  /** From `LegacyContent.sources`. May be empty. */
  sourceIds: string[];
};

/** A titled case on the legacy page, with the sources behind it. */
export type LegacyCase = TitledText & {
  /** From `LegacyContent.sources`. May be empty. */
  sourceIds: string[];
};

/**
 * One question, answered for the member’s counsel and family. /questions
 * shows these by their exact `q`, so change a question only together with it.
 */
export type LegacyFaqItem = QA & {
  /** Sources for a legal or factual answer, from `LegacyContent.sources`. */
  sourceIds?: string[];
};

/** A link within the site. label: 2–9 words, sentence case, no trailing full stop. */
export type LegacyLink = { href: string; label: string };

export type LegacyContent = {
  /**
   * title: 4–9 words. lede: 35–55 words. Lead with the people the plan
   * provides for; the possibility comes second and stays conditional.
   */
  intro: { title: string; lede: string };
  /**
   * The two futures the plan is written for, shown straight after the
   * intro. title: 4–9 words. lede: 15–30 words.
   * cases: exactly two, in this order: if revival never becomes possible; if
   * it becomes possible. Body 40–60 words, leading with what the plan
   * secures; "return" stays conditional.
   * note: 20–40 words on why only an arrangement made in life keeps the
   * second future open, stated as a plain fact, never as a deadline.
   * link: to /the-choice.
   */
  futures: {
    title: string;
    lede: string;
    cases: LegacyCase[];
    note: string;
    link: LegacyLink;
  };
  /**
   * Two kinds of continuity: what the plan puts in place now, and what it
   * keeps open. Opens #premise, where `title` is the heading, so any other
   * page that shows it under `title` says exactly what this one does.
   * title: 2–7 words. lede: 20–40 words.
   */
  continuity: {
    title: string;
    lede: string;
    now: ContinuityColumn;
    open: ContinuityColumn;
  };
  /**
   * "Where the law stands": what the law does at legal death, and the new
   * legal ground the plan works within. Exactly two paragraphs of 50–80
   * words.
   */
  premise: LegacyParagraph[];
  /** The heading over the parts. title: 3–7 words. lede: 15–30 words. */
  instrumentsHeading: { title: string; lede: string };
  /** Exactly four. */
  instruments: LegacyInstrument[];
  /**
   * If Cryspar or BitWill no longer exists: shown under who holds what.
   * Company-continuity terms go no further than "your membership agreement
   * sets out what happens". Body 40–60 words.
   */
  companies: LegacyCase;
  /**
   * What each membership puts in place for the plan. The values are read
   * from `membership.comparison`, never restated here, and no price is
   * shown. title: 4–9 words. lede: 25–40 words. rows: the labels of the
   * comparison rows to show, in order. links: one or two.
   */
  byMembership: { title: string; lede: string; rows: string[]; links: LegacyLink[] };
  bitwill: {
    /** 4–9 words. */
    title: string;
    /** 35–55 words. */
    lede: string;
    /** Sources for the lede. */
    sourceIds: string[];
    /** Exactly three, body 25–45 words. */
    principles: TitledText[];
    /** A sequence. Exactly four steps, body 25–45 words. */
    steps: TitledText[];
  };
  /**
   * The band that links to letters in the portal preview. Letters are
   * something to try in the preview, not a promised member feature.
   * title: 4–9 words. body: 20–40 words. action: 3–8 words. note: up to 20
   * words. family: a line of up to 25 words, and a link to /families#talking.
   */
  letters: {
    title: string;
    body: string;
    action: string;
    note: string;
    family: { text: string; link: LegacyLink };
  };
  /** The heading over the questions (4–9 words), and the link to /questions. */
  questions: { title: string; link: LegacyLink };
  /**
   * 8–10 questions, answered for the member’s counsel and family. The keys
   * line is stated once here and once in the BitWill principles, nowhere
   * else on the page.
   */
  faq: LegacyFaqItem[];
  /**
   * The advice note for this page, 40–70 words. It does not restate the
   * experimental status: the site footer carries that.
   */
  disclosure: string;
  /**
   * The closing, passed to ClosingCall. title: 5–12 words. body: 15–30
   * words. action: the consultation button. secondary: a text link beside it.
   */
  closing: { title: string; body: string; action: string; secondary: LegacyLink };
  /** Every source the page cites, in order of first citation on the page. */
  sources: Source[];
};

/* ─────────────────────── Why hope is reasonable ─────────────────────── */

/*
 * One module, hope.ts, feeds both the /hope page and the home sections N1 to
 * N6, so the two never disagree. Citation marks anywhere point to
 * /hope#source-{id}. A section with an `anchor` is rendered on /hope under
 * that id. Unless a field says otherwise: titles 2–8 words, ledes 12–40
 * words, closes up to 25 words.
 */

/** A link within the site. */
export type HopeLink = {
  /** An internal path, for example "/hope#vision". */
  href: string;
  /** 2–9 words, sentence case, no trailing full stop. */
  label: string;
};

/** A dated moment on a timeline, or a case in “Once impossible”. */
export type HopeMoment = {
  /** Stable id. Home sections choose moments by id. */
  id: string;
  /** Where the moment sits on a linear year axis. */
  year: number;
  /** Shown in place of the year when a moment spans two dates. */
  yearLabel?: string;
  /** 3–7 words. */
  title: string;
  /** 15–35 words. Facts in the indicative. */
  body: string;
  /** Up to 10 words on species, scale or kind of evidence, shown beside the body. */
  scope?: string;
  sourceIds: string[];
};

/**
 * How established a rung of the scale ladder is today. "structure": structure
 * kept for study only (a fixative result), shown beside the ladder, never as
 * a rung.
 */
export type HopeRungStatus = "routine" | "shown" | "preprint" | "frontier" | "structure";

/** One rung of the scale ladder. */
export type HopeRung = {
  id: string;
  /** 2–5 words naming the scale, for example "Human eggs". */
  scale: string;
  /** 12–35 words. */
  result: string;
  /** Year of the result the text describes. Absent on the frontier rung. */
  year?: number;
  status: HopeRungStatus;
  /** Up to 14 words. */
  scope?: string;
  /** Empty only on the frontier rung. */
  sourceIds: string[];
};

/** A dated point on one of the three home tracks. */
export type HopeTrackPoint = {
  id: string;
  year: number;
  /** One sentence, 10–25 words. */
  text: string;
  /** Up to 14 words. */
  scope?: string;
  sourceIds: string[];
};

/** One direction of the work, anchored in a result that is real today. */
export type HopeDirection = {
  id: string;
  /** 3–8 words, beginning with "Toward". */
  toward: string;
  /** 12–25 words, in the conditional. */
  vision: string;
  /** Up to 25 words, sourced: where this direction begins today. */
  today: string;
  sourceIds: string[];
};

/** One open problem, shown as work in progress. */
export type HopeProblem = {
  id: string;
  /** 2–6 words. */
  title: string;
  /** 15–30 words, sourced. */
  standsAt: string;
  /** 10–25 words. The next step, never a date. */
  next: string;
  sourceIds: string[];
};

export type HopeLetterRecipient = {
  id: string;
  /** 1–4 words, for example "Your family". */
  to: string;
  /** A first line to write from, 4–14 words. */
  prompt: string;
};

/**
 * One of the figures under the /hope intro: a number the reader can hold on
 * to, and the sourced fact behind it. The fact repeats one told in full
 * further down the page, in the same words where it can.
 */
export type HopeFigure = {
  id: string;
  /** A number and its unit, 1–3 words, for example "30.5 years". */
  figure: string;
  /** 12–22 words, in the indicative. Species and scale in the words themselves. */
  text: string;
  sourceIds: string[];
};

/** One page to read next, at the foot of /hope. */
export type HopeNextItem = {
  id: string;
  /** An internal path. */
  href: string;
  /** The page's own name, as the navigation gives it. It is the link's text. */
  title: string;
  /** 12–25 words: what the reader finds there. */
  body: string;
};

export type HopeContent = {
  /**
   * title: 2–6 words. lede: 35–55 words. No label above the title. figures:
   * exactly three, each cited; their sources come first in `sources`, since
   * they are the first marks on /hope.
   */
  intro: { title: string; lede: string; figures: HopeFigure[] };

  /**
   * N1 and /hope. 5–8 moments in date order. close: the timeline’s scope
   * line. home: the four moments N1 shows, and N1’s link.
   */
  line: {
    anchor: string;
    title: string;
    lede: string;
    moments: HopeMoment[];
    close: string;
    home: { momentIds: string[]; link: HopeLink };
  };

  /** /hope only. 5–6 cases in date order. close: up to 12 words. */
  onceImpossible: {
    anchor: string;
    title: string;
    lede: string;
    cases: HopeMoment[];
    close: string;
  };

  /**
   * /hope only: the scale ladder. The recovery rungs, from single cells to whole organs;
   * the frontier is open sky, not a rung. A result that keeps structure only
   * (status "structure") is shown beside the ladder, never on it. 8–10 rungs
   * in all. statusLabels: 1–5 words each. nature: up to three items. close:
   * the ladder’s scope line.
   */
  cold: {
    anchor: string;
    title: string;
    lede: string;
    statusLabels: Record<HopeRungStatus, string>;
    rungs: HopeRung[];
    nature: { title: string; items: HopeMoment[] };
    close: string;
  };

  /** /hope only. Exactly four problems. labels: the two field headings. */
  frontier: {
    anchor: string;
    title: string;
    lede: string;
    labels: { standsAt: string; next: string };
    problems: HopeProblem[];
    link: HopeLink;
  };

  /**
   * Home N2 only. Exactly three fields of three points each, in date order,
   * on one shared linear year axis. close: up to 20 words, the scope line.
   */
  tracks: {
    title: string;
    lede: string;
    fields: { id: string; name: string; points: HopeTrackPoint[] }[];
    close: string;
    links: HopeLink[];
  };

  /**
   * N3 and /hope. Exactly four directions. paragraph: 50–80 words, /hope
   * only. home: the link N3 shows.
   */
  vision: {
    anchor: string;
    title: string;
    lede: string;
    paragraph: string;
    directions: HopeDirection[];
    close: string;
    home: { link: HopeLink };
  };

  /**
   * N4 and /hope. paragraph: 30–60 words, /hope only: the two futures, in
   * the conditional. now: 3–4 items; open: 2 items; item title 2–6 words,
   * body 12–30 words. Statements about BitWill keep the “designed to”
   * wording. choice: the link to /the-choice, shown on /hope before `link`;
   * the home page may show it too.
   */
  continuity: {
    anchor: string;
    title: string;
    lede: string;
    paragraph: string;
    now: { heading: string; items: TitledText[] };
    open: { heading: string; items: TitledText[] };
    choice: HopeLink;
    link: HopeLink;
  };

  /**
   * N5 and /hope. Exactly three recipients. note: up to 16 words, /hope only.
   * Letters are something to try in the portal preview, not a promised
   * member feature. home.portal: the link beside the portal glimpse.
   */
  letters: {
    anchor: string;
    title: string;
    lede: string;
    note: string;
    recipients: HopeLetterRecipient[];
    action: HopeLink;
    home: { portal: HopeLink };
  };

  /**
   * Optional, /hope only. Exactly three short lines a visitor could say
   * aloud: the first two each match a claim sourced elsewhere on the page;
   * the third is a personal choice, not evidence, and the lede says which is
   * which. invitation: up to 10 words.
   */
  words?: {
    anchor: string;
    title: string;
    lede: string;
    lines: string[];
    invitation: string;
    link: HopeLink;
  };

  /**
   * Optional: N6 and /hope. 4–6 moments in date order. No other organization
   * named and no member counts. close: the timeline’s scope line.
   */
  lineage?: {
    anchor: string;
    title: string;
    lede: string;
    moments: HopeMoment[];
    close: string;
  };

  /**
   * /hope only: where to go next, after the last part of the case and before
   * the sources. title: 2–8 words. lede: 12–30 words, never a push. items:
   * exactly three pages, /the-choice and /how-it-works among them.
   */
  next: {
    anchor: string;
    title: string;
    lede: string;
    items: HopeNextItem[];
  };

  /**
   * The /hope closing, passed to ClosingCall. title: 5–12 words. body: 15–30
   * words. action: the consultation button. secondary: a text link beside it.
   */
  closing: { title: string; body: string; action: string; secondary: HopeLink };

  /** Every source cited in this module, in order of first citation on /hope. */
  sources: Source[];
};

/* ───────────── Member voices ───────────── */

/**
 * A testimonial: the words of a real member, a member's family or an
 * adviser, published with their written consent. Never write one. A
 * testimonial from someone who does not exist, or who has not used Cryspar,
 * is a fake review under the FTC's rule on consumer reviews and testimonials
 * (16 CFR Part 465, 2024) and under similar laws in the UK and the EU. Only
 * the founder adds entries, from signed consent forms.
 */
export type MemberVoice = {
  /** Their own words. Edit only for length, and only with their approval. */
  quote: string;
  /** As they agreed to be named: a full name, a first name and initial, or a description such as "A member in Singapore". */
  name: string;
  /** For example "Meridian member since 2026" or "Daughter of a member". */
  context?: string;
  /** Who is speaking. Advisers and family must be identified as such. */
  relationship: "member" | "family" | "adviser";
  /** The date written consent was given, as YYYY-MM-DD. Required. */
  consentOn: string;
  /** Any payment, discount, employment or other connection to Cryspar, disclosed beside the quote. */
  connection?: string;
};

/* ───────────── New pages ─────────────
 * Each block below belongs to one page. Its owner replaces the stub between
 * its BEGIN and END lines and edits nothing else in this file.
 */

/* BEGIN how-it-works (/how-it-works) */

/*
 * /how-it-works: the whole path in three parts, from a first conversation to
 * long-term care. Every step restates what membership.ts, legacy.ts and
 * science.ts already say, and adds no service, inclusion, timing, place or
 * person. The four stages are science.ts's own: temperature, name, timing,
 * summary and sources. Each part closes with one membership.ts question,
 * shown word for word.
 */

/** The three parts, in order. Each id is its section's anchor; other pages link to them. */
export type HowItWorksPartId = "in-life" | "at-the-time" | "long-term";

/** A link within the site. label: 2–9 words that say exactly where it goes. */
export type HowItWorksLink = { href: string; label: string };

/** One part of the path: a column in the overview, and the heading of its own section. */
export type HowItWorksPart = {
  id: HowItWorksPartId;
  /** 3–6 words. The overview column and the section heading both use it. */
  title: string;
  /** When it happens, 2–6 words. */
  window: string;
  /** In the overview, 20–35 words. */
  summary: string;
  /** The overview's link down to the section, 3–7 words. */
  jump: string;
  /** The section's lede, 20–45 words. */
  lede: string;
};

/** A step taken in life, as membership.ts ("How joining works") and legacy.ts describe it. */
export type HowItWorksStep = {
  /** Also picks the step's sign in src/components/art/how-it-works/InLifeMarks.tsx; a new id draws none. */
  id: string;
  /** 2–7 words. */
  title: string;
  /** When it happens, 2–6 words. */
  window: string;
  /** 30–50 words. Says who takes the step with you. */
  body: string;
  link?: HowItWorksLink;
  /** Up to 20 words, under the link. */
  note?: string;
};

/** A paragraph of plain text and the sources behind any science in it. */
export type HowItWorksParagraph = { text: string; sourceIds?: string[] };

/** One of the things that carry on over the long term. */
export type HowItWorksCarryOn = {
  id: string;
  /** 2–6 words. */
  title: string;
  /** 1–3 paragraphs of 10–45 words. Sources from science.ts. */
  paragraphs: HowItWorksParagraph[];
  link?: HowItWorksLink;
};

export type HowItWorksContent = {
  /** title: 4–9 words. lede: 35–55 words. No label above the title. */
  intro: { title: string; lede: string };
  /** For search results and shared links. title: 1–4 words. description: 120–160 characters. */
  meta: { title: string; description: string };
  /**
   * The three parts at a glance. title: 3–8 words. lede: 20–45 words.
   * Exactly three parts, in the order of HowItWorksPartId.
   */
  overview: { title: string; lede: string; parts: HowItWorksPart[] };
  /**
   * #in-life. 6–8 steps, in order. then: up to 16 words after the last
   * step. question: the exact `q` of a question in membership.ts.
   */
  inLife: { steps: HowItWorksStep[]; then: string; question: string };
  /**
   * #at-the-time. The four stages are science.ts's own (temperature, timing,
   * sources and their plain words), so they agree with the home page and
   * /science. stagesNote:
   * up to 14 words under the stages. transport and family: 20–45 words each.
   * detail: the link to the stages on /science. question: the exact `q` of
   * a question in membership.ts.
   *
   * plain: the whole procedure in plain words, over the stages drawn on the
   * body. title: 3–8 words. text: two or three sentences, 40–75 words, that
   * say once that it begins only after legal death and define
   * cryoprotectant and vitrification. Each stage then shows its own `plain`
   * words from science.ts beside its drawing.
   */
  atTheTime: {
    plain: { title: string; text: string; sourceIds: string[] };
    stagesNote: string;
    transport: string;
    family: { text: string; link: HowItWorksLink };
    detail: HowItWorksLink;
    question: string;
  };
  /**
   * #long-term. Exactly three things that carry on: the care, the legacy
   * plan and the research. open: where the path leads after that, 25–45
   * words, in the conditional. question: the exact `q` of a question in
   * membership.ts. questions: the link to /questions.
   */
  longTerm: {
    carryOn: HowItWorksCarryOn[];
    open: { text: string; link: HowItWorksLink };
    question: string;
    questions: HowItWorksLink;
  };
  /**
   * The numbered list at the foot of the page, of every source cited above,
   * in order of first citation. title: 1–3 words. lede: 10–25 words.
   */
  sourcesHeading: { title: string; lede: string };
  /**
   * The heading for <MemberVoices />, which renders nothing until
   * src/content/voices.ts holds real, consented words. title: 2–6 words.
   * lede: 10–25 words on consent and disclosure, claiming nothing more.
   */
  voices: { title: string; lede: string };
  /**
   * Passed to ClosingCall. title: 5–12 words. body: 15–30 words. action:
   * the consultation button. secondary: the link to /the-choice.
   */
  closing: { title: string; body: string; action: string; secondary: HowItWorksLink };
};
/* END how-it-works */

/* BEGIN the-choice (/the-choice) */

/*
 * /the-choice, "Making the choice": the case for keeping the possibility
 * open, made in the conditional. Two futures, both provided for: if revival
 * never becomes possible, the plan has still provided for the people you
 * love; if one day it does, the possibility was kept open; without an
 * arrangement made in life, only the first future exists. Never odds, never
 * a date, never a wager. Unless a field says otherwise: titles 2–9 words,
 * ledes 10–35 words.
 */

/** A text link within the site. label: 2–9 words that say exactly where it goes, no trailing full stop. */
export type ChoiceLink = { href: string; label: string };

/**
 * One of the two futures a plan is made for. title: the condition, 4–8
 * words, beginning with "If". Items: title 3–8 words, body 15–35 words. The
 * first item is the same in both futures: the people you love, provided for.
 */
export type ChoiceFuture = { title: string; items: TitledText[] };

/**
 * One fact behind the second future, told in the words /hope or /science
 * already uses, with the same sources. figure: the number, up to 10
 * characters. text: 10–30 words, in the indicative, with its scope (species,
 * scale) in the sentence.
 */
export type ChoiceFigure = { id: string; figure: string; text: string; sourceIds: string[] };

/** The four things preservation rests on, each put in place in life. Keys the drawing in GroundworkMarks. */
export type ChoiceGroundworkId = "consent" | "standby" | "documents" | "funding";

export type ChoiceGroundwork = {
  id: ChoiceGroundworkId;
  /** 2–5 words. */
  title: string;
  /** 25–45 words. Plain facts from membership.ts and legacy.ts, never a deadline. */
  body: string;
};

/** The three parts of membership that are yours while you live. Keys the drawing in InLifeMarks. */
export type ChoiceInLifeId = "plan" | "team" | "documents";

/** One part of membership you have while you live: an inclusion membership.ts already states. body: 20–40 words. */
export type ChoiceInLifeItem = TitledText & { id: ChoiceInLifeId };

/** The situations the example plans illustrate. Keys the drawing in ExampleMarks. */
export type ChoiceExampleId = "bitcoin" | "borders" | "household" | "later";

/**
 * An example plan: an illustration of how a plan can come together, never a
 * member's story. No names, no quotation marks, no feelings, opinions or
 * outcomes: only the situation, the membership that would fit, the legacy
 * parts that would apply and what the family would receive. Every part
 * matches membership.ts and legacy.ts.
 */
export type ChoiceExample = {
  id: ChoiceExampleId;
  /** The situation, 3–7 words. */
  title: string;
  /** 12–35 words: the facts of the situation only. */
  situation: string;
  /** The membership that would fit. The page shows its name from membership.ts. */
  tier: TierId;
  /** 10–30 words: why it fits, in membership.ts's own terms. */
  fit: string;
  /** 2–4 legacy parts from legacy.ts, up to 14 words each, no trailing full stop. */
  parts: string[];
  /** 15–40 words: what the family would receive, in the conditional. */
  family: string;
};

/** One of the hard questions, answered briefly and truthfully. */
export type ChoiceQuestion = {
  /** Stable id, used for the heading's id. */
  id: string;
  /** The question as a visitor would ask it. */
  q: string;
  /** 35–80 words. The answer first. */
  a: string;
  /** 0–1 links onward, to the page that answers it in full. */
  links: ChoiceLink[];
};

export type TheChoiceContent = {
  /** The page's name in its <title> and share card, as site.explore gives it. 1–4 words. */
  metaTitle: string;
  /**
   * title: the page's h1, 2–6 words: the page's case, not its name.
   * lede: 35–55 words, beginning with what the reader wants.
   */
  intro: { title: string; lede: string };
  /** The page's description for search and sharing, 20–30 words. */
  description: string;
  /** The label over the list of the page's sections under the intro, 1–4 words. */
  contents: string;
  /**
   * The asymmetry. lede: 20–40 words. without: the case with no arrangement,
   * body 12–30 words. close: up to 30 words, set large; it asks for no view
   * on the odds, only openness, never repeats the h1 and never states odds.
   * evidence: what makes
   * the second future worth keeping open, as facts about preservation only,
   * never about revival: exactly three figures, and the link to the science.
   */
  futures: {
    anchor: string;
    title: string;
    lede: string;
    never: ChoiceFuture;
    open: ChoiceFuture;
    without: TitledText;
    close: string;
    evidence: { title: string; figures: ChoiceFigure[]; link: ChoiceLink };
  };
  /** Why membership can only be arranged in life. Exactly four items, as plain facts, with no urgency. */
  groundwork: {
    anchor: string;
    title: string;
    lede: string;
    items: ChoiceGroundwork[];
    link: ChoiceLink;
  };
  /**
   * What membership gives you in life: existing inclusions only, never the
   * founder's "From the day you join" band. Exactly three items, body 20–40
   * words.
   */
  inLife: {
    anchor: string;
    title: string;
    lede: string;
    items: ChoiceInLifeItem[];
    link: ChoiceLink;
  };
  /**
   * #examples, the only place on the site for example plans. lede: opens the
   * section in body text, saying they are illustrations of how a plan can
   * come together, not stories of real members. label: the word set on every
   * example, 1–2 words. fields: the names of each example's three parts.
   * 3–4 examples.
   */
  examples: {
    anchor: "examples";
    title: string;
    lede: string;
    label: string;
    fields: { fit: string; parts: string; family: string };
    items: ChoiceExample[];
    link: ChoiceLink;
  };
  /**
   * The cost, in proportion. The page shows what the fee pays for and the
   * prices from membership.ts, with the terms beside the prices. paragraphs:
   * exactly two of 25–60 words. feeHeading, pricesHeading: 2–6 words.
   */
  cost: {
    anchor: string;
    title: string;
    lede: string;
    paragraphs: string[];
    feeHeading: string;
    pricesHeading: string;
    link: ChoiceLink;
  };
  /**
   * The hard questions: exactly five. lede: a sourced fact (up to 12 words)
   * and the text after it (10–25 words). "What if I change my mind?" carries
   * the membership answer to "Can I change my mind?", word for word, without
   * its opening "Yes.". /questions shows the answers with the ids
   * "never-works" and "selfish" from here, so keep those ids.
   */
  questions: {
    anchor: string;
    title: string;
    lede: { fact: string; sourceIds: string[]; text: string };
    items: ChoiceQuestion[];
    link: ChoiceLink;
  };
  /** Passed to MemberVoices, which shows nothing until real, consented words exist. */
  voices: { title: string; lede: string };
  /** The source list's heading and the line under it, 8–25 words. */
  sourcesHeading: { title: string; lede: string };
  /** Passed to ClosingCall. title: 5–12 words. body: 15–30 words. action: the consultation button. */
  closing: { title: string; body: string; action: string; secondary: ChoiceLink };
  /** Every source cited on the page, in order of first citation, each copied exactly from another site list. */
  sources: Source[];
};
/* END the-choice */

/* BEGIN families (/families) */

/*
 * /families, "For families": the family question, answered with love and
 * practicality. Every service named here is one membership.ts or legacy.ts
 * already names, in the same words; nothing is added. Two answers are shown
 * word for word from those modules, found by their exact question, so the
 * pages never disagree. Testimonials appear only through <MemberVoices />.
 * Unless a field says otherwise: titles 2–8 words, ledes 15–40 words.
 */

/** A link within the site. label: 2–9 words that say where it goes, sentence case, no full stop. */
export type FamilyLink = { href: string; label: string };

/** A titled block of plain text. title: 2–8 words. body: 15–45 words. */
export type FamilyNote = { title: string; body: string };

/**
 * A question and its answer, word for word from the membership or legacy FAQ,
 * found by the exact question, with the sources the answer cites there. Shown
 * open, under the question. Never written here: if the question is not found,
 * the page leaves the answer out rather than show a copy that could drift.
 */
export type FamilyAnswer = { q: string; a: string; sourceIds?: string[] };

/** One thing the family gains. `id` picks its sign in art/families/GainMarks. */
export type FamilyGain = {
  id: "provided" | "wishes" | "team" | "letters";
  /** 2–7 words. */
  title: string;
  /** 25–45 words. Only inclusions membership.ts and legacy.ts already name. */
  body: string;
  /** Sources for a claim in the body, from `FamiliesContent.sources`. */
  sourceIds?: string[];
};

/** One step in starting the conversation, given as advice. */
export type FamilyTalkStep = {
  /** 2–6 words, for example "Begin with why". */
  title: string;
  /** 15–40 words. */
  body: string;
  /** One link onward, for the reader who wants the detail. */
  link?: FamilyLink;
  /** Sources for a historical or scientific claim in the body, from `FamiliesContent.sources`. */
  sourceIds?: string[];
};

/** One way a family can hold membership. `id` picks its sign in art/families/WayMarks. */
export type FamilyWay = {
  id: "own-name" | "household";
  /** 2–7 words. */
  title: string;
  /** 20–50 words, in membership.ts’s own terms. */
  body: string;
};

/** A first line to write a letter from. Never set in quotation marks: it is a prompt, not a quote. */
export type FamilyLetterPrompt = {
  /** 1–3 words, for example "Your children". */
  to: string;
  /** 3–10 words. */
  prompt: string;
};

export type FamiliesContent = {
  /** The page’s name in menus, its <title> and its share card. description: 20–35 words. */
  meta: { title: string; description: string };
  /** title: 3–8 words, the page’s h1. lede: 35–55 words. link: the jump to #talking. */
  intro: { title: string; lede: string; link: FamilyLink };
  /**
   * What the family gains. lede: the asymmetry, in the conditional. Exactly
   * four items, in the order provided, wishes, team, letters. question: the
   * legacy FAQ answer to “What will my family have to do?”, word for word.
   * link: to /legacy.
   */
  gains: {
    anchor: string;
    title: string;
    lede: string;
    items: FamilyGain[];
    question?: FamilyAnswer;
    link: FamilyLink;
  };
  /**
   * Starting the conversation, under the anchor other pages link to. 4–6
   * steps. words: the pointer to “Words for when someone asks” on /hope; the
   * page builds its href from hope.words, so the two cannot drift apart.
   */
  talking: {
    anchor: "talking";
    title: string;
    lede: string;
    steps: FamilyTalkStep[];
    words: { title: string; body: string; label: string };
  };
  /**
   * Arranging it together: exactly two ways, in the order own-name,
   * household; then consent, which applies to both: a title of 3–7 words and
   * exactly two notes, from the membership FAQ. links: one or two, the first
   * to /membership.
   */
  together: {
    anchor: string;
    title: string;
    lede: string;
    ways: FamilyWay[];
    consent: { title: string; notes: FamilyNote[] };
    links: FamilyLink[];
  };
  /**
   * If someone objects. context: one sentence of 15–35 words on why it
   * matters in practice. helps: exactly three. change: the membership FAQ
   * answer to “Can I change my mind?”, word for word.
   */
  disagree: {
    anchor: string;
    title: string;
    lede: string;
    context: string;
    helps: FamilyNote[];
    change?: FamilyAnswer;
    link: FamilyLink;
  };
  /**
   * Letters forward. Letters are something to try in the portal preview, not
   * a promised member feature. body: 25–45 words. promptsLabel: up to 10
   * words, saying the prompts are first lines to write from. Exactly three
   * prompts. note: up to 30 words, about the preview.
   */
  letters: {
    anchor: string;
    title: string;
    body: string;
    promptsLabel: string;
    prompts: FamilyLetterPrompt[];
    action: FamilyLink;
    note: string;
  };
  /**
   * Passed to <MemberVoices />, which shows nothing until real, consented
   * words exist. title: 2–6 words. lede: up to 25 words, claiming nothing
   * about who the speakers are.
   */
  voices: { title: string; lede: string };
  /**
   * Passed to ClosingCall. title: 5–12 words. body: 15–35 words. action: the
   * consultation button, word for word. secondary: a text link beside it.
   */
  closing: { title: string; body: string; action: string; secondary: FamilyLink };
  /**
   * Every source the page cites, in order of first citation on the page, each
   * object copied exactly from the module that first cites it.
   */
  sources: Source[];
};
/* END families */

/* BEGIN questions (/questions) */

/*
 * /questions, "All questions": the complete answer hub, in seven topics.
 * Questions already answered on /membership and /legacy appear by reference,
 * so their answers and sources stay those pages’ own, and “Will this work?”
 * reads word for word as it does there. New answers follow the house rules
 * above, put the answer first and cite only sources already on the site.
 */

/** The seven topics of /questions. The id picks the topic’s sign. */
export type QuestionsTopicId =
  | "science"
  | "procedure"
  | "membership"
  | "family"
  | "legacy"
  | "beliefs"
  | "about";

/**
 * A link onward from /questions. label: 3–9 words that say exactly where it
 * goes, with no arrow. An href that starts with "http" opens in a new tab.
 */
export type QuestionsLink = { href: string; label: string };

/**
 * A question already answered on another page, shown on /questions by its
 * exact question text. Its answer and its sources come from that page’s
 * module, so the two pages never disagree. Never copy such an answer here.
 */
export type QuestionsReference = {
  /** The module that answers it: membership.faq or legacy.faq. */
  from: "membership" | "legacy";
  /** Its `q` in that module, character for character. */
  q: string;
  /** Optional: one link shown under the answer. */
  link?: QuestionsLink;
  /**
   * Show the three membership prices under the answer, read from
   * membership.tiers, with the terms statement (membership.disclosure)
   * directly beside them, as everywhere the prices appear. Only for the
   * question about cost.
   */
  prices?: true;
};

/** A question answered on /questions itself. a: 35–80 words, answer first. */
export type QuestionsAnswer = QA & {
  /**
   * The sources of a scientific answer, by id. Each id names a source already
   * on the site, in science.ts, hope.ts, research.ts, membership.ts or
   * legacy.ts, and the page shows that source object exactly as it is there.
   */
  sourceIds?: string[];
  /** Optional: one link shown under the answer. */
  link?: QuestionsLink;
};

export type QuestionsTopic = {
  id: QuestionsTopicId;
  /** The section’s anchor on /questions, for example "the-science". */
  anchor: string;
  /** 2–5 words. */
  title: string;
  /** One or two sentences, 10–25 words. */
  lede: string;
  /** In reading order: questions answered on other pages, by reference, and new ones. */
  items: Array<QuestionsReference | QuestionsAnswer>;
  /** The page that covers the topic in depth. */
  link: QuestionsLink;
};

export type QuestionsContent = {
  /** The page’s <title> and share card. title: 1–4 words. description: 120–160 characters. */
  meta: { title: string; description: string };
  /** title: 4–9 words, the page’s h1. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /**
   * The hardest questions, linked from the top of the page so a visitor can
   * go straight to them. Up to four exact question texts of questions on the
   * page. title: 3–8 words.
   */
  hardest: { title: string; questions: string[] };
  /**
   * Exactly seven topics, in the order science, procedure, membership,
   * family, legacy, beliefs, about: 25–40 questions in all. Every question
   * in membership.faq and legacy.faq appears once, by reference. A question
   * added there later and not referenced here is still shown, at the end of
   * its nearest topic, so none is ever left out.
   */
  topics: QuestionsTopic[];
  /** Passed to MemberVoices, which shows nothing until real, consented words exist. */
  voices: { title: string; lede: string };
  /**
   * The numbered source list at the foot, also the last entry of the topic
   * index. title: 1–4 words. lede: 12–30 words.
   */
  sources: { title: string; lede: string };
  /**
   * The closing, passed to ClosingCall. title: 5–12 words. body: 15–30
   * words. action: the consultation button. secondary: a text link beside it.
   */
  closing: { title: string; body: string; action: string; secondary: QuestionsLink };
};
/* END questions */

/* BEGIN about (/about) */
/*
 * /about builds trust from what the rest of the site already says. It names
 * no people, places, facilities, dates of founding or figures about Cryspar.
 * Every service, practice and statement about BitWill restates
 * membership.ts, legacy.ts, science.ts, site.ts or /disclosures, and every
 * fact of evidence repeats hope.ts with the same source; nothing on this page
 * is new.
 */

/** A link within the site, or to bitwill.com. label: 2–9 words, says where it goes, no trailing full stop. */
export type AboutLink = { href: string; label: string };

/** A paragraph and the sources behind it. Empty `sourceIds` only for a paragraph that makes no factual claim. */
export type AboutParagraph = { text: string; sourceIds: string[] };

/** One of the three kinds of work, each with the page that tells it in full. */
export type AboutWork = {
  id: "preservation" | "research" | "legacy";
  /** 2–7 words. */
  title: string;
  /** 30–50 words. Only what membership.ts, science.ts and legacy.ts already say. */
  body: string;
  link: AboutLink;
};

/** A view Cryspar holds: never a new promise, service or caveat. */
export type AboutBelief = {
  id: "evidence" | "plain" | "dignity" | "family";
  /** The belief, one sentence of 4–10 words, ending in a full stop. */
  title: string;
  /** 25–45 words: what the belief means in practice, from what the site already states. */
  body: string;
};

/** A practice the site already states, with a link to where it is set out in full. */
export type AboutPractice = {
  id: "sources" | "consultation" | "counsel" | "payment" | "keys" | "privacy";
  /** 2–6 words. */
  title: string;
  /** 20–40 words, restating the page the link opens. */
  body: string;
  link: AboutLink;
};

export type AboutContent = {
  /** For the page’s metadata. description: 20–35 words. */
  meta: { title: string; description: string };
  /**
   * title: 4–9 words, the reason Cryspar exists. lede: 35–55 words: the two
   * aims and the work behind each. No label above the title.
   */
  intro: { title: string; lede: string };
  /**
   * Why Cryspar exists: the want, the evidence, the work, in that order.
   * title: 4–11 words. Exactly three paragraphs of 35–60 words; any with a
   * factual claim carries its sources. link: onward to the evidence.
   */
  why: { title: string; paragraphs: AboutParagraph[]; link: AboutLink };
  /** What we do. title: 3–8 words. lede: 12–30 words. Exactly three, in this order: preservation, research, legacy. */
  work: { title: string; lede: string; items: AboutWork[] };
  /** What we believe. title: 3–8 words. lede: 8–25 words. Exactly four. */
  beliefs: { title: string; lede: string; items: AboutBelief[] };
  /**
   * How we work. title: 3–8 words. lede: 12–30 words. Exactly six, each a
   * practice the site already states, with a link to where it does.
   */
  practices: { title: string; lede: string; items: AboutPractice[] };
  /**
   * BitWill, exactly as legacy.ts describes it, keeping its “designed to”
   * wording. title: 2–6 words. lede: 35–55 words, with its sources. Exactly
   * four points, body 15–35 words. tiers: what each membership includes, as
   * membership.ts says, 15–30 words. The keys line is not repeated here: the
   * practices state it.
   */
  partner: {
    title: string;
    lede: AboutParagraph;
    points: TitledText[];
    tiers: string;
    link: AboutLink;
    site: AboutLink;
  };
  /**
   * The heading for <MemberVoices />, which shows nothing until real,
   * consented testimonials are added to voices.ts. Never quotes of its own.
   * title: 2–6 words. lede: 10–25 words, saying how the words are published.
   */
  voices: { title: string; lede: string };
  /** Passed to ClosingCall. title: 5–12 words. body: 15–30 words. action: the consultation button. */
  closing: { title: string; body: string; action: string; secondary: AboutLink };
  /** Every source cited on the page, in order of first citation, each copied exactly from another module. */
  sources: Source[];
};
/* END about */
