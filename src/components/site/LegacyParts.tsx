import { Reveal } from "@/components/art/Reveal";
import { TierMark } from "@/components/art/TierMarks";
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
import { SourceMarks } from "@/components/site/SourceMarks";
import { Status } from "@/components/ui";
import type {
  ComparisonRow,
  ContinuityColumn,
  LegacyCase,
  LegacyInstrument,
  LegacyProvider,
  Source,
  Tier,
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
 * Numbered citations into the legacy page's own source list. `sources` is
 * that list, so the numbers match it wherever the marks appear.
 */
export function Cite({ ids, sources }: { ids: string[]; sources: Source[] }) {
  return <SourceMarks ids={ids} sources={sources} basePath="/legacy" />;
}

/**
 * The legacy instruments as ruled rows. Each one says who delivers it, because
 * who holds what is the whole point of the page.
 */
export function InstrumentList({
  instruments,
  sources,
  detailed = false,
}: {
  instruments: LegacyInstrument[];
  /** The page's source list. When given, each summary carries its citation marks. */
  sources?: Source[];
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
            <p className="type-body max-w-[38rem] text-abyss/90">
              {instrument.summary}
              {sources ? <Cite ids={instrument.sourceIds} sources={sources} /> : null}
            </p>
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
 * `companies`). If the content changes, change these with it, and check the
 * drawings in art/legacy/Holders.tsx still show the same thing.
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
 * What happens if a company no longer exists, set as one more ruled row under
 * who holds what, in the same columns as the parts of the plan above it.
 */
export function CompanyCase({
  item,
  sources,
  className,
}: {
  item: LegacyCase;
  sources: Source[];
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "grid gap-x-10 gap-y-5 border-y border-abyss/14 py-8 lg:grid-cols-12 lg:py-10",
        className,
      )}
    >
      <div className="flex items-start gap-5 lg:col-span-4">
        <OutcomeMark index={2} className="-mt-1 flex-none" />
        <h3 className="type-h3">{item.title}</h3>
      </div>
      <p className="type-body max-w-[38rem] text-abyss/90 lg:col-span-7 lg:col-start-6">
        {item.body}
        <Cite ids={item.sourceIds} sources={sources} />
      </p>
    </Reveal>
  );
}

/**
 * The two futures the plan is written for, side by side on wide screens, each
 * under its sign. The first is what the plan secures in either future.
 */
export function FutureCases({
  cases,
  sources,
  className,
}: {
  cases: LegacyCase[];
  sources: Source[];
  className?: string;
}) {
  return (
    <Reveal as="ul" className={cn("grid border-b border-abyss/14 lg:grid-cols-2", className)}>
      {cases.map((item, index) => (
        <li
          key={item.title}
          className={cn(
            "border-t border-abyss/14 py-8 lg:py-10",
            index === 0 ? "lg:pr-10" : "lg:border-l lg:pl-10",
          )}
        >
          <OutcomeMark index={index} className="-ml-1 size-14!" />
          <h3 className="type-h3 mt-5">{item.title}</h3>
          <p className="type-body mt-3 max-w-[34rem] text-fathom">
            {item.body}
            <Cite ids={item.sourceIds} sources={sources} />
          </p>
        </li>
      ))}
    </Reveal>
  );
}

/**
 * What each membership puts in place for the plan: one column per membership,
 * listing only what it includes. The values are the rows of
 * `membership.comparison` the page names, so the two pages never disagree; a
 * "—" (not included) is left out rather than shown. No prices: they stay on
 * /membership, beside their terms.
 */
export function MembershipPlans({
  tiers,
  rows,
  className,
}: {
  /** In the order horizon, meridian, continuum, matching the values in each row. */
  tiers: Tier[];
  rows: ComparisonRow[];
  className?: string;
}) {
  return (
    <Reveal className={cn("grid border-y border-abyss/14 lg:grid-cols-3", className)}>
      {tiers.map((tier, index) => {
        const items = rows
          .map((row) => ({ label: row.label, value: row.values[index] }))
          .filter((item) => item.value && item.value !== "—");
        return (
          <article
            key={tier.id}
            aria-labelledby={`plan-${tier.id}`}
            className={cn(
              "py-8 lg:py-10",
              index === 0
                ? "lg:pr-10"
                : "border-t border-abyss/14 lg:border-t-0 lg:border-l lg:px-10 lg:last:pr-0",
            )}
          >
            <TierMark tier={tier.id} flush />
            <h3 id={`plan-${tier.id}`} className="type-h3 mt-5">
              {tier.name}
            </h3>
            {/* Two lines tall on wide screens, so the rows below line up across the columns. */}
            <p className="type-small mt-1.5 text-fathom lg:min-h-[3.1em]">{tier.audience}</p>
            <dl className="mt-6 space-y-4 border-t border-abyss/10 pt-6">
              {items.map((item) => (
                <div key={item.label}>
                  <dt className="type-label text-fathom">{item.label}</dt>
                  <dd className="type-body mt-1 text-abyss">{item.value}</dd>
                </div>
              ))}
            </dl>
          </article>
        );
      })}
    </Reveal>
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
