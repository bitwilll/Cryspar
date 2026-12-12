import { FirstLight } from "@/components/art/hope/FirstLight";
import { Reveal } from "@/components/art/Reveal";
import { Section } from "@/components/ui";
import { hope, site } from "@/content";
import { CloseLine, HomeMarks, SectionLinks } from "./parts";

/**
 * N3, the first peak: where the wider field is heading, each direction
 * anchored in a result that is real today. A list, not boxed cards, beside
 * first light breaking the horizon (the picture of the goal as a whole, not a
 * diagram of the list), which stays in view while the list is read on wide
 * screens. On a phone the drawing comes between the lede and the list.
 *
 * The four directions belong to the field, not to Cryspar. The research
 * section sits just above on the home page, so a line under the lede says how
 * much of the work is Cryspar's own.
 */
export function VisionSection() {
  const { vision } = hope;

  return (
    <Section id="vision" aria-labelledby="vision-title">
      <div className="grid gap-x-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="vision-title" className="type-h2">
            {vision.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{vision.lede}</p>
          <p className="type-small mt-4 max-w-[34rem] text-fathom">{site.visionOurs}</p>
        </div>

        <div className="mt-12 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <Reveal className="max-w-[40rem] lg:sticky lg:top-28 lg:max-w-none">
            <FirstLight />
          </Reveal>
        </div>

        <ul className="mt-12 border-b border-abyss/14 lg:col-span-6 lg:row-start-2 lg:mt-16">
          {vision.directions.map((direction) => (
            <li key={direction.id} className="border-t border-abyss/14 py-8 lg:py-9">
              <h3 className="type-h3">{direction.toward}</h3>
              <p className="type-lede mt-3 max-w-[34rem] text-abyss/90">{direction.vision}</p>
              <p className="type-small mt-4 max-w-[34rem] text-fathom">
                <span className="font-medium text-abyss">{site.visionToday}:</span> {direction.today}
                <HomeMarks ids={direction.sourceIds} />
              </p>
            </li>
          ))}
        </ul>
      </div>

      <CloseLine className="mt-14 lg:mt-16">{vision.close}</CloseLine>
      <SectionLinks links={[vision.home.link]} className="mt-6" />
    </Section>
  );
}
