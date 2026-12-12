import { MovingLine } from "@/components/art/hope/MovingLine";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope } from "@/content";
import type { HopeMoment } from "@/content/types";
import { cn } from "@/lib/cn";
import { CloseLine, HopeMarks, Scope, titleId, yearOf } from "../HopeParts";

/**
 * The moments, oldest first, on one rail. On phones the rail runs down the
 * left edge with each year above its title; from `sm` up the years stand in
 * their own column, each ticked onto the rail beside it. The years are the
 * markers (a true sequence), so nothing is numbered. The visible year is
 * hidden from assistive technology, which hears it at the start of the title.
 */
function MomentRail({ moments, className }: { moments: HopeMoment[]; className?: string }) {
  const ordered = [...moments].sort((a, b) => a.year - b.year);

  return (
    <ol className={className}>
      {ordered.map((moment, index) => {
        const year = yearOf(moment);
        const last = index === ordered.length - 1;
        // A label that spans two dates is set smaller, so it fits the year column.
        const span = year.length > 4;

        return (
          <li
            key={moment.id}
            className={cn(
              "relative grid border-l border-abyss/14 pl-6",
              "sm:grid-cols-[7.5rem_1fr] sm:border-l-0 sm:pl-0",
              !last && "pb-10 sm:pb-0",
            )}
          >
            {/* The tick that sets this year on the rail. */}
            <span
              aria-hidden="true"
              className="absolute top-3.5 left-0 h-px w-2.5 bg-abyss/40 sm:left-[7.5rem] lg:top-4"
            />
            <p
              aria-hidden="true"
              className={cn(
                "type-figure text-abyss sm:pr-6 sm:text-right",
                span
                  ? "text-[1.25rem] leading-tight sm:pt-0.5"
                  : "text-[1.75rem] leading-none lg:text-[2rem]",
              )}
            >
              {year}
            </p>
            <div
              className={cn(
                "mt-3 sm:mt-0 sm:border-l sm:border-abyss/14 sm:pl-8",
                !last && "sm:pb-12",
              )}
            >
              <h3 className="type-h4 text-abyss">
                <span className="sr-only">{year}: </span>
                {moment.title}
              </h3>
              <p className="type-body mt-2 max-w-[36rem] text-fathom">
                {moment.body}
                <HopeMarks ids={moment.sourceIds} />
              </p>
              {moment.scope ? <Scope className="mt-2.5">{moment.scope}</Scope> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * 1. The line keeps moving: the long version of the home page's N1. Every
 * moment of the timeline, each with its scope note, beside the line drawn a
 * little further out each time. On wide screens the drawing stays in view
 * while the list is read; on a phone it comes between the lede and the list.
 * The scope line closes the section.
 */
export function TheLineSection() {
  const { line } = hope;
  const id = titleId(line.anchor);

  return (
    <Section id={line.anchor} aria-labelledby={id}>
      <SectionHeading id={id} title={line.title}>
        {line.lede}
      </SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-12 lg:mt-20 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <Reveal className="max-w-[30rem] lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:max-w-none">
            <MovingLine />
          </Reveal>
        </div>
        <MomentRail moments={line.moments} className="lg:col-span-7 lg:row-start-1" />
      </div>

      <CloseLine className="mt-14 lg:mt-16">{line.close}</CloseLine>
    </Section>
  );
}
