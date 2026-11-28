/**
 * Content schema for cryspar.com.
 *
 * Every module in this folder exports one typed object. Pages render these
 * objects directly, so the word limits in the comments are layout constraints,
 * not suggestions.
 *
 * House rules for every string:
 * - Human cryopreservation is experimental. Never state or imply that revival
 *   will happen. Say plainly what is unknown.
 * - No invented facts about Cryspar (people, numbers, places, approvals).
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
  /** 25–45 words of context, including the honest caveat. */
  detail: string;
  sourceIds: string[];
};

export type ScienceContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /** Why ice is the problem and what turning to glass means. 3 paragraphs of 50–80 words. */
  vitrification: { title: string; paragraphs: string[] };
  /** Exactly four stages, warmest first, ending at −196. */
  stages: DescentStage[];
  /** What the evidence supports, and what nobody knows yet. 4–5 items each. */
  ledger: { established: LedgerItem[]; unknown: LedgerItem[] };
  /** What revival would require that does not exist today. 4 items, body 35–55 words. */
  openProblems: TitledText[];
  /** 6–8 terms. Definitions of 15–30 words. */
  glossary: { term: string; definition: string }[];
  /** 8–14 real publications, every one cited by at least one sourceIds entry. */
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

export type ResearchContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /** What CRISPR is. Exactly two paragraphs of 50–80 words. */
  primer: string[];
  /** Exactly four aims. */
  aims: ResearchAim[];
  /** What gene editing cannot do today. Exactly three, body 30–50 words. */
  limits: TitledText[];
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
  /** 10–12 questions, at least two per topic. */
  faq: (QA & { topic: FaqTopic })[];
  /** 40–70 words. */
  disclosure: string;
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

export type LegacyContent = {
  /** title: 4–9 words. lede: 35–55 words. */
  intro: { title: string; lede: string };
  /** The legal problem. Exactly two paragraphs of 50–80 words. */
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
  /** Three scenarios: never revived, revived, a company no longer exists. Body 40–60 words. */
  outcomes: TitledText[];
  /** 6–8 questions. */
  faq: QA[];
  /** 40–70 words. */
  disclosure: string;
  sources: Source[];
};
