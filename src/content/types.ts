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

/** A link within the site. label: 2–9 words that say exactly where it goes. */
export type ScienceLink = { href: string; label: string };

/** One temperature on the scale: what stops, or changes, there. */
export type ColdMark = {
  id: string;
  /** Whole degrees Celsius, from 37 down to −196. */
  celsius: number;
  /** 1–4 words. */
  name: string;
  /** Up to 14 words. */
  text: string;
  sourceIds: string[];
};

/** One result. */
export type EvidenceRow = {
  id: string;
  year: number;
  /** One sentence of up to 15 words, in the indicative. */
  text: string;
  /** Species, scale and kind of evidence: up to 14 words. Say “preprint” where it is one. */
  scope?: string;
  sourceIds: string[];
};

/** Results at one scale. status: how far that scale has come, 2–4 words. */
export type EvidenceGroup = { id: string; title: string; status: string; rows: EvidenceRow[] };

/** One open problem. text: what would have to be done. today: how far it has come. */
export type OpenProblem = {
  id: string;
  /** One sentence of up to 15 words that begins with its verb. */
  text: string;
  /** Up to 25 words, in the indicative. It follows “So far:”, so it starts in lower case. */
  today: string;
  sourceIds: string[];
};

export type ScienceContent = {
  /** For search results and shared links. title: 1–4 words. description: 110–160 characters. */
  meta: { title: string; description: string };
  intro: { title: string; lede: string; link: ScienceLink };
  /** Ice against glass, over the drawing of both (src/components/art/science/Molecules.tsx). */
  ice: {
    title: string;
    text: string;
    sourceIds: string[];
    ice: { title: string; text: string };
    glass: { title: string; text: string };
  };
  /**
   * The temperature scale (src/components/art/science/ColdScale.tsx). before
   * and after: the sentence around the time it works out, which ends in the
   * temperature. beyond: the line it adds once that time passes `years`.
   * Marks, warmest first; the first is 37 and the last −196, its two ends.
   */
  cold: {
    title: string;
    text: string;
    before: string;
    after: string;
    beyond: { text: string; years: number; sourceIds: string[] };
    control: string;
    note: string;
    noteSourceIds: string[];
    marks: ColdMark[];
  };
  /** #stages. Exactly four lines, one for each stage of /how-it-works, in order. */
  protects: {
    title: string;
    lines: { celsius: 10 | 0 | -130 | -196; text: string; sourceIds: string[] }[];
    link: ScienceLink;
  };
  /**
   * #evidence. Groups from the smallest scale up. The last rung is the whole
   * person (#open-problems): what would have to be solved, in the conditional.
   * open: the word that stands there in the place of a year.
   */
  evidence: {
    title: string;
    lede: string;
    groups: EvidenceGroup[];
    frontier: {
      title: string;
      status: string;
      lede: string;
      open: string;
      today: string;
      problems: OpenProblem[];
      link: ScienceLink;
    };
  };
  /**
   * #memory. drawing: the caption under the line of brain activity, which is a
   * drawing and says so. cold and warm: its two ends and its middle.
   */
  memory: {
    title: string;
    text: string;
    close: string;
    sourceIds: string[];
    drawing: { warm: string; cold: string; rewarmed: string; caption: string; sourceIds: string[] };
    link: ScienceLink;
  };
  /** Passed to ClosingCall. */
  closing: { title: string; body: string; action: string; secondary: ScienceLink };
  /** Every source the page cites, oldest first. Each is linked to as #source-<id>. */
  sources: Source[];
};

/* ───────────────────────── Gene-editing research ───────────────────────── */

/** A result in the wider field, at its true year on the page's time scale. */
export type ResearchPoint = {
  id: string;
  year: number;
  /** 8–18 words, in the indicative. Species and scale in the words themselves. */
  text: string;
  /** "preprint" is drawn as an open ring and labelled in words. */
  kind?: "preprint";
  sourceIds: string[];
};

/** One question of our own, and what the wider field already knows. */
export type ResearchQuestion = {
  id: string;
  /** One sentence ending in a question mark, set large. */
  question: string;
  /** 25–45 words: what is known, then what we ask. Never a result of ours. */
  body: string;
  sourceIds: string[];
};

export type ResearchContent = {
  /** link: the text link beside the button, to the letter on the same page. */
  intro: { title: string; lede: string; link: { href: string; label: string } };
  /**
   * What repair would have to do. figure is set across the page, figureName
   * is how it is read aloud. The second paragraph is what a body already does.
   */
  scale: {
    title: string;
    lede: string;
    figure: string;
    figureName: string;
    figureText: string;
    figureSourceIds: string[];
    already: string;
    alreadySourceIds: string[];
  };
  /**
   * #one-letter: gene editing, explained by doing it. `strand` is the real
   * start of the gene for hemoglobin as sickle cell disease spells it, `wrong`
   * the place of the letter that differs in it, and `right` what most people
   * have there. `guide` is where the guide's letters begin and how many it has.
   */
  letter: {
    anchor: string;
    title: string;
    lede: string;
    ledeSourceIds: string[];
    strand: string;
    wrong: number;
    right: string;
    guide: { from: number; length: number };
    /** The slider's name. */
    control: string;
    searching: { text: string; sourceIds: string[] };
    /** Said where all but one letter match: the same gene has such a place. */
    close: string;
    found: { text: string; sourceIds: string[] };
    changed: { text: string; sourceIds: string[] };
    /** After a large 1, once the letter is changed. */
    tally: string;
    /** The three buttons: slide there, change it, begin again. */
    find: string;
    change: string;
    again: string;
    note: string;
  };
  /** Three fields on one true scale of years. Two to four points in each, oldest first. */
  fields: {
    anchor: string;
    title: string;
    lede: string;
    from: number;
    to: number;
    today: string;
    lanes: { id: string; name: string; points: ResearchPoint[] }[];
    /** A field beside the three, on a page of its own. */
    link: { href: string; label: string };
  };
  /** #questions. Exactly four. */
  questions: { anchor: string; title: string; lede: string; items: ResearchQuestion[] };
  /** What the program does and does not do: three or four promises of one sentence each. */
  rules: { title: string; lede: string; items: { id: string; text: string }[] };
  closing: { title: string; body: string };
  /** In the order the page cites them. */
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
  /** A few words under the price, where it needs them. */
  priceNote?: string;
  /** Who it is for, up to 14 words, no trailing full stop. */
  audience: string;
  /** The one thing that sets it apart, up to 12 words, no trailing full stop. Only what `comparison` says. */
  apart: string;
};

export type ComparisonRow = {
  /** Up to 6 words. */
  label: string;
  /**
   * One value per tier in the order horizon, meridian, continuum: "Included",
   * "—" for not included, or up to 5 words. Neighbours with the same words
   * are shown as one, so write them the same when they are the same.
   */
  values: [string, string, string];
};

export type FaqTopic = "science" | "membership" | "money" | "family";

/** A text link within the site. label: 2–9 words that say where it goes, no trailing full stop. */
export type MembershipLink = { href: string; label: string };

/** One membership question. /questions shows them all; other pages pick theirs by the exact `q`. */
export type MembershipFaqItem = QA & {
  topic: FaqTopic;
  /** Sources for a scientific answer, from `MembershipContent.sources`. */
  sourceIds?: string[];
};

/** /membership, in the order of the page. Titles have at most nine words, ledes at most 40. */
export type MembershipContent = {
  /** title: the page's h1. */
  intro: { title: string; lede: string };
  /** Exactly three, in the order horizon, meridian, continuum. */
  tiers: Tier[];
  /**
   * What no price changes, and what every fee pays for: exactly four items,
   * each body up to 30 words, only what every membership includes. No
   * percentages.
   */
  same: { title: string; lede: string; feeHeading: string; items: TitledText[] };
  /** sourceIds: for the fact its lede starts from. */
  compare: { title: string; lede: string; sourceIds: string[]; link: MembershipLink };
  /** 8–10 rows. The page shows the rows that differ first. */
  comparison: ComparisonRow[];
  /** Joining, as a sequence: exactly five steps. when: 2–4 words. body: up to 35 words. */
  joining: {
    title: string;
    lede: string;
    steps: { title: string; when: string; body: string }[];
    link: MembershipLink;
  };
  /**
   * rate: true with or without the day's price of one bitcoin above it.
   * rules: exactly four. title: the rule, one sentence, up to 9 words. body:
   * what follows from it, up to 15 words.
   */
  payment: { title: string; lede: string; rate: string; rulesHeading: string; rules: TitledText[] };
  /** ask: the questions this page shows, by their exact `q` in `faq`, in order. An even number. */
  questions: { title: string; ask: string[]; link: MembershipLink };
  /** Passed to MemberVoices, which shows nothing until real, consented words exist. */
  voices: { title: string; lede: string };
  /** Passed to ClosingCall. body: 15–30 words. */
  closing: { title: string; body: string };
  /**
   * 10–12 questions, at least two per topic. “Will this work?” comes first and
   * carries the one direct answer word for word; it is the only answer that
   * states the experimental status.
   */
  faq: MembershipFaqItem[];
  /** The terms statement, word for word, shown beside the prices wherever they appear. 40–70 words. */
  disclosure: string;
  /** The publications behind the answers and `compare`, each cited by a sourceIds. The page lists those it shows. */
  sources: Source[];
};

/* ─────────────────────── Legacy and asset protection ─────────────────────── */

/** A link within the site, or to bitwill.com. label: 2–9 words, sentence case, no trailing full stop. */
export type LegacyLink = { href: string; label: string };

/**
 * One question, answered for the member’s counsel and family. /questions
 * shows these by their exact `q`, so change a question only together with it.
 */
export type LegacyFaqItem = QA & {
  /** Sources for a legal or factual answer, from `LegacyContent.sources`. */
  sourceIds?: string[];
};

/** One thing the law does today, set as a headline. */
export type LegacyFact = {
  id: string;
  /** One or two words, set large beside the sentence. */
  figure: string;
  /** One or two sentences, up to 30 words. */
  text: string;
  sourceIds: string[];
};

export type LegacyContent = {
  /**
   * title: up to 9 words; a line break in it is kept. lede: up to 40 words, the
   * people first and the possibility second.
   */
  intro: { title: string; lede: string; link: LegacyLink };
  /** Who keeps what, as one paragraph set across the page: the title is its first sentence. */
  keepers: { title: string; body: string };
  bitwill: {
    title: string;
    /** Two halves of one paragraph of up to 45 words, each with its own sources. */
    body: Array<{ text: string; sourceIds: string[] }>;
    /** One sentence in four parts, in order, each under its place in the drawing. */
    line: { sign: string; check: string; quiet: string; reach: string };
    /** The keys line, word for word. */
    keys: string;
    /** How the design works, as BitWill describes it. Up to 60 words. */
    design: { text: string; sourceIds: string[] };
    /** What each membership includes of it. One or two sentences. */
    included: string;
    link: LegacyLink;
  };
  /**
   * The revival reserve and its picture: ten discs of glass, and a waterline
   * the reader moves. Shares only, never an amount, a return or interest.
   */
  reserve: {
    title: string;
    /** Up to 45 words. */
    body: string;
    picture: {
      /** What the ten discs stand for. */
      whole: string;
      /** Said beside it, wherever the line can be moved. */
      move: string;
      /** The name of the control. */
      control: string;
      /** Each follows a percentage. */
      now: string;
      waiting: string;
      /** Beside the line when nothing is kept, and when half is. */
      none: string;
      half: string;
    };
    /** Exactly two: if revival never becomes possible, and if it ever does. */
    outcomes: TitledText[];
    included: string;
    /** Comes before the smaller first step, whichever link that is. */
    begin: string;
  };
  law: { title: string; lede: string; facts: LegacyFact[] };
  /** onPage: the questions of `faq` shown on /legacy, by their exact text, in order. */
  questions: { title: string; onPage: string[]; link: LegacyLink };
  /** Shown on /legacy after the others, and only there. */
  companies: LegacyFaqItem;
  /** All of them appear on /questions. The first sentence answers. Up to 70 words each. */
  faq: LegacyFaqItem[];
  /** The advice note for this page. The site footer carries the experimental status. */
  disclosure: string;
  closing: { title: string; body: string; action: string; secondary: LegacyLink };
  /** Every source the page cites, in order of first citation on the page. */
  sources: Source[];
};

/* ─────────────────────── Why hope is reasonable ─────────────────────── */

/** One of the times the end moved, on the horizon of /hope. */
export type HopeMoment = {
  id: string;
  /** Moments are in date order; the year is set very large. */
  year: number;
  /** 2–3 words under the year on the horizon. */
  stop: string;
  /** What was final: one sentence of up to 12 words. */
  was: string;
  /** What happened: 20–42 words, in the indicative. */
  happened: string;
  happenedSourceIds: string[];
  /** What is ordinary now: 8–20 words. */
  now: string;
  nowSourceIds?: string[];
};

/** Something the cold has kept, drawn at its true size beside the others. */
export type HopeKept = {
  id: "egg" | "worm" | "tissue" | "rat-kidney" | "pig-kidney";
  /** 2–6 words. */
  name: string;
  /** Its length in millimeters: what it is drawn from. */
  mm: number;
  /** The same in words, for example "0.1 mm". */
  size: string;
  /** 14–32 words. */
  text: string;
  /** Up to 8 words: a preprint, a small study. */
  scope?: string;
  sourceIds: string[];
};

export type HopeContent = {
  /** link: the text link beside the button, to the first moment. */
  intro: { title: string; lede: string; link: { href: string; label: string } };
  /** #the-line. control: the slider's name. close: the one sentence after it, set across the page. link: the question it leads to. */
  line: {
    anchor: string;
    title: string;
    lede: string;
    control: string;
    moments: HopeMoment[];
    close: string;
    link: { href: string; label: string };
  };
  /** #the-cold. Smallest first. whole: how a person would compare, at the same scale. */
  cold: { anchor: string; title: string; lede: string; items: HopeKept[]; whole: string };
  /** Three sentences and a picture with its caption. */
  nature: {
    title: string;
    items: { id: string; text: string; sourceIds: string[] }[];
    alt: string;
    caption: string;
    captionSourceIds: string[];
  };
  /**
   * #frontier. Exactly four; each id lights its part of the glass figure
   * (WholePerson.tsx). alt and caption belong to that figure.
   */
  frontier: {
    anchor: string;
    title: string;
    lede: string;
    alt: string;
    caption: string;
    problems: {
      id: "warm" | "chemistry" | "read" | "mend";
      /** 3–7 words, an instruction. */
      title: string;
      /** 25–45 words: why it is hard, how far it has come. */
      body: string;
      sourceIds: string[];
      link?: { href: string; label: string };
    }[];
  };
  /**
   * #lineage: two things first done in one year, and what became of each. The
   * second line stays open. No other organization named, no member counts.
   */
  lineage: {
    anchor: string;
    title: string;
    lede: string;
    year: string;
    lines: {
      id: "heart" | "person";
      first: string;
      firstSourceIds: string[];
      now: string;
      nowSourceIds?: string[];
    }[];
    link: { href: string; label: string };
  };
  /** #words: three sentences a reader could say aloud. Each rests on something sourced on the page, or is a choice. */
  words: {
    anchor: string;
    title: string;
    lede: string;
    lines: string[];
    link: { href: string; label: string };
  };
  closing: { title: string; body: string };
  /** In the order the page cites them. */
  sources: Source[];
};

/* ───────────── SpudCell, and whether death is inevitable ───────────── */

/** One claim or more, with its sources. A paragraph is made of these, so that each mark stands where its claim ends. */
export type CitedText = { text: string; sourceIds?: string[] };

/** /science/spudcell, an article: 700–950 words in all. */
export type SpudcellContent = {
  /** For search results and shared links. description: 110–160 characters. */
  meta: { title: string; description: string };
  /** note: when it was written, and that the work is a preprint. link: to the round on the same page. */
  intro: {
    title: string;
    lede: string;
    sourceIds: string[];
    note: string;
    link: { href: string; label: string };
  };
  /** Exactly four; each id has its picture. name: 1–4 words. text: up to 24 words. */
  parts: {
    title: string;
    lede: string;
    items: {
      id: "wall" | "rings" | "enzymes" | "ribosome";
      name: string;
      text: string;
      sourceIds: string[];
    }[];
  };
  /**
   * #one-round: the live cell (src/components/art/cell). Exactly four steps, in
   * the order of STEPS in round.ts. text: up to 26 words. alt: what the still
   * picture of the step shows. control: the slider's name. note: says that it
   * is a drawing.
   */
  round: {
    anchor: string;
    title: string;
    lede: string;
    sourceIds: string[];
    control: string;
    play: string;
    pause: string;
    steps: { id: "feeds" | "grows" | "copies" | "divides"; title: string; text: string; alt: string }[];
    note: string;
  };
  spark: { title: string; paragraphs: CitedText[][] };
  /** One sentence, conditional, set across the page. */
  statement: string;
  /**
   * The question in the reader's own words, never answered with yes. quote:
   * who said it, the words, and what followed, told in ours. facts: oldest
   * first, each a year and one sentence.
   */
  disease: {
    title: string;
    quote: { before: string; words: string; after: string; sourceIds: string[] };
    text: string;
    facts: { id: string; figure: string; text: string; scope?: string; sourceIds: string[] }[];
    close: CitedText[];
  };
  you: { title: string; text: CitedText[]; alt: string; links: { href: string; label: string }[] };
  /** Passed to ClosingCall. */
  closing: { title: string; body: string };
  /** In the order the page cites them. */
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
 * /how-it-works: the whole path, in order, so that nothing about it stays
 * unknown. In life: the steps, and what each leaves you with. At the time: the
 * four stages, told beside the body while the page is scrolled, down to the
 * vessel it is kept in. Meanwhile: what goes on in the world above. Every step
 * restates what membership.ts, legacy.ts and science.ts already say; it adds
 * no service, inclusion, timing, place or person.
 */

/** A link within the site. label: 2–9 words that say exactly where it goes. */
export type HowItWorksLink = { href: string; label: string };

/** A step taken in life. */
export type HowItWorksStep = {
  id: string;
  /** 2–7 words. */
  title: string;
  /** Up to 45 words. */
  body: string;
  /** What the step leaves the reader with: up to 14 words. */
  gives: string;
  link?: HowItWorksLink;
};

/** A stage of the procedure, in plain words. The picture beside it is chosen by `celsius`. */
export type HowItWorksStage = {
  id: string;
  /** The temperature the stage ends at. */
  celsius: 10 | 0 | -130 | -196;
  /** 2–6 words. */
  title: string;
  /** When it happens, up to 8 words. */
  when: string;
  /** What is done: up to 45 words. */
  what: string;
  /** Why: up to 35 words. */
  why: string;
  sourceIds: string[];
};

export type HowItWorksContent = {
  /** For search results and shared links. title: 1–4 words. description: 110–160 characters. */
  meta: { title: string; description: string };
  /** link: the way down to the four stages. */
  intro: { title: string; lede: string; link: HowItWorksLink };
  /**
   * #in-life. gives: the heading of the column that says what each step
   * leaves you with. then: the line after the last step, beside the smaller
   * first step (beginLink), whose label may be the account or the tour.
   */
  inLife: { title: string; lede: string; gives: string; steps: HowItWorksStep[]; then: string };
  /** #at-the-time. */
  atTheTime: { title: string; lede: string; sourceIds: string[]; stages: HowItWorksStage[] };
  /**
   * #long-term, the last beat beside the body: how the cold is held. The parts
   * are the level, the nitrogen and the walls, the order in which the picture
   * points at them (StagePicture.tsx).
   */
  longTerm: {
    title: string;
    text: string;
    sourceIds: string[];
    parts: { id: "level" | "nitrogen" | "walls"; title: string; text: string }[];
  };
  /**
   * #meanwhile. What goes on in the world above, in order of time. when: 2–4
   * words. Revival stays in the conditional.
   */
  meanwhile: {
    title: string;
    items: { id: string; when: string; title: string; text: string; link?: HowItWorksLink }[];
  };
  /** Each entry in `ask` is the exact `q` of a question in membership.ts. */
  questions: { title: string; ask: string[]; link: HowItWorksLink };
  /** Heads MemberVoices, which renders nothing until there are real, consented words. */
  voices: { title: string; lede: string };
  /** Passed to ClosingCall. */
  closing: { title: string; body: string; action: string; secondary: HowItWorksLink };
};
/* END how-it-works */

/* BEGIN the-choice (/the-choice) */

/*
 * /the-choice, in the order of the page: for someone who is nearly decided.
 * Revival, return and waking stay conditional; no odds, no dates, no wager.
 * Every inclusion named is one membership.ts or legacy.ts already states.
 * Titles have at most nine words, ledes at most 40.
 */

/** A link within the site. label: 2–9 words that say where it goes, no trailing full stop. */
export type ChoiceLink = { href: string; label: string };

/**
 * An example plan: an illustration, never a member's story. No names, no
 * quotation marks, no feelings and no outcomes.
 */
export type ChoiceExample = {
  id: string;
  /** The membership that would fit. The page shows its name from membership.ts. */
  tier: TierId;
  /** The situation, set large: up to 14 words, facts only. */
  situation: string;
  /** What would be in place: up to 25 words. */
  parts: string;
  /** What the family would have: up to 25 words, in the conditional or as a design. */
  family: string;
};

/** One thing that gives people pause. a: the answer first, 25–60 words. */
export type ChoiceQuestion = QA & {
  /** Stable. /questions finds "never-works" and "selfish" by it. */
  id: string;
  /** Where to read on, when the answer names another page. */
  link?: ChoiceLink;
};

export type TheChoiceContent = {
  /** The page's name in its <title> and share card, as site.explore gives it. */
  metaTitle: string;
  /** For search and sharing, 20–30 words. */
  description: string;
  /** title: the page's h1. */
  intro: { title: string; lede: string };
  /**
   * What the two futures share, one line each, and the one thing that
   * differs. life: the site's one plain statement that this is arranged in
   * life.
   */
  futures: {
    title: string;
    lede: string;
    either: { heading: string; lines: string[] };
    never: { heading: string; body: string };
    open: { heading: string; body: string };
    /** Which memberships include a reserve, and where it is explained. */
    reserve: string;
    link: ChoiceLink;
    life: string;
  };
  /**
   * The choices. The answers themselves, and the rule that turns them into a
   * suggestion, are in src/lib/account/model.ts. firstStep: one sentence for
   * each answer to `whom`.
   */
  fit: {
    title: string;
    lede: string;
    whom: string;
    travel: string;
    /** Where the reasons are read back, before any is chosen. */
    unsaid: string;
    /** Shown until there is a suggestion, and to anyone without scripts. */
    empty: { heading: string; lines: { tier: TierId; text: string }[] };
    /** Follows the name of the membership: "Meridian would fit." */
    verdict: string;
    firstStep: Record<"me" | "us" | "family" | "someone", string>;
  };
  /** #examples, the only place on the site for example plans: one for each membership. */
  examples: {
    title: string;
    /** Says that they are illustrations, not real members. */
    lede: string;
    fields: { parts: string; family: string };
    items: ChoiceExample[];
    link: ChoiceLink;
  };
  /** The fee beside the size of an estate. The page sets the terms beside the prices. */
  cost: {
    title: string;
    lede: string;
    /** The two controls, and the two parts of the whole. */
    estate: string;
    choose: string;
    fee: string;
    rest: string;
    /** What the arithmetic leaves out. */
    note: string;
    link: ChoiceLink;
  };
  /** What gives people pause: exactly five. */
  questions: {
    title: string;
    lede: string;
    items: ChoiceQuestion[];
    link: ChoiceLink;
  };
  /** Passed to MemberVoices, which shows nothing until real, consented words exist. */
  voices: { title: string; lede: string };
  /** Passed to ClosingCall. body: 10–30 words. */
  closing: { title: string; body: string };
  /** The page states no scientific fact, so this is empty. /questions gathers its sources from every page's list. */
  sources: Source[];
};
/* END the-choice */

/* BEGIN families (/families) */

/** A link within the site. label: 2–9 words that say where it goes, sentence case, no full stop. */
export type FamilyLink = { href: string; label: string };

/** A question a family would ask, and how the sample plan answers it. */
export type FamilyQuestion = { q: string; a: string };

/** One line of the conversation. Spoken words, so contractions are welcome. */
export type FamilyTurn = {
  who: "you" | "them";
  text: string;
  /** Sources for a fact in the line, from `FamiliesContent.sources`. */
  sourceIds?: string[];
};

export type FamiliesContent = {
  meta: { title: string; description: string };
  /** lede: one sentence for each reader. link: the way down for the one who was sent the page. */
  intro: { title: string; lede: string; link: FamilyLink };
  /** What nobody has to guess, shown on the sample plan. */
  answers: {
    title: string;
    lede: string;
    items: FamilyQuestion[];
    /** Says that the people are invented. */
    note: string;
    link: FamilyLink;
  };
  /** The conversation, under the anchor other pages link to. */
  talking: {
    anchor: "talking";
    title: string;
    lede: string;
    /** Where it takes place, as a stage direction. */
    setting: string;
    speakers: Record<FamilyTurn["who"], string>;
    turns: FamilyTurn[];
    /** A message to send instead. The page adds the address of #sent. */
    message: { title: string; text: string; action: string; done: string };
  };
  /** For the one who was sent the page. */
  sent: { anchor: string; title: string; lede: string; body: string[]; links: FamilyLink[] };
  disagree: {
    anchor: string;
    title: string;
    /** In order: a sentence with its sources, then what follows from it. */
    body: Array<{ text: string; sourceIds?: string[] }>;
    /** Exactly three, in the order to do them. `when` begins the sentence that `text` finishes. */
    helps: Array<{ when: string; text: string }>;
  };
  letters: { anchor: string; title: string; lede: string; note: string; link: FamilyLink };
  /** Passed to <MemberVoices />, which shows nothing until real, consented words exist. */
  voices: { title: string; lede: string };
  closing: { title: string; body: string; action: string; secondary: FamilyLink };
  /** In order of first citation, each copied exactly from the module that first cites it. */
  sources: Source[];
};
/* END families */

/* BEGIN questions (/questions) */

/*
 * /questions: every question the site answers, in seven topics, with a field
 * that finds one as the visitor types. Questions answered on /membership and
 * /legacy appear by reference, so the pages never disagree.
 */

/** The seven topics of /questions. */
export type QuestionsTopicId =
  | "science"
  | "procedure"
  | "membership"
  | "family"
  | "legacy"
  | "beliefs"
  | "about";

/** A link onward. label: 3–9 words that say where it goes, with no arrow. */
export type QuestionsLink = { href: string; label: string };

/** What every question on the page may carry besides its answer. */
type QuestionsExtras = {
  /** Other words a visitor might type for it, separated by spaces. Never shown. */
  words?: string;
  /** One link under the answer. */
  link?: QuestionsLink;
};

/** A question answered on another page, shown by its exact text. Never copy its answer here. */
export type QuestionsReference = QuestionsExtras & {
  /** The module that answers it: membership.faq or legacy.faq. */
  from: "membership" | "legacy";
  /** Its `q` in that module, character for character. */
  q: string;
  /** Show the three prices under the answer, with the terms beside them. Only for the question about cost. */
  prices?: true;
};

/** A question answered on /questions itself. a: 25–50 words, and the first sentence answers. */
export type QuestionsAnswer = QuestionsExtras &
  QA & {
    /** Ids in `sources` below. */
    sourceIds?: string[];
    /** One more sentence at the end of `a`, for as long as nobody can open an account. */
    untilAccountsOpen?: string;
  };

export type QuestionsTopic = {
  id: QuestionsTopicId;
  /** Its anchor on /questions, for example "the-science". */
  anchor: string;
  /** 2–5 words. */
  title: string;
  /** In reading order. */
  items: Array<QuestionsReference | QuestionsAnswer>;
  /** The page that covers the topic in full. */
  link: QuestionsLink;
};

export type QuestionsContent = {
  /** The page’s <title> and share card. description: 120–160 characters. */
  meta: { title: string; description: string };
  /** title: 4–9 words, the page’s h1. lede: 15–30 words. */
  intro: { title: string; lede: string };
  /** The field. `none` is shown when nothing matches: title 3–8 words, body up to 30. */
  find: {
    label: string;
    /** A few words worth trying, separated by commas. */
    placeholder: string;
    none: { title: string; body: string; link: QuestionsLink };
  };
  /** The exact text of the one question that stands open at the top. */
  hardest: string;
  /** Exactly seven. Every question in membership.faq and legacy.faq appears once, by reference. */
  topics: QuestionsTopic[];
  /** Passed to ClosingCall. title: 5–12 words. body: 8–30 words. */
  closing: { title: string; body: string; action: string; secondary: QuestionsLink };
  /** What the answers written for this page cite, each copied exactly from another module. */
  sources: Source[];
};
/* END questions */

/* BEGIN about (/about) */

/*
 * /about: what Cryspar is for, what it does and does not do, how it decides
 * and how to check it. Everything restates another page; nothing about
 * Cryspar is said here first.
 */

export type AboutContent = {
  /** For the page’s metadata. description: 15–30 words. */
  meta: { title: string; description: string };
  /** title: 4–9 words. lede: 25–45 words, and its first sentence answers the title. */
  intro: { title: string; lede: string; sourceIds: string[] };
  /** Two facing lists. A title continues the list’s own heading and ends in a full stop. */
  work: {
    /** Exactly three. title: 5–10 words. body: 8–22 words. */
    does: { title: string; items: Array<TitledText & { sourceIds?: string[] }> };
    /** Four to six, each up to 20 words. */
    doesNot: { title: string; items: string[] };
  };
  /** Exactly three rules. title: 2–5 words, ending in a full stop. body: 12–28 words. */
  decide: { title: string; rules: TitledText[] };
  /** Ways to check, each a page and up to 16 words on what is there. label: 3–7 words. */
  check: { title: string; ways: Array<{ link: { href: string; label: string }; body: string }> };
  /** The heading for <MemberVoices />, which shows nothing until there are consented words. */
  voices: { title: string; lede: string };
  /** Passed to ClosingCall. title: 3–12 words. body: 10–30 words. */
  closing: {
    title: string;
    body: string;
    action: string;
    secondary: { href: string; label: string };
  };
  /** In order of first citation, each copied exactly from another module. */
  sources: Source[];
};
/* END about */

/* ───────────────────────────── Home ───────────────────────────── */

export type HomeLink = { href: string; label: string };

/** One stop of the descent (GlassDescent.tsx): the body at one temperature. */
export type HomeDescentStop = {
  /** Names the render that shows it: "stage-" and this id. */
  id: "37" | "10" | "0" | "130" | "196";
  /** Whole degrees, warmest stop first. */
  temperatureC: number;
  /** 1–3 words under the stop on the scale, and in what the slider says: “−130 °C, set as glass”. */
  label: string;
  /** What the slider says on the way here from the stop before. 2–8 words. The first stop has none. */
  passing?: string;
  /** 1–4 words. */
  title: string;
  /** One to three sentences, 34 words at most, true all the way from the stop before to the next. */
  text: string;
  sourceIds: string[];
};

/** One fact as a headline: see `Facts` in Sections.tsx. */
export type HomeFact = {
  id: string;
  figure: string;
  text: string;
  scope: string;
  sourceIds: string[];
};

/** The home page after its first screen, section by section. The first screen is `site.hero`. */
export type HomeContent = {
  /** Two sentences worth the whole width, and one short paragraph under them. */
  statement: { closes: string; opens: string; under: string };
  /**
   * Letters to a future nobody has seen. Cryspar wrote them, and `note` says so
   * beside every one. They are never signed, never set in quotation marks and
   * never say anything about Cryspar, so that nobody takes one for a
   * testimonial. The future in them is conditional.
   */
  letters: {
    title: string;
    lede: string;
    /** Must say that they are imagined, and that no member wrote them. */
    note: string;
    /** What the row of boats is, for those who hear it. */
    choose: string;
    next: string;
    /** Exactly five. `name`: the reader in one or two words, under the boat. text: 25 to 45 words. */
    items: Array<{ id: string; name: string; to: string; text: string }>;
    link: HomeLink;
  };
  /** lede: 45 words at most, in parts so that each claim carries its sources. */
  descent: {
    title: string;
    lede: Array<{ text: string; sourceIds?: string[] }>;
    /** One sentence, on a line of its own above the scale: what to do with it. */
    invite: string;
    /** What the slider moves, for those who hear it. */
    control: string;
    /** Exactly five, from body temperature to the coldest. */
    stops: HomeDescentStop[];
    link: HomeLink;
  };
  facts: { title: string; lede: string; items: HomeFact[]; links: HomeLink[] };
  /**
   * The way in to /science/spudcell: its question, the fact that raised it, and
   * the thought between them, conditional. fact and thought: up to 40 words together.
   */
  life: {
    title: string;
    fact: string;
    sourceIds: string[];
    thought: string;
    scope: string;
    alt: string;
    link: HomeLink;
  };
  /** The two futures a plan is made for. Conditional, and never a wager. */
  futures: {
    title: string;
    lede: string;
    never: { title: string; lines: string[] };
    possible: { title: string; lines: string[] };
    link: HomeLink;
  };
  /** The smaller first step. Its button comes from beginLink(), never from here. */
  begin: {
    title: string;
    /** What the plan asks, 3–7 words each. */
    asks: string[];
    note: string;
    signIn: string;
    sample: HomeLink;
    /** Says beside the picture that the plan in it is made up. */
    caption: string;
  };
  voices: { title: string; lede: string };
  membership: { title: string; lede: string; link: HomeLink };
  /** `asked`: five questions of membership.ts, by their exact text, hardest first. */
  questions: { title: string; asked: string[]; link: HomeLink };
  /** Every source cited on the home page, each copied exactly from another module. */
  sources: Source[];
};
/* END home */
