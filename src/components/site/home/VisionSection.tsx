import { FirstLight } from "@/components/art/hope/FirstLight";
import { Reveal } from "@/components/art/Reveal";
import { Section } from "@/components/ui";
import { hope, site } from "@/content";
import { CloseLine, HomeMarks, SectionLinks } from "./parts";

/**
 * Not on the home page at present: three of its four directions begin from
 * results the three fields there already show, and /hope shows the vision in
 * full. To show it here again, put `hope.vision.directions` back in
 * citedIds() (sources.ts), after the three fields: a mark whose source is not
 * on the home page's list is dropped, not numbered.
 *
 * N3, the first peak: where the wider field is heading, each direction
 * anchored in a result that is real today. First light breaking the horizon
 * (the picture of the goal as a whole, not a diagram of the list) stands
 * beside the heading on wide screens and under it on narrow ones. The four
 * directions follow as a list, not boxed cards: two by two from `md` up, so
 * the section stays short, read row by row in the order the sources are
 * numbered.
 *
 * The four directions belong to the field, not to Cryspar. The research
 * section sits just above on the home page, so a line under the lede says how
 * much of the work is Cryspar's own.
 */
export function VisionSection() {
  const { vision } = hope;

  return (
    <Section id="vision" aria-labelledby="vision-title">
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h2 id="vision-title" className="type-h2">
            {vision.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{vision.lede}</p>
          <p className="type-small mt-4 max-w-[34rem] text-fathom">{site.visionOurs}</p>
        </div>

        {/* Never much wider than its 640-unit canvas, so the pen stays near 1.5 px. */}
        <Reveal className="max-w-[40rem] lg:col-span-6 lg:col-start-7 lg:max-w-none">
          <FirstLight />
        </Reveal>
      </div>

      <ul className="mt-14 grid border-b border-abyss/14 md:grid-cols-2 md:gap-x-10 lg:mt-16">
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

      <CloseLine className="mt-14 lg:mt-16">{vision.close}</CloseLine>
      <SectionLinks links={[vision.home.link]} className="mt-6" />
    </Section>
  );
}
