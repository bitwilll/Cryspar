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
   * Why ice is the problem and what turning to glass means. Exactly three
   * paragraphs of 50–80 words, each with its sources; the third names the
   * challenges as the work ahead.
   */
  vitrification: { title: string; paragraphs: { text: string; sourceIds: string[] }[] };
  /** The heading over the four stages. title: 2–6 words. lede: 10–30 words. */
  stagesHeading: { title: string; lede: string };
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
   * problems, in the order of the drawings in ProblemMarks.
   */
  frontier: { title: string; lede: string; problems: FrontierProblem[] };
  /** The band that leads to /hope. title: 3–6 words. body: 20–40 words. action: 2–6 words. */
  hopeLink: { title: string; body: string; action: string };
  /** 6–10 terms. Definitions of 15–30 words. */
  glossary: { term: string; definition: string }[];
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

export type ResearchContent = {
  /** title: 4–9 words. lede: 35–55 words, also the lede of the home page's research section. */
  intro: { title: string; lede: string };
  /** What CRISPR is. Exactly two paragraphs of 50–80 words. */
  primer: ResearchParagraph[];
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
  /** 25–40 words. */
  summary: string;
  /** 3–4 points of up to 16 words each, no trailing full stop. */
  points: string[];
};

/** One side of the two kinds of continuity. */
export type ContinuityColumn = {
  /** 3–7 words, for example "What you put in place now". */
  title: string;
  /** 2–4 items of up to 16 words each, no trailing full stop. */
  items: string[];
};

export type LegacyContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /**
   * Two kinds of continuity: what the plan puts in place now, and what it
   * keeps open. Opens #premise on the legacy page, under the premise heading
   * there; any other page that shows it uses `title` as its heading, so the
   * two never disagree. title: 2–7 words. lede: 20–35 words.
   */
  continuity: {
    title: string;
    lede: string;
    now: ContinuityColumn;
    open: ContinuityColumn;
  };
  /**
   * Why a legacy plan has two parts: what the law does at legal death, and
   * the new legal ground the plan works within. Exactly two paragraphs of
   * 50–80 words.
   */
  premise: string[];
  /** Exactly four. */
  instruments: LegacyInstrument[];
  bitwill: {
    /** 4–9 words. */
    title: string;
    /** 35–55 words. */
    lede: string;
    /** Exactly three, body 25–45 words. */
    principles: TitledText[];
    /** A sequence. Exactly four steps, body 25–45 words. */
    steps: TitledText[];
  };
  /**
   * Three cases the plan holds through, in this order: provided for now; if
   * you return; if a company no longer exists. Lead with what the plan
   * secures. "Return" stays conditional. Body 40–60 words.
   */
  outcomes: TitledText[];
  /**
   * The band that links to letters in the portal preview. Letters are
   * something to try in the preview, not a promised member feature.
   * title: 4–9 words. body: 20–40 words. action: 3–8 words. note: up to 20 words.
   */
  letters: { title: string; body: string; action: string; note: string };
  /**
   * 6–8 questions, answered for the member’s own counsel. The keys line is
   * stated once here and once in the BitWill principles, nowhere else on the
   * page.
   */
  faq: QA[];
  /**
   * The advice note for this page, 40–70 words. It does not restate the
   * experimental status: the site footer carries that.
   */
  disclosure: string;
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

export type HopeContent = {
  /** title: 2–6 words. lede: 35–55 words. No label above the title. */
  intro: { title: string; lede: string };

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
   * N4 and /hope. paragraph: 30–60 words, /hope only. now: 3–4 items; open:
   * 2 items; item title 2–6 words, body 12–30 words. Statements about BitWill
   * keep the “designed to” wording.
   */
  continuity: {
    anchor: string;
    title: string;
    lede: string;
    paragraph: string;
    now: { heading: string; items: TitledText[] };
    open: { heading: string; items: TitledText[] };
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
   * aloud, each matching a claim sourced elsewhere on the page. invitation:
   * up to 10 words.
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
   * The /hope closing, passed to ClosingCall. title: 5–12 words. body: 15–30
   * words. action: the consultation button. secondary: a text link beside it.
   */
  closing: { title: string; body: string; action: string; secondary: HopeLink };

  /** Every source cited in this module, in order of first citation on /hope. */
  sources: Source[];
};
