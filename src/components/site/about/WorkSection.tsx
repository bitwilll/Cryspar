import { Reveal } from "@/components/art/Reveal";
import { WorkMark } from "@/components/art/about/WorkMarks";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { about } from "@/content";
import { cn } from "@/lib/cn";

/**
 * The three kinds of work, side by side on wide screens, each under its sign
 * and each ending in a link to the page that tells it in full. From `lg`
 * each card shares four rows with the others (the sign, the title, the text,
 * the link), as the home page's three parts do, so a title or a link that
 * wraps keeps the lines after it level across the row.
 */
export function WorkSection() {
  const { work } = about;

  return (
    <Section id="what-we-do" aria-labelledby="work-title" rule>
      <SectionHeading id="work-title" title={work.title}>
        {work.lede}
      </SectionHeading>
      <Reveal as="ul" className="mt-14 grid border-b border-abyss/14 lg:mt-20 lg:grid-cols-3">
        {work.items.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              "flex flex-col border-t border-abyss/14 py-8 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:py-10",
              index === 0 ? "lg:pr-10" : "lg:border-l lg:px-10 lg:last:pr-0",
            )}
          >
            <WorkMark id={item.id} index={index} className="-ml-1 size-14!" />
            <h3 className="type-h3 mt-5">{item.title}</h3>
            <p className="type-body mt-3 max-w-[36rem] text-fathom">{item.body}</p>
            <p className="mt-auto pt-6 lg:mt-0">
              <TextLink href={item.link.href} className="type-small font-medium text-abyss">
                {item.link.label}
              </TextLink>
            </p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
