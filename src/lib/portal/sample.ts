/**
 * Sample data for the member portal preview.
 *
 * Everything in this file is fictional and fixed: one invented member, one
 * invented vault, no real people. Dates are plain ISO days ("2026-03-14") and
 * are formatted with formatDay where they are shown.
 */

export type StatusTone = "tide" | "amber" | "muted";

/* ───────────── Member ───────────── */

export const member = {
  name: "Alex Morgan",
  firstName: "Alex",
  tier: "Meridian",
  memberSince: "2026-03-14",
  reference: "CR-PREVIEW",
  homeRegion: "Western Europe",
  nextAnnualReview: "2027-03-14",
} as const;

/* ───────────── Readiness ───────────── */

export const readinessItems = [
  { id: "agreement", label: "Membership agreement signed" },
  { id: "funding", label: "Funding settled" },
  { id: "standby", label: "Standby plan confirmed" },
  { id: "medical-alert", label: "Medical alert details on file" },
  { id: "will", label: "Will and directives filed" },
  { id: "bitwill", label: "BitWill inheritance plan verified" },
  { id: "family", label: "Family briefed" },
] as const;

export type ReadinessId = (typeof readinessItems)[number]["id"];

/** The first five start in place. */
export const initialReadiness: ReadinessId[] = [
  "agreement",
  "funding",
  "standby",
  "medical-alert",
  "will",
];

/* ───────────── Vault ───────────── */

export type RefillEntry = {
  day: string;
  /** Liquid nitrogen level before and after the refill, in percent. */
  levelBefore: number;
  levelAfter: number;
};

export type TemperatureTrace = {
  /** The day of the first reading; one reading a day follows. */
  firstDay: string;
  /** Daily readings in °C. */
  readingsC: number[];
  /** The top, middle and bottom lines of the axis in °C, warmest first. */
  axisC: [number, number, number];
};

export const vault: {
  temperatureC: number;
  nitrogenLevelPercent: number;
  lastRefill: string;
  nextRefillWindow: { from: string; to: string };
  trace: TemperatureTrace;
  refillLog: RefillEntry[];
} = {
  temperatureC: -196,
  nitrogenLevelPercent: 94,
  lastRefill: "2026-11-21",
  nextRefillWindow: { from: "2026-12-04", to: "2026-12-06" },
  trace: {
    firstDay: "2026-10-30",
    // Thirty fixed readings, so the line is identical on every render. Liquid
    // nitrogen boils at −195.8 °C at sea level and drifts a few tenths with
    // the weather, which is the wobble shown here.
    readingsC: [
      -195.9, -195.9, -195.8, -195.8, -195.9, -196.0, -196.0, -196.1, -196.0, -195.9,
      -195.9, -195.8, -195.7, -195.7, -195.8, -195.9, -195.9, -196.0, -196.0, -195.9,
      -195.8, -195.8, -195.9, -196.0, -196.1, -196.0, -195.9, -195.9, -195.8, -195.9,
    ],
    axisC: [-195.5, -196.0, -196.5],
  },
  refillLog: [
    { day: "2026-11-21", levelBefore: 87, levelAfter: 100 },
    { day: "2026-11-07", levelBefore: 88, levelAfter: 100 },
    { day: "2026-10-24", levelBefore: 86, levelAfter: 100 },
    { day: "2026-10-10", levelBefore: 88, levelAfter: 100 },
    { day: "2026-09-26", levelBefore: 87, levelAfter: 100 },
  ],
};

/* ───────────── Legacy ───────────── */

/** Share of the estate held in reserve for the member, in percent. */
export const initialReserveShare = 35;

export type Heir = {
  id: string;
  name: string;
  relationship: string;
  /** Share of what goes to heirs now, in whole percent. */
  share: number;
};

export const initialHeirs: Heir[] = [
  { id: "heir-jordan", name: "Jordan Morgan", relationship: "Spouse", share: 60 },
  { id: "heir-riley", name: "Riley Morgan", relationship: "Daughter", share: 40 },
];

export const bitwill = {
  url: "https://bitwill.com",
  /** The plan’s four stages, in order. All four are complete in the sample. */
  steps: ["Introduction", "Plan designed", "Signed on your device", "Under regular review"],
  dormancyWindowDays: 180,
  lastCheckIn: "2026-11-02",
} as const;

export const directives: { id: string; name: string; status: string; tone: StatusTone }[] = [
  { id: "will", name: "Will", status: "Signed", tone: "tide" },
  {
    id: "healthcare-directive",
    name: "Advance healthcare directive",
    status: "Signed",
    tone: "tide",
  },
  {
    id: "preservation-wishes",
    name: "Preservation wishes",
    status: "Needs your review",
    tone: "amber",
  },
];

/* ───────────── Documents ───────────── */

export type PortalDocument = {
  id: string;
  name: string;
  /** Who holds the signed original. */
  heldBy: string;
  status: string;
  tone: StatusTone;
  needsAttention: boolean;
  updated: string;
};

export const documents: PortalDocument[] = [
  {
    id: "membership-agreement",
    name: "Membership agreement",
    heldBy: "Cryspar",
    status: "Signed",
    tone: "tide",
    needsAttention: false,
    updated: "2026-03-14",
  },
  {
    id: "preservation-consent",
    name: "Preservation consent",
    heldBy: "Cryspar",
    status: "Signed",
    tone: "tide",
    needsAttention: false,
    updated: "2026-03-14",
  },
  {
    id: "healthcare-directive",
    name: "Advance healthcare directive",
    heldBy: "Your counsel",
    status: "Signed",
    tone: "tide",
    needsAttention: false,
    updated: "2026-04-22",
  },
  {
    id: "will",
    name: "Will",
    heldBy: "Your counsel",
    status: "Copy on file",
    tone: "muted",
    needsAttention: false,
    updated: "2026-04-22",
  },
  {
    id: "medical-alert-card",
    name: "Medical alert card",
    heldBy: "You",
    status: "Issued",
    tone: "tide",
    needsAttention: false,
    updated: "2026-03-30",
  },
  {
    id: "standby-plan",
    name: "Standby plan",
    heldBy: "Cryspar",
    status: "Needs your review",
    tone: "amber",
    needsAttention: true,
    updated: "2026-09-18",
  },
  {
    id: "reserve-trust-deed",
    name: "Revival reserve trust deed",
    heldBy: "Your counsel",
    status: "Draft with your counsel",
    tone: "amber",
    needsAttention: true,
    updated: "2026-10-27",
  },
];

/* ───────────── Letters ───────────── */

/**
 * Who a letter can be for. `prompt` is the question shown above the letter;
 * `placeholder` is a first line, in the writer’s own voice, shown in the empty
 * letter until they start writing.
 */
export const letterRecipients = [
  {
    id: "myself",
    label: "Myself",
    salutation: "To myself",
    prompt: "What would you want to be reminded of?",
    placeholder: "What matters to me now, and what I hope for.",
  },
  {
    id: "family",
    label: "My family",
    salutation: "To my family",
    prompt: "What should they hear from you, in your own words?",
    placeholder: "What I want you to know.",
  },
  {
    // The id predates the wording and is kept so saved letters still match.
    id: "waker",
    label: "Whoever is there",
    salutation: "To whoever is there",
    prompt: "What should the people there know about you?",
    placeholder: "If you are reading this one day, here is who I was.",
  },
] as const;

export type LetterRecipientId = (typeof letterRecipients)[number]["id"];

export type Letter = {
  id: string;
  to: LetterRecipientId;
  body: string;
  savedOn: string;
};
