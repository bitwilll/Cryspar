import { BodyStage } from "@/components/art/body/BodyStage";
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
 * #at-the-time: the whole procedure in plain words, then the four stages
 * drawn on one body, in order, side by side on wide screens. Each stage is
 * science.ts's own (temperature, timing, sources and its plain words), so it
 * agrees with the home page and /science, where the same drawings appear.
 * A first-time reader can follow the procedure from the drawings and the
 * plain words alone. What it means for transport and for the family follows,
 * then the question people ask at this point.
 */
export function AtTheTimeSection({ sources }: { sources: Source[] }) {
  const part = partById("at-the-time");
  if (!part) return null;
  const { plain, stagesNote, transport, family, detail, question } = howItWorks.atTheTime;

  return (
    <Section id={part.id} aria-labelledby={`${part.id}-title`} rule>
      <PartHeading part={part} />

      <div className="mt-14 grid gap-x-10 gap-y-5 border-t border-abyss/14 pt-10 lg:mt-20 lg:grid-cols-12 lg:pt-14">
        <h3 className="type-h3 lg:col-span-5">{plain.title}</h3>
        <p className="type-lede max-w-[40rem] text-abyss/90 lg:col-span-7">
          {plain.text}
          <SourceMarks ids={plain.sourceIds} sources={sources} basePath={SOURCES_PATH} />
        </p>
      </div>

      <Reveal
        as="ol"
        className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-16 xl:grid-cols-4"
      >
        {science.stages.map((stage, index) => (
          <li key={stage.id}>
            <BodyStage
              stage={stage.id}
              label={stage.plain.label}
              order={index * 2}
              className="max-w-[12rem] sm:max-w-[15rem]"
            />
            <p className="type-figure mt-6 text-[2.75rem] leading-none text-abyss">
              <span className="sr-only">Ends at </span>
              {formatTemperature(stage.temperatureC)}
              <span className="ml-1.5 align-top text-[0.42em] tracking-normal">°C</span>
            </p>
            <h4 className="type-h3 mt-5 text-balance">
              <span className="sr-only">Stage {index + 1}: </span>
              {stage.plain.title}
            </h4>
            <p className="type-label mt-1.5 text-fathom">{stage.window}</p>
            <p className="type-small mt-4 max-w-[30rem] text-abyss/90">{stage.plain.what}</p>
            <p className="type-small mt-2 max-w-[30rem] text-fathom">
              {stage.plain.why}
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
