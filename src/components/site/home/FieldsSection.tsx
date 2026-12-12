import { ThreeTracks } from "@/components/art/hope/ThreeTracks";
import { step } from "@/components/art/primitives";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope, site } from "@/content";
import { CloseLine, HomeMarks, SectionLinks, listYears } from "./parts";

/*
 * Where each field's name sits over the chart, just above its track, as
 * ThreeTracks draws them: organs, the brain, gene editing.
 */
const nameTops = ["top-[10%]", "top-[35.5%]", "top-[60.9%]"];

/**
 * N2, three fields, moving at once: the work that future repair would draw on,
 * in dated steps on one shared, true scale of years. The chart comes first,
 * with the scope line beside it; the same steps follow as three lists, with
 * their sources. A dense section: the tracks stay parallel and never meet.
 */
export function FieldsSection() {
  const { tracks } = hope;

  // The chart's spoken label, built from the same steps the lists show.
  const count = ["one", "two", "three", "four", "five"][tracks.fields.length - 1];
  const label = [
    `Chart of ${count ?? tracks.fields.length} fields on one time scale.`,
    ...tracks.fields.map(
      (field) => `${field.name}: ${listYears(field.points.map((point) => point.year))}.`,
    ),
    "Each line continues past its latest point.",
  ].join(" ");

  // ThreeTracks draws a preprint as an open ring; the caption then says so.
  const hasPreprint = tracks.fields.some((field) =>
    field.points.some((point) => /preprint/i.test(point.scope ?? "")),
  );

  return (
    <Section id="fields" aria-labelledby="fields-title">
      <SectionHeading id="fields-title" title={tracks.title}>
        {tracks.lede}
      </SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-10 lg:mt-20 lg:grid-cols-12">
        <figure className="lg:col-span-8">
          {/* Never wider than its 480-unit canvas, so the pen stays at 1.5 px. */}
          <Reveal className="relative max-w-[30rem]">
            <ThreeTracks label={label} />
            {/* The names arrive with the axis years; the chart's label already says them. */}
            {tracks.fields.map((field, index) => (
              <p
                key={field.id}
                aria-hidden="true"
                className={`type-label art-fade absolute left-[5.8%] text-abyss ${nameTops[index] ?? ""}`}
                style={step(0.5)}
              >
                {field.name}
              </p>
            ))}
          </Reveal>
          <figcaption className="type-small mt-5 max-w-[30rem] text-fathom">
            {site.fieldsCaption}
            {hasPreprint ? ` ${site.fieldsPreprint}` : null}
          </figcaption>
        </figure>
        <CloseLine className="lg:col-span-4 lg:self-end">{tracks.close}</CloseLine>
      </div>

      <div className="mt-14 grid gap-y-12 border-t border-abyss/14 pt-10 lg:mt-16 lg:grid-cols-3 lg:gap-x-10">
        {tracks.fields.map((field) => (
          <div key={field.id}>
            <h3 className="type-h4 text-abyss">{field.name}</h3>
            <ol className="mt-5 space-y-5">
              {field.points.map((point) => (
                <li key={point.id} className="grid grid-cols-[3.75rem_1fr] items-baseline gap-x-3">
                  <p aria-hidden="true" className="type-figure text-[1.25rem] leading-none text-abyss">
                    {point.year}
                  </p>
                  <div>
                    <p className="type-small text-abyss/90">
                      <span className="sr-only">{point.year}: </span>
                      {point.text}
                      <HomeMarks ids={point.sourceIds} />
                    </p>
                    {point.scope ? (
                      <p className="type-label mt-1.5 text-fathom">{point.scope}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      <SectionLinks links={tracks.links} className="mt-12" />
    </Section>
  );
}
