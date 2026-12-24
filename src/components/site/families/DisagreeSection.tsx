import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, SectionHeading } from "@/components/ui";
import type { FamiliesContent, Source } from "@/content/types";
import { cn } from "@/lib/cn";

/** Where each step stands on wide screens: a flight of three drawn in one line, each a tread and the riser before it. */
const RISER =
  "relative lg:before:absolute lg:before:bottom-full lg:before:left-0 lg:before:h-24 lg:before:w-px lg:before:bg-abyss/25";
const STEPS = ["lg:col-span-3", cn("lg:col-span-5 lg:mt-24", RISER), cn("lg:col-span-4 lg:mt-48", RISER)];

/** If someone disagrees: tell them all the same, and three things that help, in the order to do them. */
export function DisagreeSection({
  disagree,
  sources,
}: {
  disagree: FamiliesContent["disagree"];
  sources: Source[];
}) {
  return (
    <Section id={disagree.anchor} aria-labelledby="disagree-title" className="pt-4 sm:pt-4 lg:pt-8 lg:pb-24">
      <SectionHeading id="disagree-title" title={disagree.title}>
        <p>
          {disagree.body.map(({ text, sourceIds }, index) => (
            <span key={text}>
              {index > 0 ? " " : null}
              {text}
              {sourceIds ? <SourceMarks ids={sourceIds} sources={sources} basePath="/families" /> : null}
            </span>
          ))}
        </p>
      </SectionHeading>
      <ol className="mt-12 grid gap-y-8 lg:mt-14 lg:grid-cols-12">
        {disagree.helps.map(({ when, text }, index) => (
          <li
            key={when}
            className={cn(
              "border-t border-abyss/25 pt-6 font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] leading-[1.22] font-light tracking-[-0.012em] text-balance text-abyss lg:pr-8",
              STEPS[index],
            )}
          >
            <span className="text-tide">{when}</span> {text}
          </li>
        ))}
      </ol>
    </Section>
  );
}
