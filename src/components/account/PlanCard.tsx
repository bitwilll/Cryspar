import { Mark } from "@/components/Logo";
import type { TierId } from "@/content/types";
import {
  type ForWhom,
  PACE,
  type PlanAnswers,
  REASONS,
  type Travel,
} from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import { inWords } from "./countries";

const FOR: Record<ForWhom, string> = {
  me: "This plan is for me.",
  us: "This plan is for the two of us.",
  family: "This plan is for my family.",
  someone: "This plan is for someone I love.",
};

const LIFE: Record<Travel, string> = {
  home: "I live mostly in one place.",
  often: "I travel often.",
  between: "I live across borders.",
};

const ARRANGEMENT: Record<TierId | "undecided", string> = {
  horizon: "Horizon looks like the right arrangement.",
  meridian: "Meridian looks like the right arrangement.",
  continuum: "Continuum looks like the right arrangement.",
  undecided: "I am still deciding which arrangement fits.",
};

/**
 * A plan so far, as the first page of something worth keeping: the member's
 * own sentences on ruled paper, in the order one would say them. Whatever is
 * not said yet is simply not there, and the empty lines wait for it.
 *
 * It fills in as the answers arrive: in onboarding, on the member's plan page
 * and in the team's view of a member. No prices, so no terms beside them.
 */
export function PlanCard({
  answers,
  person,
  letter,
  since,
  brief = false,
  className,
}: {
  answers: PlanAnswers;
  /** Who should be called first, if they have been named. */
  person?: string | null;
  /** What the first letter is called, if there is one. */
  letter?: string | null;
  /** The day it was begun, as it reads: "December 24, 2026". */
  since?: string | null;
  /** Show only the beginning of long words of their own, where room is short. */
  brief?: boolean;
  className?: string;
}) {
  const name = answers.callName.trim();
  const country = answers.country.trim();
  const words = answers.ownWords.trim();
  const pace = PACE.find(({ id }) => id === answers.pace);

  return (
    <article
      className={cn(
        "relative flex min-h-[26rem] flex-col rounded-lg bg-white px-7 pt-8 pb-6 text-abyss shadow-lift ring-1 ring-abyss/8 sm:px-9 sm:pt-9",
        className,
      )}
    >
      <p className="font-serif text-[1.875rem] leading-[1.2] font-light tracking-[-0.012em] text-balance wrap-anywhere">
        {name ? `${name}’s plan` : "My plan"}
      </p>
      <div
        className={cn(
          "mt-5 flex-1 border-t border-abyss/12 font-serif text-[1.125rem] leading-[1.875rem] wrap-anywhere",
          "bg-[linear-gradient(to_bottom,transparent_calc(1.875rem-1px),rgb(11_57_84/0.075)_0)] bg-size-[100%_1.875rem]",
        )}
      >
        <Sentences
          lines={[
            country && asSentence(`Home is ${inWords(country)}`),
            answers.travel && LIFE[answers.travel],
            answers.forWhom && FOR[answers.forWhom],
          ]}
        />
        <Sentences lines={REASONS.map(({ id, line }) => answers.reasons.includes(id) && line)} />
        {words ? (
          <p
            className={cn(
              "mb-[1.875rem] whitespace-pre-line italic transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0",
              brief && "line-clamp-6",
            )}
          >
            “{words}”
          </p>
        ) : null}
        <Sentences
          lines={[
            person && `Call ${person} first.`,
            letter && `I have begun a letter, “${asSentence(letter)}”`,
          ]}
        />
        <Sentences
          lines={[answers.interest && ARRANGEMENT[answers.interest], pace && `${pace.label}.`]}
        />
      </div>
      <div className="mt-6 flex items-end justify-between gap-5">
        <p className="type-small leading-none text-fathom">{since ? `Begun ${since}` : null}</p>
        <Mark className="size-6 flex-none text-tide/60" />
      </div>
    </article>
  );
}

/** One paragraph. A sentence that has just been said fades in where it belongs. */
function Sentences({ lines }: { lines: Array<string | false | null | undefined> }) {
  const said = lines.filter((line): line is string => Boolean(line));
  if (said.length === 0) return null;
  return (
    <p className="mb-[1.875rem] last:mb-0">
      {said.map((line) => (
        <span
          key={line}
          className="transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0"
        >
          {line}{" "}
        </span>
      ))}
    </p>
  );
}
