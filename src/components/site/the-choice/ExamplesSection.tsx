import { Reveal } from "@/components/art/Reveal";
import { ExampleMark } from "@/components/art/the-choice/ExampleMarks";
import { Section, SectionHeading } from "@/components/ui";
import { membership, theChoice } from "@/content";
import type { ChoiceExample, TierId } from "@/content/types";
import { LinkRow, titleId } from "./parts";

/** A membership's name as membership.ts gives it, so the two pages never disagree. */
function tierName(id: TierId): string {
  return membership.tiers.find((tier) => tier.id === id)?.name ?? id;
}

/**
 * One example plan: the situation on the left, the plan on the right. Each
 * row plays its sign as it scrolls into view, since the rows are tall.
 */
function ExampleRow({ example }: { example: ChoiceExample }) {
  const { fields, label } = theChoice.examples;
  const id = `example-${example.id}`;

  return (
    <li>
      <Reveal>
        <article
          aria-labelledby={id}
          className="grid gap-x-10 gap-y-8 border-t border-abyss/14 py-10 lg:grid-cols-12 lg:py-14"
        >
          <div className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <ExampleMark id={example.id} className="-ml-1 size-14" />
              <p className="type-label text-tide-deep">{label}</p>
            </div>
            <h3 id={id} className="type-h3 mt-5 text-abyss">
              {example.title}
            </h3>
            <p className="type-body mt-3 max-w-[30rem] text-fathom">{example.situation}</p>
          </div>

          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            <div>
              <dt className="type-label text-fathom">{fields.fit}</dt>
              <dd className="mt-2">
                <span className="type-h4 block text-abyss">{tierName(example.tier)}</span>
                <span className="type-small mt-1.5 block text-fathom">{example.fit}</span>
              </dd>
            </div>
            <div>
              <dt className="type-label text-fathom">{fields.parts}</dt>
              <dd className="mt-2">
                <ul className="type-small space-y-2 text-abyss">
                  {example.parts.map((part) => (
                    <li key={part} className="grid grid-cols-[0.875rem_1fr] gap-x-2.5">
                      <span aria-hidden="true" className="mt-[0.7em] h-px w-full bg-tide/70" />
                      <span>{part}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="type-label text-fathom">{fields.family}</dt>
              <dd className="type-body mt-2 max-w-[40rem] text-abyss">{example.family}</dd>
            </div>
          </dl>
        </article>
      </Reveal>
    </li>
  );
}

/**
 * #examples: example plans, the only ones on the site. They are
 * illustrations of how a plan can come together, never members' stories,
 * and the section says so first, in body text, in the lede beside its
 * title. Each carries the word "Illustration" beside its sign. No names,
 * no quotation marks, no feelings, opinions or results: only the situation,
 * the membership that would fit it, the legacy parts that would apply and
 * what the family would receive.
 */
export function ExamplesSection() {
  const { examples } = theChoice;
  const id = titleId(examples.anchor);

  return (
    <Section id={examples.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={examples.title}>
        {examples.lede}
      </SectionHeading>

      <ol className="mt-14 border-b border-abyss/14 lg:mt-20">
        {examples.items.map((example) => (
          <ExampleRow key={example.id} example={example} />
        ))}
      </ol>

      <LinkRow links={[examples.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
