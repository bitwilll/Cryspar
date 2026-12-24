import { COUNTRIES } from "@/components/account/countries";
import {
  FOR_WHOM,
  LIMITS,
  PACE,
  type PlanAnswers,
  REASONS,
  TRAVEL,
} from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { Field, inputStyles, Options, pageStyles, RoomLeft } from "../controls";

/** The questions of onboarding, as the plan page asks them again. The arrangement has a place of its own. */
export type Question = Exclude<keyof PlanAnswers, "interest">;

export const QUESTIONS: ReadonlyArray<{ id: Question; label: string }> = [
  { id: "ownWords", label: "Why you began" },
  { id: "reasons", label: "What matters to you" },
  { id: "callName", label: "What we call you" },
  { id: "country", label: "Where home is" },
  { id: "travel", label: "How you live" },
  { id: "forWhom", label: "Who the plan is for" },
  { id: "pace", label: "Your pace" },
];

const label = (options: ReadonlyArray<{ id: string; label: string }>, id: string | null) =>
  options.find((option) => option.id === id)?.label ?? "";

/** Whether they have begun: in the first questions, or by answering any of them on the plan itself. */
export function hasBegun(onboardingStep: number, answers: PlanAnswers): boolean {
  return onboardingStep > 0 || Object.values(answers).some((answer) => answer?.length);
}

/** An answer as a line to read. Empty while there is none. */
export function said(question: Question, answers: PlanAnswers): string {
  switch (question) {
    case "ownWords":
      return answers.ownWords ? `“${answers.ownWords}”` : "";
    case "reasons":
      return REASONS.filter(({ id }) => answers.reasons.includes(id))
        .map((reason, index) =>
          index === 0 ? reason.label : reason.label.charAt(0).toLowerCase() + reason.label.slice(1),
        )
        .join(", ");
    case "travel":
      return label(TRAVEL, answers.travel);
    case "forWhom":
      return label(FOR_WHOM, answers.forWhom);
    case "pace":
      return label(PACE, answers.pace);
    default:
      return answers[question];
  }
}

/** The control that changes one answer. */
export function Control({
  question,
  id,
  answers,
  onChange,
}: {
  question: Question;
  /** For the field, so that its label finds it. */
  id: string;
  answers: PlanAnswers;
  onChange: (changes: Partial<PlanAnswers>) => void;
}) {
  switch (question) {
    case "callName":
      return (
        <Field label="What would you like to be called?" htmlFor={id}>
          <input
            id={id}
            type="text"
            autoComplete="nickname"
            maxLength={LIMITS.callName}
            value={answers.callName}
            onChange={(event) => onChange({ callName: event.target.value })}
            className={inputStyles}
          />
        </Field>
      );
    case "country":
      return (
        <Field label="Which country is home?" htmlFor={id}>
          <input
            id={id}
            type="text"
            autoComplete="country-name"
            list={`${id}-countries`}
            maxLength={LIMITS.country}
            value={answers.country}
            onChange={(event) => onChange({ country: event.target.value })}
            className={inputStyles}
          />
          <datalist id={`${id}-countries`}>
            {COUNTRIES.map((country) => (
              <option key={country} value={country} />
            ))}
          </datalist>
        </Field>
      );
    case "travel":
      return (
        <Options
          legend="How do you live?"
          options={TRAVEL}
          chosen={answers.travel ? [answers.travel] : []}
          onChange={([travel]) => onChange({ travel })}
        />
      );
    case "forWhom":
      return (
        <Options
          legend="Who is this plan for?"
          options={FOR_WHOM}
          chosen={answers.forWhom ? [answers.forWhom] : []}
          onChange={([forWhom]) => onChange({ forWhom })}
        />
      );
    case "pace":
      return (
        <Options
          legend="Where are you with this?"
          options={PACE}
          chosen={answers.pace ? [answers.pace] : []}
          onChange={([pace]) => onChange({ pace })}
        />
      );
    case "reasons":
      return (
        <Options
          several
          legend="What matters to you? Choose as many as you like."
          options={REASONS}
          chosen={answers.reasons}
          onChange={(reasons) => onChange({ reasons })}
          className="[&>div]:sm:grid-cols-[1.2fr_1fr]"
        />
      );
    case "ownWords":
      return (
        <Field label="Why does this matter to you?" htmlFor={id}>
          <textarea
            id={id}
            maxLength={LIMITS.ownWords}
            aria-describedby={`${id}-room`}
            value={answers.ownWords}
            onChange={(event) => onChange({ ownWords: event.target.value })}
            className={cn(inputStyles, pageStyles, "min-h-40")}
          />
          <RoomLeft id={`${id}-room`} length={answers.ownWords.length} most={LIMITS.ownWords} />
        </Field>
      );
  }
}
