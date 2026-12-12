import { Crossings } from "@/components/art/hope/Crossings";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope } from "@/content";
import { CloseLine, HopeMarks, Scope, titleId, yearOf } from "../HopeParts";

/**
 * 2. Once impossible: ordinary medicine that was once a frontier. A viaduct
 * with one arch for each crossing, then the crossings as a ledger in date
 * order: the year, what was crossed, and what happened. The close says once,
 * with confidence, that these were crossed.
 */
export function OnceImpossibleSection() {
  const { onceImpossible: section } = hope;
  const id = titleId(section.anchor);

  return (
    <Section id={section.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={section.title}>
        {section.lede}
      </SectionHeading>

      <Reveal className="mt-14 max-w-[38rem] lg:mt-20">
        <Crossings />
      </Reveal>

      <ol className="mt-10 border-b border-abyss/14 lg:mt-12">
        {section.cases.map((moment) => {
          const year = yearOf(moment);
          return (
            <li
              key={moment.id}
              className="grid gap-x-10 gap-y-3 border-t border-abyss/14 py-7 sm:grid-cols-[6.5rem_1fr] lg:grid-cols-12 lg:py-9"
            >
              <p
                aria-hidden="true"
                className="type-figure text-[1.75rem] leading-none text-abyss sm:row-span-2 lg:col-span-2 lg:row-span-1 lg:text-[2rem]"
              >
                {year}
              </p>
              <h3 className="type-h4 text-abyss lg:col-span-3">
                <span className="sr-only">{year}: </span>
                {moment.title}
              </h3>
              <div className="sm:col-start-2 lg:col-span-6 lg:col-start-6">
                <p className="type-body max-w-[36rem] text-fathom">
                  {moment.body}
                  <HopeMarks ids={moment.sourceIds} />
                </p>
                {moment.scope ? <Scope className="mt-2.5">{moment.scope}</Scope> : null}
              </div>
            </li>
          );
        })}
      </ol>

      <CloseLine className="mt-14 lg:mt-16">{section.close}</CloseLine>
    </Section>
  );
}
