import { MovingLine } from "@/components/art/hope/MovingLine";
import { Reveal } from "@/components/art/Reveal";
import { Section } from "@/components/ui";
import { hope } from "@/content";
import { CloseLine, DatedMoments, SectionLinks } from "./parts";
import { lineMoments } from "./sources";

/**
 * N1, the line keeps moving: medicine has redrawn the boundary of what can be
 * restored more than once in living memory. An airy section with one idea:
 * the line drawn a little further out each time, then the four moments that
 * moved it, then the scope line that says what they are. The moments are
 * chosen by id in hope.ts, from the full timeline /hope tells.
 *
 * The heading is set as SectionHeading sets it. From `xl` the drawing stands
 * under the title, beside the lede, so the moments follow it closely; below
 * that it takes its own row after the lede, at its full width.
 */
export function LineSection() {
  const { line } = hope;
  const moments = lineMoments();

  return (
    <Section id="line" aria-labelledby="line-title">
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-0">
        <h2 id="line-title" className="type-h2 lg:col-span-6">
          {line.title}
        </h2>
        <p className="type-lede max-w-[36rem] text-fathom lg:col-span-5 lg:col-start-8 lg:pt-2 xl:row-span-2">
          {line.lede}
        </p>
        {/* Never wider than its 600-unit canvas, so the pen stays near 1.5 px. */}
        <Reveal className="mt-8 max-w-[37.5rem] lg:col-span-12 lg:mt-16 xl:col-span-6 xl:row-start-2 xl:mt-12">
          <MovingLine />
        </Reveal>
      </div>

      <DatedMoments moments={moments} columns={4} className="mt-10 lg:mt-12" />

      <CloseLine className="mt-14 lg:mt-16">{line.close}</CloseLine>
      <SectionLinks links={[line.home.link]} className="mt-6" />
    </Section>
  );
}
