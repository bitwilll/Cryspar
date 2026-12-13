import { Reveal } from "@/components/art/Reveal";
import { GroundworkMark } from "@/components/art/the-choice/GroundworkMarks";
import { Section, SectionHeading } from "@/components/ui";
import { theChoice } from "@/content";
import { LinkRow, titleId } from "./parts";

/**
 * Why membership can only be arranged in life: the four things preservation
 * rests on, each with its sign, set out as plain facts. This is the reason
 * behind "arranged in life", never a deadline: nothing here hurries anyone.
 */
export function GroundworkSection() {
  const { groundwork } = theChoice;
  const id = titleId(groundwork.anchor);

  return (
    <Section id={groundwork.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={groundwork.title}>
        {groundwork.lede}
      </SectionHeading>

      <Reveal
        as="ol"
        className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-x-8"
      >
        {groundwork.items.map((item, index) => (
          <li key={item.id} className="border-t border-abyss/14 pt-7">
            <GroundworkMark id={item.id} index={index} className="-ml-1 size-14" />
            <h3 className="type-h4 mt-5 text-abyss">{item.title}</h3>
            <p className="type-small mt-2 max-w-[30rem] text-fathom">{item.body}</p>
          </li>
        ))}
      </Reveal>

      <LinkRow links={[groundwork.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
