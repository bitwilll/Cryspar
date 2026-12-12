import { MovingLine } from "@/components/art/hope/MovingLine";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope } from "@/content";
import { CloseLine, DatedMoments, SectionLinks } from "./parts";
import { lineMoments } from "./sources";

/**
 * N1, the line keeps moving: medicine has redrawn the boundary of what can be
 * restored more than once in living memory. An airy section with one idea:
 * the line drawn a little further out each time, then the four moments that
 * moved it, then the scope line that says what they are. The moments are
 * chosen by id in hope.ts, from the full timeline /hope tells.
 */
export function LineSection() {
  const { line } = hope;
  const moments = lineMoments();

  return (
    <Section id="line" aria-labelledby="line-title">
      <SectionHeading id="line-title" title={line.title}>
        {line.lede}
      </SectionHeading>

      <Reveal className="mt-14 max-w-[40rem] lg:mt-20">
        <MovingLine />
      </Reveal>

      <DatedMoments moments={moments} columns={4} className="mt-10 lg:mt-12" />

      <CloseLine className="mt-14 lg:mt-16">{line.close}</CloseLine>
      <SectionLinks links={[line.home.link]} className="mt-6" />
    </Section>
  );
}
