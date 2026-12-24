import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import type { CSSProperties } from "react";

/**
 * What nobody has to guess, shown and not told: the questions a family would
 * ask, each with the answer the sample plan gives.
 */
export function AnswersSection({ answers }: { answers: FamiliesContent["answers"] }) {
  return (
    <Section aria-labelledby="answers-title">
      <SectionHeading id="answers-title" title={answers.title}>
        {answers.lede}
      </SectionHeading>
      <Reveal className="mt-10 lg:mt-14">
        <dl className="border-b border-abyss/14">
          {answers.items.map(({ q, a }, index) => (
            <div
              key={q}
              className="grid items-baseline gap-x-10 gap-y-2 border-t border-abyss/14 py-5 lg:grid-cols-12"
            >
              <dt className="type-lede text-fathom lg:col-span-4">{q}</dt>
              <dd
                className="art-rise font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] leading-[1.22] font-light tracking-[-0.012em] text-balance text-abyss lg:col-span-8"
                style={{ "--art-i": index * 2 } as CSSProperties}
              >
                {a}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
      <p className="type-body mt-8 text-fathom">
        {answers.note}{" "}
        <TextLink href={answers.link.href} className="font-medium text-abyss">
          {answers.link.label}
        </TextLink>
      </p>
    </Section>
  );
}
