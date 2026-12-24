/**
 * Finding a question by what a visitor types: one word, or a whole sentence
 * asked the way people ask it.
 */

/** One question, in words ready to compare. */
export type Entry = {
  id: string;
  /** The words of the question, and the other words people use for it. */
  asked: string[];
  /** The words of its answer. */
  answer: string[];
};

export type Found = {
  ids: ReadonlySet<string>;
  /** False when no question holds every word, and these are the closest. */
  exact: boolean;
};

/** Words that say nothing about what is being asked. */
const FILLER = new Set(
  (
    "a about after all also am an and any anyone are as at be because been being but by can come could did do " +
    "does doing done ever for from get give go goes going got had has have having he her him his how i if in " +
    "into is it its just know like make many me mine more much my no not of on one or our out over really she " +
    "should so some someone somebody something such take tell than that the their them then there these they " +
    "thing things this those to too up us use very want was we were what when where which while who whom whose " +
    "why with without would you your yours yourself"
  ).split(" "),
);

/** The part of a word that its other forms share: "memories" and "memory", "costs" and "cost". */
function stem(word: string): string {
  if (word.length < 5) return word;
  const short = word
    .replace(/ies$/, "y")
    .replace(/(sses|shes|ches|xes)$/, (end) => end.slice(0, -2))
    .replace(/([^s])s$/, "$1")
    .replace(/(ing|ed)$/, "");
  return short.length < 4 ? word : short;
}

/** Lower case, no accents, no apostrophes, and cut at everything that is not a letter or a digit. */
const split = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Text as separate, comparable words. */
export const words = (text: string): string[] => split(text).map(stem);

/** The words typed that say something about the question. "Will" does so only alone: then it is a will. */
export function telling(text: string): string[] {
  const rest = split(text).filter((word) => !FILLER.has(word));
  return [...new Set((rest.length > 1 ? rest.filter((word) => word !== "will") : rest).map(stem))];
}

/** A typed word matches from its first letter on, so the list narrows while it is still being typed. */
const holds = (list: string[], word: string) => list.some((one) => one.startsWith(word));

const found = (entries: ReadonlyArray<Entry>, exact: boolean): Found => ({
  ids: new Set(entries.map(({ id }) => id)),
  exact,
});

/**
 * The questions that hold every word typed, looking at what is asked before
 * what is answered: "family" finds the questions about a family, not every
 * answer that mentions one. If no question holds them all, the ones that
 * come closest. Null while nothing has been typed.
 */
export function find(entries: ReadonlyArray<Entry>, text: string): Found | null {
  const all = words(text);
  if (all.length === 0) return null;

  const typed = telling(text);
  const asked = (list: string[]) =>
    entries.filter((entry) => list.every((word) => holds(entry.asked, word)));
  // "Who are you" holds no word an answer could be recognized by, so only a question may match it.
  if (typed.length === 0) return found(asked(all), true);

  const questions = asked(typed);
  if (questions.length) return found(questions, true);
  const answers = entries.filter((entry) =>
    typed.every((word) => holds(entry.asked, word) || holds(entry.answer, word)),
  );
  if (answers.length) return found(answers, true);

  const score = (entry: Entry) =>
    typed.reduce(
      (sum, word) => sum + (holds(entry.asked, word) ? 2 : holds(entry.answer, word) ? 1 : 0),
      0,
    );
  const best = Math.max(...entries.map(score));
  // One word out of several, found only somewhere in an answer, is not close.
  return found(best > 1 ? entries.filter((entry) => score(entry) === best) : [], false);
}
