import { WayMark } from "@/components/art/families/WayMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { LinkRow, titleId } from "./parts";

/**
 * Arranging it together: the two ways a family can hold membership, side by
 * side with their signs. Then consent, under its own heading on a ruled band
 * because it applies to both ways: the two facts from the membership FAQ.
 * The ways on are the membership page, where the three are compared, and the
 * example plans on /the-choice, one of which is a household.
 */
export function TogetherSection({ together }: { together: FamiliesContent["together"] }) {
  const id = titleId(together.anchor);

  return (
    <Section id={together.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={together.title}>
        {together.lede}
      </SectionHeading>

      <Reveal as="ul" className="mt-14 grid gap-x-10 gap-y-12 lg:mt-20 lg:grid-cols-2">
        {together.ways.map((way, index) => (
          <li key={way.id} className="border-t border-abyss/14 pt-8">
            <WayMark id={way.id} index={index} className="-ml-1" />
            <h3 className="type-h3 mt-5 text-abyss">{way.title}</h3>
            <p className="type-body mt-3 max-w-[34rem] text-abyss/90">{way.body}</p>
          </li>
        ))}
      </Reveal>

      <div className="mt-16 grid gap-x-10 gap-y-8 border-t border-abyss/14 pt-10 lg:mt-20 lg:grid-cols-12 lg:pt-12">
        <h3 className="type-h3 max-w-[16ch] text-abyss lg:col-span-4">
          {together.consent.title}
        </h3>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {together.consent.notes.map((note) => (
            <li key={note.title}>
              <h4 className="type-h4 text-abyss">{note.title}</h4>
              <p className="type-body mt-2 max-w-[34rem] text-fathom">{note.body}</p>
            </li>
          ))}
        </ul>
      </div>

      <LinkRow links={together.links} className="mt-12 lg:mt-14" />
    </Section>
  );
}
