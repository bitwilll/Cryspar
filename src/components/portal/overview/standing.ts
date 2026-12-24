import {
  type LetterSummary,
  type MemberDocument,
  type Message,
  type OwnStep,
  type Pace,
  type Person,
  STAGES,
  type Viewer,
} from "@/lib/account/model";
import { asSentence } from "@/lib/format";
import type { Overview } from "@/server/core/member";
import { hasBegun } from "../plan/questions";

/*
 * Where someone stands, in words. Everything the overview says about an
 * account is worked out here, from what is saved, so the page only has to
 * set it.
 */

export type Base = "/portal" | "/tour";

export type Account = {
  viewer: Viewer;
  overview: Overview;
  people: Person[];
  letters: LetterSummary[];
  documents: MemberDocument[];
  messages: Message[];
};

const NUMBERS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven",
  "twelve", "thirteen", "fourteen", "fifteen",
];

function inWords(count: number): string {
  return NUMBERS[count] ?? String(count);
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "one letter", "three letters", "40 letters" */
function several(count: number, one: string, more = `${one}s`): string {
  return `${inWords(count)} ${count === 1 ? one : more}`;
}

/* ───────────── Their own steps ───────────── */

const isBegun = ({ viewer, overview }: Account) => hasBegun(viewer.onboardingStep, overview.plan.answers);

/** A letter that was begun and has no words yet is not written. */
const written = (letters: LetterSummary[]) => letters.filter(({ words }) => words > 0);

/** Whether the letters are closed: none of them, some, or all. */
function sealing(letters: LetterSummary[]): string {
  const sealed = letters.filter(({ sealedAt }) => sealedAt !== null).length;
  if (sealed === 0) return "Still open, to change as you like";
  if (sealed === letters.length) return sealed === 1 ? "It is sealed" : "All of them are sealed";
  return `${capital(inWords(sealed))} ${sealed === 1 ? "is" : "are"} sealed`;
}

/** A step that is done, said as the fact it has become, and what is there now. */
function told(id: OwnStep["id"], { viewer, overview, people, letters }: Account): [string, string?] {
  const { legacy } = overview.plan;
  const own = written(letters);
  const first = people.find((person) => person.first);
  const talk = overview.together.find((milestone) => milestone.id === "consultation");
  switch (id) {
    case "plan":
      return ["Your plan has begun"];
    case "recovery":
      return ["Your recovery code is saved"];
    case "person":
      return [
        people.length > 1 ? `${capital(inWords(people.length))} people are named` : "Someone you trust is named",
        first ? `${first.name} is called first` : "Nobody is called first yet",
      ];
    case "letter":
      return [
        own.length > 1 ? `${capital(inWords(own.length))} letters are written` : "Your first letter is written",
        sealing(own),
      ];
    case "legacy":
      return [
        "Your legacy plan is sketched",
        [
          legacy.heirs.length > 0 && several(legacy.heirs.length, "heir"),
          legacy.reserveShare > 0 && `${legacy.reserveShare}% held in reserve`,
        ]
          .filter(Boolean)
          .join(", ")
          .replace(/^./, (letter) => letter.toUpperCase()) || undefined,
      ];
    case "second-passkey":
      return ["A second passkey is ready"];
    case "consultation": {
      const asked = overview.consultation?.state;
      if (talk?.state === "done") {
        // The step beside this one already says that the two of them have talked.
        return [asked ? "You asked for a private consultation" : "You have talked with Cryspar in private"];
      }
      if (asked === "held") return ["You have talked with Cryspar in private"];
      if (asked === "scheduled") return ["Your private consultation is arranged"];
      if (asked) return ["Your private consultation is requested"];
      // Nothing was asked for here: the team noted how far the two of them have come.
      if (talk?.state === "underway") return ["We are finding a time for your private consultation"];
      return [
        viewer.stage === "consultation"
          ? "You and Cryspar are talking it through"
          : "You have talked with Cryspar in private",
      ];
    }
  }
}

type Row = { id: OwnStep["id"]; lit: boolean; text: string; detail?: string; href: string };

/** Their steps, the ones in place first. */
export function ownRows(account: Account, base: Base): Row[] {
  const rows = account.overview.own.map((step): Row => {
    if (!step.done) {
      const text = step.id === "plan" && isBegun(account) ? "Carry on with your plan" : step.label;
      return { id: step.id, lit: false, text, href: step.href };
    }
    const [text, detail] = told(step.id, account);
    // Once it is done, the plan is a page to read and no longer an onboarding to begin.
    return { id: step.id, lit: true, text, detail, href: step.id === "plan" ? `${base}/plan` : step.href };
  });
  return [...rows.filter(({ lit }) => lit), ...rows.filter(({ lit }) => !lit)];
}

/* ───────────── The lights ───────────── */

/** How many things are in place: theirs, and the ones taken together. Each is a light. */
export function countLights(account: Account): number {
  const { own, together } = account.overview;
  return (
    own.filter(({ done }) => done).length +
    together.filter(({ state }) => state === "done").length
  );
}

/** Where things stand, in a sentence or two. */
export function inShort(account: Account): string {
  const { own, together } = account.overview;
  const lit = countLights(account);
  const underway = together.filter(({ state }) => state === "underway").length;
  if (lit === 0) {
    const now = isBegun(account) ? "Your plan has begun" : "Nothing is in place yet";
    return `${now}, and there is no hurry. Each thing you put in place becomes a light on this water.`;
  }
  if (lit === own.length + together.length) {
    return `Everything is in place: ${inWords(lit)} lights on the water.`;
  }
  const now =
    lit === 1
      ? "One thing is in place: a first light on the water."
      : `${capital(inWords(lit))} things are in place, each one a light on the water.`;
  if (underway === 0) return now;
  return `${now} ${capital(inWords(underway))} more ${underway === 1 ? "is" : "are"} under way.`;
}

/** Where they are between a first look and membership, in a sentence. */
export function stageInWords(account: Account): string {
  const { stage, onboarded } = account.viewer;
  if (stage === "exploring" && !onboarded && !isBegun(account)) {
    return "You are having a first look. Nothing is agreed or owed.";
  }
  return STAGES.find(({ id }) => id === stage)?.meaning ?? "";
}

/* ───────────── What comes next ───────────── */

type Link = { href: string; label: string };
type Step = { title: string; line: string; action: Link };
/** The step to take now. What would come after it stands beside it, as a link. */
type Next = { title: string; line: string; action?: Link; also?: Link };

const STEPS: Record<Exclude<OwnStep["id"], "plan">, { title: string; line: string; label: string }> = {
  recovery: {
    title: "Save your recovery code",
    line: "If you ever lose every passkey, this code is the way back into your account.",
    label: "Save the code",
  },
  person: {
    title: "Name someone you trust",
    line: "The person who should be called first. Others who should know can follow.",
    label: "Name someone",
  },
  letter: {
    title: "Write a first letter",
    line: "Three lines are enough, and you can change them for as long as you like.",
    label: "Begin a letter",
  },
  legacy: {
    title: "Sketch your legacy plan",
    line: "Who should have what, in a draft to take to your own lawyer.",
    label: "Begin the sketch",
  },
  consultation: {
    title: "Request a private consultation",
    line: "One conversation, with nothing to sign. Bring every question you have.",
    label: "Request a consultation",
  },
  "second-passkey": {
    title: "Add a second passkey",
    line: "On another device, so that losing one never locks you out.",
    label: "Add a passkey",
  },
};

/** What to take up first. Someone who said they would like to talk is offered that before the rest. */
function inOrder(pace: Pace | null): OwnStep["id"][] {
  return pace === "talk"
    ? ["recovery", "consultation", "person", "letter", "legacy", "second-passkey"]
    : ["recovery", "person", "letter", "legacy", "consultation", "second-passkey"];
}

/** The opening words of a message. They end at a whole word, unless it begins with a very long one. */
function opening(body: string, most = 110): string {
  const line = body.replace(/\s+/g, " ").trim();
  if (line.length <= most) return `“${line}”`;
  const end = line.lastIndexOf(" ", most);
  if (end <= 0) return `“${line.slice(0, most)}…”`;
  return `“${line.slice(0, end).replace(/[.,;:]$/, "")} …”`;
}

function names(documents: MemberDocument[]): string {
  const shown = documents.slice(0, 3).map(({ name }) => name);
  const rest = documents.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${inWords(rest)} more.`;
  return asSentence(`${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`);
}

/** The plan they have not finished, or not begun. */
function beginning(begun: boolean): Step {
  return begun
    ? {
        title: "Carry on where you stopped",
        line: "Your answers so far are kept. The rest takes a few minutes.",
        action: { href: "/welcome", label: "Carry on" },
      }
    : {
        title: "Begin with a few questions",
        line: "Four quiet minutes, about you and the people you love. Stop wherever you like and carry on later.",
        action: { href: "/welcome", label: "Begin your plan" },
      };
}

/** What waits for them: documents to review, then messages. */
function waiting({ documents, messages }: Account, base: Base): Step[] {
  const review = documents.filter(({ state }) => state === "review");
  const unread = messages.filter(({ from, readAt }) => from === "team" && readAt === null);
  const steps: Step[] = [];

  if (review.length > 0) {
    const one = review.length === 1;
    steps.push({
      title: one
        ? `“${review[0].name}” is ready for your review`
        : `${capital(inWords(review.length))} documents are ready for your review`,
      line: one ? review[0].note || "Read it when you have a quiet moment." : names(review),
      action: { href: `${base}/documents`, label: one ? "See where it stands" : "See where they stand" },
    });
  }

  if (unread.length > 0) {
    const one = unread.length === 1;
    const latest = unread[unread.length - 1];
    steps.push({
      title: one
        ? `${latest.author || "Cryspar"} has written to you`
        : `${capital(inWords(unread.length))} messages are waiting for you`,
      line: opening(latest.body),
      action: { href: `${base}/messages`, label: one ? "Read the message" : "Read them" },
    });
  }

  return steps;
}

/** The first of their own steps that is still open. When there is none, it says so and asks for nothing. */
function ownStep(account: Account): Next {
  const { own, plan } = account.overview;
  const { pace } = plan.answers;
  const open = own.filter(({ done }) => !done);
  const step = inOrder(pace).map((id) => open.find((one) => one.id === id)).find(Boolean);
  if (!step || step.id === "plan") {
    return {
      title: "Nothing is waiting for you",
      line: "Everything you can do alone is in place. Change any of it whenever life does.",
    };
  }
  const { title, line, label } = STEPS[step.id];
  return {
    title,
    line:
      step.id === "consultation" && pace === "talk"
        ? "You said you would like to talk soon. One conversation, with nothing to sign."
        : line,
    action: { href: step.href, label },
  };
}

/**
 * The one thing that matters most now: a plan not yet finished, then what
 * waits for them, then their own open steps.
 */
export function comesNext(account: Account, base: Base): Next {
  const [first, second] = [
    ...(account.viewer.onboarded ? [] : [beginning(isBegun(account))]),
    ...waiting(account, base),
  ];
  if (!first) return ownStep(account);
  return { ...first, also: second && { href: second.action.href, label: second.title } };
}
