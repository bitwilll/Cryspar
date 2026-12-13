import { StageMark } from "@/components/art/how-it-works/StageMarks";
import { Reveal } from "@/components/art/Reveal";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, TextLink } from "@/components/ui";
import { howItWorks, science } from "@/content";
import type { Source } from "@/content/types";
import { formatTemperature } from "@/lib/format";
import { PartHeading } from "./PartHeading";
import { PartQuestion } from "./PartQuestion";
import { SOURCES_PATH, partById } from "./lookup";

/**
 * #at-the-time: the four stages, in order, side by side on wide screens.
 * Each stage is science.ts's own (temperature, name, timing, summary and
 * sources), so it reads the same here, on the home page and on /science.
 * What it means for transport and for the family follows, then the question
 * people ask at this point.
 */
export function AtTheTimeSection({ sources }: { sources: Source[] }) {
  const part = partById("at-the-time");
  if (!part) return null;
  const { stagesNote, transport, family, detail, question } = howItWorks.atTheTime;

  return (
    <Section id={part.id} aria-labelledby={`${part.id}-title`} rule>
      <PartHeading part={part} />

      <Reveal
        as="ol"
        className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-20 xl:grid-cols-4"
      >
        {science.stages.map((stage, index) => (
          <li key={stage.id} className="border-t border-abyss/14 pt-7">
            <StageMark stage={stage.id} order={index * 2.5} className="-ml-1 lg:size-14" />
            <p className="type-figure mt-6 text-[2.75rem] leading-none text-abyss">
              <span className="sr-only">Ends at </span>
              {formatTemperature(stage.temperatureC)}
              <span className="ml-1.5 align-top text-[0.42em] tracking-normal">°C</span>
            </p>
            <h3 className="type-h3 mt-5">
              <span className="sr-only">Stage {index + 1}: </span>
              {stage.phase}
            </h3>
            <p className="type-label mt-1.5 text-fathom">{stage.window}</p>
            <p className="type-small mt-4 max-w-[30rem] text-abyss/90">
              {stage.summary}
              <SourceMarks ids={stage.sourceIds} sources={sources} basePath={SOURCES_PATH} />
            </p>
          </li>
        ))}
      </Reveal>
      <p className="type-small mt-10 text-fathom">{stagesNote}</p>

      <div className="mt-14 grid gap-x-10 gap-y-10 border-t border-abyss/14 pt-10 lg:mt-20 lg:grid-cols-12 lg:pt-14">
        <div className="lg:col-span-5">
          <p className="type-body max-w-[34rem] text-abyss/90">{transport}</p>
          <p className="type-body mt-5">
            <TextLink href={detail.href} className="font-medium">
              {detail.label}
            </TextLink>
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="type-body max-w-[38rem] text-abyss/90">{family.text}</p>
          <p className="type-body mt-5">
            <TextLink href={family.link.href} className="font-medium">
              {family.link.label}
            </TextLink>
          </p>
        </div>
      </div>

      <PartQuestion question={question} sources={sources} className="mt-14 lg:mt-20" />
    </Section>
  );
}
