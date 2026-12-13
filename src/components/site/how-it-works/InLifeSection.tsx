import { InLifeMark } from "@/components/art/how-it-works/InLifeMarks";
import { PartLink } from "@/components/art/how-it-works/PartMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, TextLink } from "@/components/ui";
import { howItWorks } from "@/content";
import type { Source } from "@/content/types";
import { PartHeading } from "./PartHeading";
import { PartQuestion } from "./PartQuestion";
import { partById } from "./lookup";

/**
 * #in-life: what you arrange in life, as numbered steps in the order they
 * happen, each with its sign, when it happens and, where there is one, a
 * link to the page that tells it in full. The last line hands on to the next
 * part, and the question people ask at this point closes the section.
 */
export function InLifeSection({ sources }: { sources: Source[] }) {
  const part = partById("in-life");
  if (!part) return null;
  const { steps, then, question } = howItWorks.inLife;

  return (
    <Section id={part.id} aria-labelledby={`${part.id}-title`} rule>
      <PartHeading part={part} />

      <Reveal as="ol" className="mt-14 border-b border-abyss/14 lg:mt-20">
        {steps.map((step, index) => (
          <li
            key={step.id}
            className="grid gap-x-10 gap-y-4 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
          >
            <div className="grid grid-cols-[2.75rem_1fr_auto] items-baseline lg:col-span-5">
              <span className="type-figure text-[2rem] leading-none text-tide">{index + 1}</span>
              <div className="pr-4">
                <h3 className="type-h3">{step.title}</h3>
                <p className="type-label mt-1.5 text-fathom">{step.window}</p>
              </div>
              {/* Its own sign at the row's far edge; pulled up and right so the drawing, not its canvas, lines up. */}
              <InLifeMark id={step.id} index={index} className="-mt-2 -mr-1 self-start" />
            </div>
            <div className="pl-[2.75rem] lg:col-span-6 lg:col-start-7 lg:pl-0">
              <p className="type-body max-w-[38rem] text-abyss/90">{step.body}</p>
              {step.link ? (
                <p className="type-body mt-4">
                  <TextLink href={step.link.href} className="font-medium">
                    {step.link.label}
                  </TextLink>
                </p>
              ) : null}
              {step.note ? (
                <p className="type-small mt-2 max-w-[34rem] text-fathom">{step.note}</p>
              ) : null}
            </div>
          </li>
        ))}
      </Reveal>

      {/* The hand-on to the next part: the line goes on, as the plan does. */}
      <Reveal className="mt-8 flex items-center gap-4 lg:mt-10">
        <PartLink direction="across" onward className="-ml-1 w-14" />
        <p className="type-lede text-abyss/90">{then}</p>
      </Reveal>

      <PartQuestion question={question} sources={sources} className="mt-14 lg:mt-20" />
    </Section>
  );
}
