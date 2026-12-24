import { named } from "@/lib/account/legacy";
import type { Heir, LegacyDraft } from "@/lib/account/model";
import { asSentence } from "@/lib/format";

/*
 * The draft in words: what the page says about it as it changes, and the one
 * paragraph it reads itself back as. The paragraph is a member's wish to take
 * to their own lawyer, so it says "I would like" and never what the law
 * allows. Coming back is always "in case I return".
 */

/** Relationships that read well after "my": "my spouse, Jordan Morgan". */
const KIN =
  /(^|[\s-])(spouse|wife|husband|partner|fianc[eé]e?|daughter|son|child|sister|brother|sibling|twin|mother|father|parent|grandmother|grandfather|grandparent|granddaughter|grandson|grandchild|niece|nephew|cousin|aunt|uncle|godmother|godfather|goddaughter|godson|godchild|stepmother|stepfather|stepdaughter|stepson|stepchild|stepsister|stepbrother|friend|neighbou?r|colleague|in-law)$/i;

/** Someone in the middle of a sentence: "my spouse, Jordan Morgan", "Aurora Trust (charity)". */
function inWords({ name, relationship }: Heir): string {
  const relation = relationship.trim();
  if (!relation) return name.trim();
  // "Jordan’s sister" or "my oldest friend" already says whose.
  if (KIN.test(relation) && !/['’]s\s|^(my|our)\s/i.test(relation)) {
    return `my ${relation.charAt(0).toLowerCase()}${relation.slice(1)}, ${name.trim()}`;
  }
  const one = !relation.includes(" ");
  return `${name.trim()} (${one ? relation.toLowerCase() : relation})`;
}

/** What someone typed, ready to stand inside a sentence: "The library." becomes "the library". */
function inside(text: string): string {
  return text
    .trim()
    .replace(/[.\s]+$/, "")
    .replace(/^(The|My|Our|A|An|Any|Whoever|Whichever|Half)\b/, (word) => word.toLowerCase());
}

/** "a", "a and b", "a, b and c". Where the parts have commas of their own, stronger marks keep them apart. */
function list(parts: string[]): string {
  if (parts.length < 2) return parts.join("");
  const heavy = parts.some((part) => part.includes(","));
  const mark = heavy && parts.length > 2 ? ";" : ",";
  return `${parts.slice(0, -1).join(`${mark} `)}${heavy ? mark : ""} and ${parts.at(-1)}`;
}

export function total(heirs: Heir[]): number {
  return heirs.reduce((sum, heir) => sum + heir.share, 0);
}

/** Whether the shares leave room: together they may not be more than everything. */
export function fits(heirs: Heir[]): boolean {
  return total(named(heirs)) <= 100;
}

/** Their part of the whole estate, in percent. Whole numbers when it comes out whole. */
export function ofTheWhole(share: number, reserveShare: number): string {
  const part = (share * (100 - reserveShare)) / 100;
  return `${part.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
}

/** Whether the shares add up, in a sentence. */
export function sumInWords(heirs: Heir[]): string {
  const people = named(heirs);
  const sum = total(people);
  if (people.length === 0) return "Nobody is named here yet.";
  if (sum === 100) {
    return people.length === 1 ? "All of it goes to one person." : "The shares add up to 100%.";
  }
  if (sum > 100) return `The shares add up to ${sum}%, which is ${sum - 100}% too much.`;
  return `The shares add up to ${sum}%. The other ${100 - sum}% is not decided yet.`;
}

/** One hundred percent, divided as evenly as whole numbers allow. */
export function divided(heirs: Heir[]): Heir[] {
  const each = Math.floor(100 / heirs.length);
  const left = 100 - each * heirs.length;
  return heirs.map((heir, index) => ({ ...heir, share: each + (index < left ? 1 : 0) }));
}

/** The whole draft as one paragraph a lawyer could start from. */
export function inOneParagraph({ reserveShare, heirs, fallback, holdsBitcoin }: LegacyDraft): string {
  const now = 100 - reserveShare;
  const people = named(heirs);
  const sum = total(people);
  const sentences: string[] = [];

  if (now > 0) {
    const begin = `At my legal death, I would like ${now === 100 ? "my estate" : `${now}% of my estate`} to go to`;
    const part = now === 100 ? "" : " of that part";
    const sharing = people.filter((heir) => heir.share > 0);
    const without = people.filter((heir) => heir.share === 0);
    if (people.length === 0) {
      sentences.push(`${begin} the people I love. I have not named them yet.`);
    } else if (people.length === 1 && sum === 100) {
      sentences.push(asSentence(`${begin} ${inWords(people[0])}`));
    } else if (sum === 0) {
      sentences.push(
        asSentence(`${begin} the people I love: ${list(people.map(inWords))}`),
        "I have not decided their shares yet.",
      );
    } else {
      const shares = sharing.map(
        (heir, index) => `${heir.share}%${index === 0 ? part : ""} to ${inWords(heir)}`,
      );
      sentences.push(asSentence(`${begin} the people I love: ${list(shares)}`));
      if (sum > 100) sentences.push(`These shares add up to ${sum}%, so they still need correcting.`);
      if (sum < 100) sentences.push(`The other ${100 - sum}%${part} is still to be decided.`);
      if (without.length) {
        sentences.push(`I have also named ${list(without.map(inWords))}, without a share so far.`);
      }
    }
  }

  if (reserveShare > 0) {
    sentences.push(
      now > 0
        ? `I would like the other ${reserveShare}% held in reserve for me, in case I return.`
        : "At my legal death, I would like my whole estate held in reserve for me, in case I return.",
      fallback.trim()
        ? `If the reserve is never needed, I would like it to go to ${inside(fallback)}.`
        : "I have not decided where the reserve should go if it is never needed.",
    );
  }

  if (holdsBitcoin) {
    sentences.push("Part of my estate is in Bitcoin, so I would also like a plan for passing it on.");
  }
  return sentences.join(" ");
}
