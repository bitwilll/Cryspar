import type { ResearchAim, ResearchMaturity, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { SourceMarks } from "./SourceMarks";

const maturity: Record<ResearchMaturity, { label: string; level: 1 | 2 | 3 }> = {
  demonstrated: { label: "demonstrated in laboratories", level: 3 },
  early: { label: "early results exist", level: 2 },
  speculative: { label: "speculative", level: 1 },
};

/**
 * How far the wider field has come on a question: three bars, filled from the
 * left. It describes the field, never Cryspar's own progress.
 */
export function Maturity({ value, className }: { value: ResearchMaturity; className?: string }) {
  const { label, level } = maturity[value];
  return (
    <span className={cn("type-label inline-flex items-center gap-2.5 text-fathom", className)}>
      <span className="flex gap-1" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn("h-1.5 w-4 rounded-full", step <= level ? "bg-tide" : "bg-abyss/15")}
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
    <ul className="grid gap-x-10 border-b border-abyss/14 md:grid-cols-2">
      {aims.map((aim) => (
        <li key={aim.id} className="flex flex-col border-t border-abyss/14 py-8 lg:py-10">
          <h3 className="type-h3">{aim.title}</h3>
          <p className="type-body mt-3 max-w-[34rem] text-fathom">{aim.question}</p>
          <Maturity value={aim.maturity} className="mt-auto pt-6" />
        </li>
      ))}
    </ul>
  );
}

/** Research page: each question in full, with the state of the field beside it. */
export function AimList({ aims, sources }: { aims: ResearchAim[]; sources: Source[] }) {
  return (
    <ol className="border-b border-abyss/14">
      {aims.map((aim) => (
        <li
          key={aim.id}
          className="grid gap-x-10 gap-y-6 border-t border-abyss/14 py-10 lg:grid-cols-12 lg:py-14"
        >
          <div className="lg:col-span-4">
            <h3 className="type-h3">{aim.title}</h3>
            <Maturity value={aim.maturity} className="mt-4" />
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
    </ol>
  );
}
