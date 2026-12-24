import type { TierId } from "@/content/types";

/**
 * The shapes and fixed choices of a member's account, shared by the server,
 * the member portal and the admin portal. Nothing here is secret and nothing
 * here touches the database, so both sides may import it.
 */

/* ───────────── People who use the site ───────────── */

export type Role = "member" | "admin" | "owner";

/** Where someone is on the way to membership. Only Cryspar's team moves it. */
export type Stage = "exploring" | "consultation" | "agreement" | "member";

export const STAGES: ReadonlyArray<{ id: Stage; label: string; meaning: string }> = [
  { id: "exploring", label: "Exploring", meaning: "Your plan has begun. Nothing is agreed or owed." },
  { id: "consultation", label: "In conversation", meaning: "You and Cryspar are talking it through." },
  { id: "agreement", label: "Agreement", meaning: "The agreement is with you and your lawyer." },
  { id: "member", label: "Member", meaning: "Your membership is signed and in place." },
];

/** What the signed-in person may know about themself on any page. */
export type Viewer = {
  id: string;
  name: string;
  /** What they asked to be called; the first word of their name until they say. */
  callName: string;
  email: string;
  reference: string;
  role: Role;
  stage: Stage;
  onboarded: boolean;
  /** The onboarding step to resume at, from 0. */
  onboardingStep: number;
  joinedAt: string;
  /** "recovery" may do one thing only: add a new passkey. */
  sessionKind: "full" | "recovery";
  /** When the person last proved it was them with a passkey. ISO time. */
  verifiedAt: string;
};

/* ───────────── The plan, begun in onboarding ───────────── */

export const FOR_WHOM = [
  { id: "me", label: "For me", hint: "One person, one plan" },
  { id: "us", label: "For the two of us", hint: "A partner, a sibling, a friend" },
  { id: "family", label: "For my family", hint: "A household, arranged together" },
  { id: "someone", label: "For someone I love", hint: "With them, and by their own choice" },
] as const;
export type ForWhom = (typeof FOR_WHOM)[number]["id"];

export const TRAVEL = [
  { id: "home", label: "Mostly in one place", hint: "One home region, most of the year" },
  { id: "often", label: "I travel often", hint: "Away for weeks at a time" },
  { id: "between", label: "I live across borders", hint: "More than one home" },
] as const;
export type Travel = (typeof TRAVEL)[number]["id"];

export const REASONS = [
  { id: "time", label: "More time", line: "I would like the chance of more time." },
  { id: "people", label: "The people I love", line: "I want the people I love provided for." },
  { id: "curiosity", label: "To see what comes next", line: "I would like to see what comes next." },
  { id: "science", label: "The science", line: "I think the science deserves the chance." },
  { id: "say", label: "A say in what happens", line: "I want what happens to be my own choice." },
  { id: "unfinished", label: "Work left to do", line: "There is still so much I would like to do." },
] as const;
export type ReasonId = (typeof REASONS)[number]["id"];

export const PACE = [
  { id: "talk", label: "I would like to talk soon" },
  { id: "read", label: "I am reading and thinking" },
  { id: "family", label: "I will talk with my family first" },
] as const;
export type Pace = (typeof PACE)[number]["id"];

export type PlanAnswers = {
  /** What they would like to be called. */
  callName: string;
  country: string;
  forWhom: ForWhom | null;
  travel: Travel | null;
  reasons: ReasonId[];
  /** Why this matters, in their own words. */
  ownWords: string;
  interest: TierId | "undecided" | null;
  pace: Pace | null;
};

export const EMPTY_ANSWERS: PlanAnswers = {
  callName: "",
  country: "",
  forWhom: null,
  travel: null,
  reasons: [],
  ownWords: "",
  interest: null,
  pace: null,
};

/** Which membership fits the answers so far, and why. A suggestion, never a verdict. */
export function suggestTier(answers: PlanAnswers): { tier: TierId; because: string } | null {
  if (answers.forWhom === "family" || answers.forWhom === "us") {
    return {
      tier: "continuum",
      because: "It covers more than one person in a single arrangement.",
    };
  }
  if (answers.travel === "often" || answers.travel === "between") {
    return { tier: "meridian", because: "Its standby reaches worldwide, so it travels with you." };
  }
  if (answers.travel === "home") {
    return { tier: "horizon", because: "Its standby covers the region you call home." };
  }
  return null;
}

/* ───────────── The legacy plan, in draft ───────────── */

export type Heir = {
  id: string;
  name: string;
  relationship: string;
  /** Share of what goes to heirs now, in whole percent. */
  share: number;
};

export type LegacyDraft = {
  /** Share of the estate to hold in reserve in case of return, 0 to 100, in steps of 5. */
  reserveShare: number;
  heirs: Heir[];
  /** Where the reserve goes if it is never needed. */
  fallback: string;
  holdsBitcoin: boolean;
  /** Notes for the first meeting with a lawyer. */
  notes: string;
};

export const EMPTY_LEGACY: LegacyDraft = {
  reserveShare: 0,
  heirs: [],
  fallback: "",
  holdsBitcoin: false,
  notes: "",
};

/* ───────────── Trusted people ───────────── */

export const PERSON_ROLES = [
  { id: "family", label: "Family" },
  { id: "friend", label: "Friend" },
  { id: "counsel", label: "Lawyer" },
  { id: "physician", label: "Physician" },
  { id: "executor", label: "Executor" },
] as const;
export type PersonRole = (typeof PERSON_ROLES)[number]["id"];

export type Person = {
  id: string;
  name: string;
  role: PersonRole;
  relationship: string;
  email: string;
  phone: string;
  /** Whether this person has been told about the plan. */
  knows: boolean;
  /** Whether Cryspar should call them first. At most one per member. */
  first: boolean;
  updatedAt: string;
};

/* ───────────── Letters ───────────── */

export const LETTER_TO = [
  {
    id: "family",
    label: "Someone I love",
    prompt: "What should they hear from you, in your own words?",
  },
  { id: "myself", label: "Myself", prompt: "What would you want to be reminded of?" },
  {
    id: "whoever",
    label: "Whoever is there",
    prompt: "What should the people there know about you?",
  },
] as const;
export type LetterTo = (typeof LETTER_TO)[number]["id"];

export type LetterSummary = {
  id: string;
  to: LetterTo;
  /** The name on the envelope. */
  toName: string;
  title: string;
  words: number;
  /** Set when the writer has closed the letter. A sealed letter can be reopened. */
  sealedAt: string | null;
  updatedAt: string;
};

export type Letter = LetterSummary & { body: string };

/* ───────────── What is in place ───────────── */

/** The steps Cryspar and the member take together. The team marks each one. */
export const MILESTONES = [
  { id: "consultation", label: "Private consultation held" },
  { id: "review", label: "Medical and legal review completed" },
  { id: "agreement", label: "Membership agreement signed" },
  { id: "funding", label: "Funding settled" },
  { id: "standby", label: "Standby plan written" },
  { id: "medical-alert", label: "Medical alert details issued" },
  { id: "directives", label: "Will and directives coordinated" },
  { id: "bitwill", label: "BitWill plan or introduction" },
] as const;
export type MilestoneId = (typeof MILESTONES)[number]["id"];
export type MilestoneState = "todo" | "underway" | "done";

export const MILESTONE_STATES: ReadonlyArray<{ id: MilestoneState; label: string }> = [
  { id: "todo", label: "Not started" },
  { id: "underway", label: "Under way" },
  { id: "done", label: "In place" },
];

export type Milestone = {
  id: MilestoneId;
  label: string;
  state: MilestoneState;
  note: string;
  /** Since when it stands where it does. A new note does not change it. */
  updatedAt: string | null;
};

/** The steps a member can take alone, in the portal. Worked out from what is saved. */
export type OwnStep = {
  id: "plan" | "person" | "letter" | "legacy" | "recovery" | "second-passkey" | "consultation";
  label: string;
  done: boolean;
  href: string;
};

/* ───────────── Documents ───────────── */

export const DOCUMENT_STATES = [
  { id: "draft", label: "In draft" },
  { id: "review", label: "Needs your review" },
  { id: "signed", label: "Signed" },
  { id: "filed", label: "Copy on file" },
] as const;
export type DocumentState = (typeof DOCUMENT_STATES)[number]["id"];

export type MemberDocument = {
  id: string;
  name: string;
  /** Who holds the signed original. */
  heldBy: string;
  state: DocumentState;
  note: string;
  updatedAt: string;
};

/* ───────────── Messages ───────────── */

export type Message = {
  id: string;
  /** Who wrote it: the member, or Cryspar's team. */
  from: "member" | "team";
  /** The team member's name, on messages from the team. */
  author: string;
  body: string;
  sentAt: string;
  readAt: string | null;
};

/* ───────────── Consultation requests ───────────── */

export const CONSULTATION_STATES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "scheduled", label: "Scheduled" },
  { id: "held", label: "Held" },
  { id: "closed", label: "Closed" },
] as const;
export type ConsultationState = (typeof CONSULTATION_STATES)[number]["id"];

export type Consultation = {
  id: string;
  /** The account it belongs to, when the person was signed in. */
  memberId: string | null;
  name: string;
  email: string;
  phone: string;
  country: string;
  interest: string;
  message: string;
  state: ConsultationState;
  /** The team's own notes. Never shown to the member. */
  note: string;
  createdAt: string;
  updatedAt: string;
};

/* ───────────── Voices: members' own words, with their consent ───────────── */

export type VoiceState = "submitted" | "published" | "declined" | "withdrawn";

export type Voice = {
  id: string;
  quote: string;
  /** The name to show, as the writer chose it. */
  displayName: string;
  /** Any connection to Cryspar, shown beside the words. */
  connection: string;
  state: VoiceState;
  consentedAt: string;
  publishedAt: string | null;
};

/** The exact words a person agrees to before their voice can be published. */
export const VOICE_CONSENT =
  "These are my own words and they are true. Cryspar may publish them on this website with the name and connection I have given. I was not paid or rewarded for them, and I can withdraw them at any time.";

/* ───────────── Passkeys and sessions ───────────── */

export type PasskeyInfo = {
  id: string;
  label: string;
  /** Kept in sync by a password manager, so losing one device does not lose it. */
  synced: boolean;
  /** The passkey this session was opened with. */
  current: boolean;
  createdAt: string;
  lastUsedAt: string;
};

export type SessionInfo = {
  id: string;
  agent: string;
  current: boolean;
  createdAt: string;
  lastSeenAt: string;
};

/* ───────────── Results of actions ───────────── */

/** What every action returns. `error` is a sentence to show as it is. */
export type Result<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: string; code?: ResultCode };

/**
 * The answer to saving something that is written over time. When another
 * window has changed it meanwhile nothing is saved, and `kept` is what that
 * window left. `at` is since when it has been there.
 */
export type Kept<T> = { saved: boolean; kept: T; at: string };

/** What onboarding shows of someone's plan. */
export type Beginning = {
  answers: PlanAnswers;
  /** Whoever is to be called first, if anyone is named. */
  person: Person | null;
  /** The letter they wrote in last and have not closed. */
  letter: LetterSummary | null;
  /** Whether they have a recovery code that they said they saved. */
  codeKept: boolean;
};

export type ResultCode =
  /** The session ended: send the person to sign in. */
  | "signed-out"
  /** Ask for the passkey again, then repeat the action. */
  | "verify-again"
  /** Accounts are not open on this deployment (no database). */
  | "closed"
  /** The passkey belongs to no account here: tell the browser to forget it. */
  | "unknown-passkey"
  | "limited"
  | "invalid"
  | "not-found";

/* ───────────── Limits, shared by the forms and the server ───────────── */

export const LIMITS = {
  name: 120,
  callName: 60,
  email: 200,
  phone: 40,
  country: 80,
  ownWords: 800,
  wishes: 6000,
  note: 2000,
  relationship: 80,
  letterTitle: 120,
  letterBody: 40_000,
  message: 4000,
  quote: 600,
  connection: 120,
  passkeyName: 60,
  people: 40,
  letters: 100,
  heirs: 20,
  passkeys: 12,
} as const;
