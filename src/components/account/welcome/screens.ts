import type { Viewer } from "@/lib/account/model";

/**
 * The order of onboarding: ten steps, one question on the screen at a time.
 * The page to write a letter on only carries on the question before it, so it
 * keeps that number.
 */
const SCREENS = [
  { id: "name", step: 1 },
  { id: "whom", step: 2 },
  { id: "reasons", step: 3 },
  { id: "words", step: 4 },
  { id: "travel", step: 5 },
  { id: "person", step: 6 },
  { id: "letter", step: 7 },
  { id: "page", step: 7 },
  { id: "arrangement", step: 8 },
  { id: "key", step: 9 },
  { id: "pace", step: 10 },
  { id: "begun", step: 11 },
] as const;

export type ScreenId = (typeof SCREENS)[number]["id"];

/** How many steps there are before the plan has begun. */
export const STEPS = 10;

export function stepOf(screen: ScreenId): number {
  return SCREENS.find(({ id }) => id === screen)?.step ?? 1;
}

/** The screen an address asks for (/welcome?at=travel), if there is such a one. */
export function screenOf(value: string | string[] | null | undefined): ScreenId | null {
  return SCREENS.find(({ id }) => id === value)?.id ?? null;
}

/** The page to write on only follows once someone has said who the letter is for. */
function neighbor(screen: ScreenId, by: 1 | -1, hasLetter: boolean): ScreenId | null {
  const order = SCREENS.filter(({ id }) => id !== "page" || hasLetter);
  return order[order.findIndex(({ id }) => id === screen) + by]?.id ?? null;
}

export const after = (screen: ScreenId, hasLetter: boolean) => neighbor(screen, 1, hasLetter);
export const before = (screen: ScreenId, hasLetter: boolean) => neighbor(screen, -1, hasLetter);

/**
 * Where to begin. An address may ask for any question, but nobody writes a
 * letter before saying to whom, and only a finished plan has begun. Otherwise
 * they go on where they stopped, and to the words of a letter they were
 * writing.
 */
export function startAt(
  asked: ScreenId | null,
  { onboarded, onboardingStep }: Pick<Viewer, "onboarded" | "onboardingStep">,
  hasLetter: boolean,
): ScreenId {
  if (asked === "page" && !hasLetter) return "letter";
  if (asked && (asked !== "begun" || onboarded)) return asked;
  const step = Math.min(Math.max(onboardingStep, 0) + 1, STEPS);
  const [first, second] = SCREENS.filter((screen) => screen.step === step);
  return second && hasLetter ? second.id : first.id;
}
