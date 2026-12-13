import { Section, SectionHeading } from "@/components/ui";
import { about } from "@/content";

/**
 * What we believe: four sentences, set large in the serif on a pane of glass
 * so they read as the centre of the page, each followed by what it means in
 * practice. There are no drawings here: the sentences carry it.
 */
export function BeliefsSection() {
  const { beliefs } = about;

  return (
    <Section id="beliefs" aria-labelledby="beliefs-title">
      <div className="glass rounded-[1.75rem] p-7 sm:p-12 lg:p-16">
        <SectionHeading id="beliefs-title" title={beliefs.title}>
          {beliefs.lede}
        </SectionHeading>
        <ul className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2 lg:mt-16 lg:gap-y-14">
          {beliefs.items.map((belief) => (
            <li key={belief.id} className="border-t border-abyss/12 pt-8">
              <h3 className="font-serif text-[1.625rem] leading-[1.22] font-light tracking-[-0.01em] text-balance text-abyss sm:text-[1.875rem]">
                {belief.title}
              </h3>
              <p className="type-body mt-4 max-w-[34rem] text-fathom">{belief.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
