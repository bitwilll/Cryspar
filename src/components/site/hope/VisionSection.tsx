import { Section, SectionHeading } from "@/components/ui";
import { hope, site } from "@/content";
import { CloseLine, HopeMarks, titleId } from "../HopeParts";

/**
 * 5. The vision, the first emotional peak: where the wider field is heading,
 * each direction anchored in a result that is real today. No drawing: the
 * intro already pictures the goal, and here the words are the image. The
 * paragraph is the page's one large typographic moment, in the conditional.
 *
 * The four directions belong to the field, not to Cryspar. Cryspar's own
 * research questions appear just above, in the frontier, so a line under the
 * lede says how much of this is Cryspar's, in the words the home page uses.
 */
export function VisionSection() {
  const { vision } = hope;
  const id = titleId(vision.anchor);

  return (
    <Section id={vision.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={vision.title}>
        <p>{vision.lede}</p>
        <p className="type-small mt-4">{site.visionOurs}</p>
      </SectionHeading>

      <p className="mt-14 max-w-[44rem] font-serif text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] leading-[1.4] font-light text-pretty text-abyss lg:mt-20">
        {vision.paragraph}
      </p>

      <ul className="mt-14 border-b border-abyss/14 lg:mt-20">
        {vision.directions.map((direction) => (
          <li
            key={direction.id}
            className="grid gap-x-10 gap-y-3 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
          >
            <h3 className="type-h4 text-abyss lg:col-span-4">{direction.toward}</h3>
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="type-body max-w-[36rem] text-abyss/90">{direction.vision}</p>
              <p className="type-small mt-3 max-w-[36rem] text-fathom">
                <span className="font-medium text-abyss">Today:</span> {direction.today}
                <HopeMarks ids={direction.sourceIds} />
              </p>
            </div>
          </li>
        ))}
      </ul>

      <CloseLine className="mt-14 lg:mt-16">{vision.close}</CloseLine>
    </Section>
  );
}
