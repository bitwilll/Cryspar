import { Reveal } from "@/components/art/Reveal";
import { PracticeMark } from "@/components/art/about/PracticeMarks";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { about } from "@/content";

/**
 * How we work: six practices the site already states, three across on wide
 * screens. Each ends in a link to the place that sets it out in full, so a
 * reader can check it there.
 */
export function PracticesSection() {
  const { practices } = about;

  return (
    <Section id="how-we-work" aria-labelledby="practices-title">
      <SectionHeading id="practices-title" title={practices.title}>
        {practices.lede}
      </SectionHeading>
      <Reveal
        as="ul"
        className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-y-14"
      >
        {practices.items.map((practice, index) => (
          <li key={practice.id} className="flex flex-col border-t border-abyss/14 pt-7">
            <PracticeMark id={practice.id} index={index} className="-ml-1" />
            <h3 className="type-h4 mt-5">{practice.title}</h3>
            <p className="type-small mt-2 max-w-[30rem] text-fathom">{practice.body}</p>
            <p className="mt-auto pt-5">
              <TextLink href={practice.link.href} className="type-small font-medium text-abyss">
                {practice.link.label}
              </TextLink>
            </p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
