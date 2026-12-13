import { Lineage } from "@/components/art/hope/Lineage";
import { Reveal } from "@/components/art/Reveal";
import { Section } from "@/components/ui";
import { hope } from "@/content";
import { CloseLine, DatedMoments } from "./parts";
import { lineageMoments } from "./sources";

/**
 * N6, a choice people have made since 1967: the choice has a history, and the
 * science behind it has moved since the first preservation. Real history only,
 * from hope.ts: no member counts and no other organization named. It sits just
 * before the questions, at the moment of decision. Renders nothing if hope.ts
 * leaves the lineage out.
 *
 * Laid out as the line keeps moving is, near the top of the page: from `xl`
 * the timeline under the title, beside the lede, and below that in its own
 * row after the lede; then the moments it marks.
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
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-0">
        <h2 id="lineage-title" className="type-h2 lg:col-span-6">
          {lineage.title}
        </h2>
        <p className="type-lede max-w-[36rem] text-fathom lg:col-span-5 lg:col-start-8 lg:pt-2 xl:row-span-2">
          {lineage.lede}
        </p>
        {/* Never wider than its 600-unit canvas, so the pen stays near 1.5 px. */}
        <Reveal className="mt-8 max-w-[37.5rem] lg:col-span-12 lg:mt-16 xl:col-span-6 xl:row-start-2 xl:mt-12">
          <Lineage label={label} />
        </Reveal>
      </div>

      <DatedMoments moments={ordered} columns={5} className="mt-10 lg:mt-12" />

      <CloseLine className="mt-14 lg:mt-16">{lineage.close}</CloseLine>
    </Section>
  );
}
