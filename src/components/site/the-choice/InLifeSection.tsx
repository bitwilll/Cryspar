import { Reveal } from "@/components/art/Reveal";
import { InLifeMark } from "@/components/art/the-choice/InLifeMarks";
import { Section, SectionHeading } from "@/components/ui";
import { theChoice } from "@/content";
import { LinkRow, titleId } from "./parts";

/**
 * What membership gives you while you live: three parts of it, each one an
 * inclusion membership.ts and legacy.ts already state, each with its sign.
 * The point is quiet but real: membership is not only for later.
 */
export function InLifeSection() {
  const { inLife } = theChoice;
  const id = titleId(inLife.anchor);

  return (
    <Section id={inLife.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={inLife.title}>
        {inLife.lede}
      </SectionHeading>

      <Reveal
        as="ul"
        className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-3 lg:mt-20 lg:gap-x-12"
      >
        {inLife.items.map((item, index) => (
          <li key={item.id} className="border-t border-abyss/14 pt-7">
            <InLifeMark id={item.id} index={index} className="-ml-1 size-14" />
            <h3 className="type-h3 mt-5 text-abyss">{item.title}</h3>
            <p className="type-body mt-3 max-w-[30rem] text-fathom">{item.body}</p>
          </li>
        ))}
      </Reveal>

      <LinkRow links={[inLife.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
