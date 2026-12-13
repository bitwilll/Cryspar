import { PartLink, PartMark } from "@/components/art/how-it-works/PartMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section } from "@/components/ui";
import { howItWorks, site } from "@/content";
import { SectionLinks } from "./parts";

/**
 * How it works, in three parts: what you arrange in life, what happens at the
 * time and how care continues. The home page's short version of
 * /how-it-works, so that nothing about the path is unknown. It stands just
 * above the descent, which then shows the second part stage by stage.
 *
 * The parts, their signs and the line that joins them are the ones the
 * overview on /how-it-works shows (how-it-works.ts), so the reader meets the
 * same three there. Only the heading, the lede and the link are the home
 * page's own (site.howItWorks).
 *
 * A compact, airy section with no hairline. From `xl` the heading and lede
 * stand to the left of the parts, which read left to right like a path, each
 * sign joined to the next. From `lg` to `xl` the parts run in the same row
 * under the heading. Below `lg` they stack, each sign beside its words, the
 * line running down from one sign to the next. One link, to the full page.
 */
export function HowItWorksSection() {
  const { title, lede, link } = site.howItWorks;
  const { parts } = howItWorks.overview;

  return (
    <Section id="how-it-works" aria-labelledby="how-it-works-title">
      <div className="grid gap-x-10 gap-y-14 lg:gap-y-16 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <h2 id="how-it-works-title" className="type-h2">
            {title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{lede}</p>
        </div>

        <div className="xl:col-span-8 xl:pt-2">
          {/*
           * From `lg` each part shares four rows with the others (the sign,
           * the title, when, the summary), so a title that wraps keeps the
           * lines under it level across the row.
           */}
          <Reveal as="ol" className="grid gap-y-12 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-0">
            {parts.map((part, index) => {
              const last = index === parts.length - 1;
              return (
                <li
                  key={part.id}
                  className="relative grid grid-cols-[3rem_1fr] gap-x-5 lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid"
                >
                  {/* Pulled left so the drawn signs, not their canvas, stand on the text's edge. */}
                  <div className="-ml-1.5 lg:flex lg:items-center lg:gap-3">
                    <PartMark part={part.id} order={index * 3} className="lg:size-14" />
                    {/* Reaches the next sign; after the last, it goes on to the column's edge. */}
                    <PartLink
                      direction="across"
                      onward={last}
                      order={index * 3 + 2.5}
                      className={
                        last
                          ? "hidden w-[calc(100%-4.25rem)] lg:block"
                          : "hidden w-[calc(100%-1.5rem)] lg:block"
                      }
                    />
                    <PartLink
                      direction="down"
                      onward={last}
                      order={index * 3 + 2.5}
                      className={
                        last
                          ? "absolute top-14 -left-1.5 h-12 lg:hidden"
                          : "absolute top-14 -left-1.5 h-[calc(100%-2rem)] lg:hidden"
                      }
                    />
                  </div>
                  <div className="lg:contents">
                    <h3 className="type-h4 text-balance text-abyss lg:mt-6">{part.title}</h3>
                    <p className="type-label mt-1.5 text-fathom">{part.window}</p>
                    <p className="type-small mt-3 max-w-[25rem] text-fathom">{part.summary}</p>
                  </div>
                </li>
              );
            })}
          </Reveal>

          <SectionLinks links={[link]} className="mt-10 lg:mt-12" />
        </div>
      </div>
    </Section>
  );
}
