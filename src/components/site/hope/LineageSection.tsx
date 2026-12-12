import { Lineage } from "@/components/art/hope/Lineage";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import type { HopeContent, HopeMoment } from "@/content/types";
import { cn } from "@/lib/cn";
import { CloseLine, HopeMarks, Scope, titleId, yearOf } from "../HopeParts";

/* One column per moment on wide screens; six would be too narrow, so they take two rows of three. */
const COLUMNS: Record<number, string> = {
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5 lg:gap-x-6",
  6: "lg:grid-cols-3",
};

/**
 * Dated moments, oldest first. On phones they stand on a rail down the left
 * edge, each year ticked onto it. From `sm` up they sit in columns under one
 * hairline, read left to right like the timeline drawn above them. The years
 * are the markers: this is a true sequence, so nothing is numbered.
 */
function MomentColumns({ moments, className }: { moments: HopeMoment[]; className?: string }) {
  return (
    <ol
      className={cn(
        "grid gap-y-9 border-l border-abyss/14 pl-5",
        "sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:border-t sm:border-l-0 sm:pt-8 sm:pl-0",
        COLUMNS[moments.length] ?? "lg:grid-cols-4",
        className,
      )}
    >
      {moments.map((moment) => {
        const year = yearOf(moment);
        return (
          <li key={moment.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute top-3.5 -left-5 h-px w-2.5 bg-abyss/40 sm:hidden"
            />
            <p
              aria-hidden="true"
              className="type-figure text-[1.75rem] leading-none text-abyss lg:text-[2rem]"
            >
              {year}
            </p>
            <h3 className="type-h4 mt-3 text-abyss">
              <span className="sr-only">{year}: </span>
              {moment.title}
            </h3>
            <p className="type-small mt-2 text-fathom">
              {moment.body}
              <HopeMarks ids={moment.sourceIds} />
            </p>
            {moment.scope ? <Scope className="mt-2.5">{moment.scope}</Scope> : null}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * 9. A choice people have made since 1967: the long version of the home
 * page's N6. One horizon on a true year scale with a post for each moment,
 * then the moments themselves, then the scope line. The timeline carries
 * information, so it is announced as one image with every moment in its
 * label, built from the list so the two always agree.
 */
export function LineageSection({ lineage }: { lineage: NonNullable<HopeContent["lineage"]> }) {
  const id = titleId(lineage.anchor);
  const moments = [...lineage.moments].sort((a, b) => a.year - b.year);
  const label = `A timeline from ${moments[0]?.year ?? ""} to today. ${moments
    .map((moment) => `${yearOf(moment)}: ${moment.title}.`)
    .join(" ")}`;

  return (
    <Section id={lineage.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={lineage.title}>
        {lineage.lede}
      </SectionHeading>

      <Reveal className="mt-14 max-w-[40rem] lg:mt-20">
        <Lineage label={label} />
      </Reveal>

      <MomentColumns moments={moments} className="mt-10 lg:mt-12" />

      <CloseLine className="mt-14 lg:mt-16">{lineage.close}</CloseLine>
    </Section>
  );
}
