import { Lineage } from "@/components/art/hope/Lineage";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope } from "@/content";
import { CloseLine, DatedMoments } from "./parts";
import { lineageMoments } from "./sources";

/**
 * N6, a choice people have made since 1967: the choice has a history, and the
 * science behind it has moved since the first preservation. Real history only,
 * from hope.ts: no member counts and no other organization named. It sits just
 * before the questions, at the moment of decision. Renders nothing if hope.ts
 * leaves the lineage out.
 */
export function LineageSection() {
  const { lineage } = hope;
  const ordered = lineageMoments();
  if (!lineage || ordered.length === 0) return null;

  // The timeline's spoken label, built from the same moments the list shows.
  // The drawn line runs on to today.
  const label = [
    `Timeline, ${ordered[0].yearLabel ?? ordered[0].year} to today.`,
    ...ordered.map((moment) => `${moment.yearLabel ?? moment.year}: ${moment.title}.`),
  ].join(" ");

  return (
    <Section id="lineage" aria-labelledby="lineage-title" rule>
      <SectionHeading id="lineage-title" title={lineage.title}>
        {lineage.lede}
      </SectionHeading>

      <Reveal className="mt-14 max-w-[40rem] lg:mt-20">
        <Lineage label={label} />
      </Reveal>

      <DatedMoments moments={ordered} columns={5} className="mt-10 lg:mt-12" />

      <CloseLine className="mt-14 lg:mt-16">{lineage.close}</CloseLine>
    </Section>
  );
}
