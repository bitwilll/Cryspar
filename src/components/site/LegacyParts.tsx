import { Reveal } from "@/components/art/Reveal";
import { ContinuityMark } from "@/components/art/legacy/ContinuityMarks";
import {
  CopiesLane,
  HolderArt,
  SignedLane,
  type Holder,
} from "@/components/art/legacy/Holders";
import { InstrumentMark } from "@/components/art/legacy/InstrumentMarks";
import { OutcomeMark } from "@/components/art/legacy/OutcomeMarks";
import { PlanStepMark, StepLink } from "@/components/art/legacy/PlanSteps";
import { Status } from "@/components/ui";
import type {
  ContinuityColumn,
  LegacyInstrument,
  LegacyProvider,
  TitledText,
} from "@/content/types";
import { cn } from "@/lib/cn";

const providerLabel: Record<LegacyProvider, string> = {
  cryspar: "Cryspar",
  bitwill: "With BitWill",
  counsel: "Your own counsel",
  shared: "Cryspar and BitWill",
};

/**
 * The legacy instruments as ruled rows. Each one says who delivers it, because
 * who holds what is the whole point of the page.
 */
export function InstrumentList({
  instruments,
  detailed = false,
}: {
  instruments: LegacyInstrument[];
  /** Show each instrument's points as well as its summary. */
  detailed?: boolean;
}) {
  return (
    <Reveal as="ul" className="border-b border-abyss/14">
      {instruments.map((instrument, index) => (
        <li
          key={instrument.id}
          className="grid gap-x-10 gap-y-5 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
        >
          <div className="flex items-start gap-5 lg:col-span-4">
            <InstrumentMark id={instrument.id} index={index} className="-mt-1" />
            <div>
              <h3 className="type-h3">{instrument.name}</h3>
              <Status
                tone={instrument.provider === "bitwill" || instrument.provider === "shared" ? "tide" : "muted"}
                className="mt-3"
              >
                {providerLabel[instrument.provider]}
              </Status>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="type-body max-w-[38rem] text-abyss/90">{instrument.summary}</p>
            {detailed ? (
              <ul className="mt-5 max-w-[38rem] space-y-2.5">
                {instrument.points.map((point) => (
                  <li key={point} className="type-small flex gap-3 text-fathom">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-px w-3 flex-none bg-tide"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </Reveal>
  );
}

/**
 * The two kinds of continuity, side by side on wide screens: what the plan
 * puts in place now, and what it keeps open. Each column carries the sign of
 * its branch in the page's opening drawing, and its list is marked the same
 * way: a solid rule for what is in place, a dashed one for what is kept open.
 * Both lists are set in the same type at the same contrast. The column
 * headings are h3s, so place this under a section's h2.
 */
export function ContinuityColumns({
  now,
  open,
  className,
}: {
  now: ContinuityColumn;
  open: ContinuityColumn;
  className?: string;
}) {
  const columns = [
    { kind: "now", column: now },
    { kind: "open", column: open },
  ] as const;

  return (
    <Reveal className={cn("grid border-y border-abyss/14 lg:grid-cols-2", className)}>
      {columns.map(({ kind, column }, index) => (
        <div
          key={kind}
          className={cn(
            "py-8 lg:py-10",
            index === 0 ? "lg:pr-10" : "border-t border-abyss/14 lg:border-t-0 lg:border-l lg:pl-10",
          )}
        >
          <ContinuityMark kind={kind} index={index} className="-ml-1" />
          <h3 className="type-h3 mt-5">{column.title}</h3>
          <ul className="mt-5 max-w-[34rem] space-y-3">
            {column.items.map((item) => (
              <li key={item} className="type-body flex gap-3 text-abyss/90">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-[0.8em] w-3 flex-none",
                    kind === "now" ? "h-px bg-tide" : "border-t border-dashed border-tide",
                  )}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Reveal>
  );
}

/**
 * The keepers, in the order the drawings are made to stand in. Every line
 * restates src/content/legacy.ts (the instruments, the BitWill principles and
 * the third outcome). If the content changes, change these with it, and check
 * the drawings in art/legacy/Holders.tsx still show the same thing.
 *
 * The captions say what each keeper holds, not what it never holds. Do not add
 * a keys line here: the page states it once in the BitWill principles and
 * once in the questions. The portal's status-only role is stated here as a
 * plain design fact.
 */
const holders: Array<{ who: Holder; name: string; holds: string }> = [
  {
    who: "you",
    name: "You",
    holds:
      "Your keys and seed phrase stay with you. You create and sign the transactions on your own device.",
  },
  {
    who: "bitwill",
    name: "BitWill",
    holds:
      "Holds encrypted instructions that it cannot read, split and distributed across independent infrastructure.",
  },
  {
    who: "cryspar",
    name: "Cryspar",
    holds:
      "The member portal will keep copies of your will, directives and written wishes once it opens. For your Bitcoin plan, the portal shows status only.",
  },
  {
    who: "counsel",
    name: "Your own counsel",
    holds:
      "Your lawyers draft your will, directives and any trust. Your will and trusts rest with them and your trustees.",
  },
];

/**
 * Who holds what: four keepers, each a drawing with a line of text. Only two
 * things are drawn passing between them, and only from the `sm` breakpoint,
 * where the keepers stand side by side (two by two, then four across): signed
 * transactions from you toward BitWill, and copies from counsel toward
 * Cryspar. Nothing is drawn between BitWill and Cryspar, and no key crosses
 * any line. Do not add a lane without a sentence in the content behind it.
 *
 * On a phone each drawing sits beside its text, and the text carries the
 * connections.
 */
export function WhoHoldsWhat({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <figcaption className="type-h4 text-abyss">Who holds what</figcaption>
      <Reveal as="ul" className="mt-8 grid gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:mt-10 lg:grid-cols-4">
        {holders.map((holder, index) => (
          <li key={holder.who} className="grid grid-cols-[6.5rem_1fr] gap-x-5 sm:block">
            <div className="flex items-center max-sm:self-start">
              <HolderArt who={holder.who} index={index} className="w-26! flex-none" />
              {holder.who === "you" ? (
                <SignedLane index={index} className="mr-4 ml-3 max-sm:hidden" />
              ) : null}
              {holder.who === "cryspar" ? (
                <CopiesLane index={index} className="mr-3 -ml-7 max-sm:hidden" />
              ) : null}
            </div>
            <div className="max-sm:pt-1 sm:mt-5">
              <p className="type-label text-abyss">{holder.name}</p>
              <p className="type-small mt-1.5 max-w-[22rem] text-fathom sm:pr-6 lg:pr-8">
                {holder.holds}
              </p>
            </div>
          </li>
        ))}
      </Reveal>
    </figure>
  );
}

/**
 * The steps of making a plan, as a connected sequence: a line runs from each
 * step's mark to the next. Across on wide screens, down the side on narrow
 * ones.
 */
export function PlanSteps({ steps }: { steps: TitledText[] }) {
  return (
    <Reveal as="ol" className="mt-8 grid gap-x-8 gap-y-8 lg:mt-10 lg:grid-cols-4">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-x-5 lg:block">
            {/* Pulled left so the drawn shapes, not their canvas, stand on the text's edge. */}
            <div className="-ml-1.5 lg:flex lg:items-center lg:gap-2">
              <PlanStepMark index={index} />
              {last ? null : (
                <>
                  {/* From this mark to the next: 2rem of gap, less a little air at each end. */}
                  <StepLink
                    index={index}
                    direction="across"
                    className="hidden w-[calc(100%-2rem)] lg:block"
                  />
                  <StepLink
                    index={index}
                    direction="down"
                    className="absolute top-14 -left-1.5 h-[calc(100%-2rem)] lg:hidden"
                  />
                </>
              )}
            </div>
            <div className="lg:mt-5">
              <span className="type-figure block text-[2.25rem] leading-none text-tide">
                {index + 1}
              </span>
              <h4 className="type-h4 mt-4">{step.title}</h4>
              <p className="type-small mt-2 max-w-[34rem] text-fathom">{step.body}</p>
            </div>
          </li>
        );
      })}
    </Reveal>
  );
}

/**
 * The three cases the plan holds through, side by side on wide screens, each
 * under its sign. The first is what the plan secures from the start.
 */
export function OutcomeList({ outcomes }: { outcomes: TitledText[] }) {
  return (
    <Reveal as="ul" className="mt-14 grid border-b border-abyss/14 lg:mt-20 lg:grid-cols-3">
      {outcomes.map((outcome, index) => (
        <li
          key={outcome.title}
          className={cn(
            "border-t border-abyss/14 py-8",
            index === 0 ? "lg:pr-10" : "lg:border-l lg:px-10 lg:last:pr-0",
          )}
        >
          <OutcomeMark index={index} className="-ml-1 size-14!" />
          <h3 className="type-h3 mt-5">{outcome.title}</h3>
          <p className="type-body mt-3 text-fathom">{outcome.body}</p>
        </li>
      ))}
    </Reveal>
  );
}
