import { CareContinues } from "@/components/art/how-it-works/CareContinues";
import { Reveal } from "@/components/art/Reveal";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, TextLink } from "@/components/ui";
import { howItWorks } from "@/content";
import type { Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { PartHeading } from "./PartHeading";
import { PartQuestion } from "./PartQuestion";
import { SOURCES_PATH, partById } from "./lookup";

/**
 * #long-term: the three things that carry on together, side by side on wide
 * screens, under the scene of care continuing toward the light. Then where
 * the path leads after that, in the conditional, the question people ask at
 * this point, and the way to every other question.
 */
export function LongTermSection({ sources }: { sources: Source[] }) {
  const part = partById("long-term");
  if (!part) return null;
  const { carryOn, open, question, questions } = howItWorks.longTerm;

  return (
    <Section id={part.id} aria-labelledby={`${part.id}-title`} rule>
      <PartHeading
        part={part}
        art={
          <Reveal>
            <CareContinues />
          </Reveal>
        }
      />

      <ul className="mt-14 grid border-b border-abyss/14 lg:mt-20 lg:grid-cols-3">
        {carryOn.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              "border-t border-abyss/14 py-8 lg:py-10",
              index === 0 ? "lg:pr-10" : "lg:border-l lg:px-10 lg:last:pr-0",
            )}
          >
            <h3 className="type-h3">{item.title}</h3>
            <div className="prose-flow type-body mt-4 max-w-[36rem] text-fathom">
              {item.paragraphs.map((paragraph) => (
                <p key={paragraph.text}>
                  {paragraph.text}
                  {paragraph.sourceIds ? (
                    <SourceMarks
                      ids={paragraph.sourceIds}
                      sources={sources}
                      basePath={SOURCES_PATH}
                    />
                  ) : null}
                </p>
              ))}
            </div>
            {item.link ? (
              <p className="type-body mt-5">
                <TextLink href={item.link.href} className="font-medium">
                  {item.link.label}
                </TextLink>
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-14 lg:mt-20">
        <p className="type-lede max-w-[44rem] text-abyss/90">{open.text}</p>
        <p className="type-body mt-5">
          <TextLink href={open.link.href} className="font-medium">
            {open.link.label}
          </TextLink>
        </p>
      </div>

      <PartQuestion question={question} sources={sources} className="mt-14 lg:mt-20" />
      <p className="type-body mt-8">
        <TextLink href={questions.href} className="font-medium">
          {questions.label}
        </TextLink>
      </p>
    </Section>
  );
}
