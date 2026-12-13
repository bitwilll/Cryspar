import { GainMark } from "@/components/art/families/GainMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { AnswerPanel, FamilyMarks, NextLink, titleId } from "./parts";

/**
 * What your family gains: the asymmetry first, in the conditional, then four
 * things the family has whichever future comes, each with its sign. Four
 * across from `xl`, two by two below it, one column on a phone.
 *
 * Then the practical question a family asks next, "What will my family have
 * to do?", answered in the legacy page's own words. The one way on is the
 * legacy page, where the plan is set out in full.
 */
export function GainsSection({ gains }: { gains: FamiliesContent["gains"] }) {
  const id = titleId(gains.anchor);

  return (
    <Section id={gains.anchor} aria-labelledby={id}>
      <SectionHeading id={id} title={gains.title}>
        {gains.lede}
      </SectionHeading>

      <Reveal
        as="ul"
        className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 xl:grid-cols-4"
      >
        {gains.items.map((item, index) => (
          <li key={item.id} className="border-t border-abyss/14 pt-8">
            <GainMark id={item.id} index={index} className="-ml-1" />
            <h3 className="type-h4 mt-5 text-abyss">{item.title}</h3>
            <p className="type-body mt-3 text-fathom">
              {item.body}
              <FamilyMarks ids={item.sourceIds} />
            </p>
          </li>
        ))}
      </Reveal>

      {gains.question ? (
        <AnswerPanel answer={gains.question} wide className="mt-16 lg:mt-20" />
      ) : null}

      <NextLink link={gains.link} className="mt-10 lg:mt-12" />
    </Section>
  );
}
