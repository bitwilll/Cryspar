import { step } from "@/components/art/primitives";
import { Reveal } from "@/components/art/Reveal";
import { AimMark } from "@/components/art/research/AimMarks";
import { FrontierMark } from "@/components/art/research/FrontierMarks";
import { PACE, paceX, pacePoint } from "@/components/art/research/pace";
import { PaceLine, paceOrder } from "@/components/art/research/PaceLine";
import type {
  ResearchAim,
  ResearchFrontier,
  ResearchMaturity,
  ResearchPaceStep,
  Source,
} from "@/content/types";
import { cn } from "@/lib/cn";
import { SourceMarks } from "./SourceMarks";

const maturity: Record<ResearchMaturity, { label: string; level: 1 | 2 | 3 }> = {
  demonstrated: { label: "demonstrated in laboratories", level: 3 },
  early: { label: "early results exist", level: 2 },
  speculative: { label: "speculative", level: 1 },
};

/**
 * How far the wider field has come on a question: three bars, filled from the
 * left. It describes the field, never Cryspar's own progress. Inside a
 * <Reveal> the bars fade in one after another; `order` places them in the
 * row's arrival.
 */
export function Maturity({
  value,
  order = 0,
  className,
}: {
  value: ResearchMaturity;
  order?: number;
  className?: string;
}) {
  const { label, level } = maturity[value];
  return (
    <span className={cn("type-label inline-flex items-center gap-2.5 text-fathom", className)}>
      <span className="flex gap-1" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              "art-fade h-1.5 w-4 rounded-full",
              bar <= level ? "bg-tide" : "bg-abyss/15",
            )}
            style={step(order + bar)}
          />
        ))}
      </span>
      <span>The wider field: {label}</span>
    </span>
  );
}

/** Home page: the four research questions at a glance. */
export function AimTeasers({ aims }: { aims: ResearchAim[] }) {
  return (
    <Reveal as="ul" className="grid gap-x-10 border-b border-abyss/14 md:grid-cols-2">
      {aims.map((aim, index) => (
        <li key={aim.id} className="flex flex-col border-t border-abyss/14 py-8 lg:py-10">
          <AimMark aim={aim.id} order={index * 1.5} className="mb-5 size-14" />
          <h3 className="type-h3">{aim.title}</h3>
          <p className="type-body mt-3 max-w-[34rem] text-fathom">{aim.question}</p>
          <Maturity value={aim.maturity} order={index * 1.5 + 2} className="mt-auto pt-6" />
        </li>
      ))}
    </Reveal>
  );
}

/** Research page: each question in full, with the state of the field beside it. */
export function AimList({ aims, sources }: { aims: ResearchAim[]; sources: Source[] }) {
  return (
    <Reveal as="ol" className="border-b border-abyss/14">
      {aims.map((aim, index) => (
        <li
          key={aim.id}
          className="grid gap-x-10 gap-y-6 border-t border-abyss/14 py-10 lg:grid-cols-12 lg:py-14"
        >
          <div className="lg:col-span-4">
            <AimMark aim={aim.id} order={index * 1.5} className="mb-5 size-14" />
            <h3 className="type-h3">{aim.title}</h3>
            <Maturity value={aim.maturity} order={index * 1.5 + 2} className="mt-4" />
            <p className="type-small mt-3 max-w-[22rem] text-fathom">{aim.maturityNote}</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="max-w-[38rem] font-serif text-[1.375rem] leading-[1.35] text-abyss">
              {aim.question}
            </p>
            <p className="type-body mt-5 max-w-[38rem] text-abyss/90">
              {aim.approach}
              <SourceMarks ids={aim.sourceIds} sources={sources} basePath="/research" />
            </p>
          </div>
        </li>
      ))}
    </Reveal>
  );
}

/**
 * Research page: the pace of the wider field. On screens wide enough to read
 * it, the steps are first drawn to scale on one line of years, with an arc
 * over `span` (two step ids) labelled with `span.label`. The drawing repeats
 * the list under it, so it is hidden from assistive technology; the list
 * carries every year, result and source.
 */
export function PaceTimeline({
  steps,
  sources,
  span,
}: {
  steps: ResearchPaceStep[];
  sources: Source[];
  span?: { from: string; to: string; label: string };
}) {
  if (steps.length === 0) return null;

  const years = [...new Set(steps.map((item) => item.year))].sort((a, b) => a - b);
  const scale = { first: years[0], last: years[years.length - 1] };
  const from = steps.find((item) => item.id === span?.from)?.year;
  const to = steps.find((item) => item.id === span?.to)?.year;
  const arc: [number, number] | undefined =
    from !== undefined && to !== undefined && from < to ? [from, to] : undefined;

  return (
    <div>
      <div aria-hidden="true" className="mb-12 hidden sm:block lg:mb-16">
        <Reveal className="relative">
          <PaceLine years={years} span={arc} />
          {years.map((year, index) => (
            <span
              key={year}
              className="type-label tabular art-fade absolute -translate-x-1/2 whitespace-nowrap text-fathom"
              style={{ ...pacePoint(paceX(year, scale), PACE.base + 15), ...step(paceOrder(index)) }}
            >
              {year}
            </span>
          ))}
          {arc && span ? (
            <span
              className="type-label art-fade absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-fathom"
              style={{
                ...pacePoint(
                  (paceX(arc[0], scale) + paceX(arc[1], scale)) / 2,
                  PACE.base - PACE.rise * 0.42,
                ),
                ...step(4),
              }}
            >
              {span.label}
            </span>
          ) : null}
        </Reveal>
      </div>

      <ol className="border-b border-abyss/14">
        {steps.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-5 gap-y-2 border-t border-abyss/14 py-7 sm:grid-cols-[6.5rem_1fr] lg:grid-cols-12 lg:gap-x-10 lg:py-8"
          >
            <p
              aria-hidden="true"
              className="type-figure text-[1.75rem] leading-none text-abyss sm:text-[2.125rem] lg:col-span-2"
            >
              {item.year}
            </p>
            <h3 className="type-h4 col-start-2 text-abyss lg:col-span-4 lg:col-start-3">
              <span className="sr-only">{item.year}: </span>
              {item.title}
            </h3>
            <div className="col-start-2 lg:col-span-6 lg:col-start-7">
              <p className="type-body max-w-[38rem] text-abyss/90">
                {item.body}
                <SourceMarks ids={item.sourceIds} sources={sources} basePath="/research" />
              </p>
              {item.scope ? (
                <p className="type-small mt-2 max-w-[38rem] text-fathom">{item.scope}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Research page: what gene editing cannot do yet, each with where the work stands. */
export function FrontierList({ items, sources }: { items: ResearchFrontier[]; sources: Source[] }) {
  return (
    <Reveal as="ul" className="grid border-b border-abyss/14 lg:grid-cols-3">
      {items.map((item, index) => (
        <li
          key={item.id}
          className={
            index === 0
              ? "border-t border-abyss/14 py-8 lg:pr-10"
              : "border-t border-abyss/14 py-8 lg:border-l lg:px-10 lg:last:pr-0"
          }
        >
          <FrontierMark id={item.id} order={index * 1.5} className="mb-5 size-14" />
          <h3 className="type-h3">{item.title}</h3>
          <p className="type-body mt-3 text-fathom">
            {item.body}
            <SourceMarks ids={item.sourceIds} sources={sources} basePath="/research" />
          </p>
        </li>
      ))}
    </Reveal>
  );
}
