import { PartLink, PartMark } from "@/components/art/how-it-works/PartMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { howItWorks } from "@/content";

/**
 * The three parts at a glance, in order, each with its sign and a link down
 * to its section. A line runs from each sign to the next: across on wide
 * screens, down the side on narrow ones. After the last it goes on in
 * travelling dashes, because care continues.
 */
export function PartsOverview() {
  const { title, lede, parts } = howItWorks.overview;

  return (
    <Section id="overview" aria-labelledby="overview-title" className="pt-16 sm:pt-20 lg:pt-24">
      <SectionHeading id="overview-title" title={title}>
        {lede}
      </SectionHeading>

      <Reveal as="ol" className="mt-14 grid gap-y-12 lg:mt-20 lg:grid-cols-3 lg:gap-x-10">
        {parts.map((part, index) => {
          const last = index === parts.length - 1;
          return (
            <li key={part.id} className="relative grid grid-cols-[3rem_1fr] gap-x-5 lg:block">
              {/* Pulled left so the drawn signs, not their canvas, stand on the text's edge. */}
              <div className="-ml-1.5 lg:flex lg:items-center lg:gap-3">
                <PartMark part={part.id} order={index * 3} className="lg:size-14" />
                {/* Reaches the next sign; after the last, it stops at the column's edge. */}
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
              <div className="lg:mt-7">
                <span className="type-figure block text-[2.25rem] leading-none text-tide">
                  {index + 1}
                </span>
                <h3 className="type-h3 mt-4">{part.title}</h3>
                <p className="type-label mt-1.5 text-fathom">{part.window}</p>
                <p className="type-body mt-4 max-w-[30rem] text-fathom lg:pr-4">{part.summary}</p>
                <p className="type-body mt-5">
                  <TextLink href={`#${part.id}`} className="font-medium">
                    {part.jump}
                  </TextLink>
                </p>
              </div>
            </li>
          );
        })}
      </Reveal>
    </Section>
  );
}
