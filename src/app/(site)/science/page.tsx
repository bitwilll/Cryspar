import type { Metadata } from "next";
import { Glass, type GlassName } from "@/components/art/glass/Glass";
import { Reveal } from "@/components/art/Reveal";
import { BrainLine } from "@/components/art/science/BrainLine";
import { ColdScale } from "@/components/art/science/ColdScale";
import { EvidenceLedger } from "@/components/site/EvidenceLedger";
import { IceAndGlass } from "@/components/site/IceAndGlass";
import { ClosingCall } from "@/components/site/PageParts";
import { Deep, PageOpening } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import { SourcesFold } from "@/components/site/SourcesFold";
import { Container, TextLink } from "@/components/ui";
import { science } from "@/content";
import { formatTemperature } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ ...science.meta, path: "/science" });

const figures: Record<number, GlassName> = {
  10: "stage-10",
  0: "stage-0",
  [-130]: "stage-130",
  [-196]: "stage-196",
};

/*
 * Ice and glass side by side are more than twice as wide as they are tall, so
 * they take the half of the screen the words leave, and stand in its middle.
 */
const TALL = "min(23rem, (50vw - 3.75rem) / 2.28, (100vw - 42.5rem) / 2.28)";
const MIDDLE = `min(100% - 2.25rem - ${TALL} * 1.14, 50% + 3.5rem + ${TALL} * 1.14)`;

function Marks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={science.sources} basePath="" />;
}

export default function SciencePage() {
  const { intro, cold, protects, evidence, memory, closing, sources } = science;

  return (
    <>
      <PageOpening
        title={intro.title}
        lede={intro.lede}
        object={{ name: "ice-and-glass", height: TALL, phone: "min(9.75rem, (100vw - 2rem) / 2.28)", x: MIDDLE, phoneX: "50%" }}
        light={0.4}
      >
        {/* A plain link: a jump within the page should not wait for the router. */}
        <a href={intro.link.href} className="link font-medium">
          {intro.link.label}
        </a>
      </PageOpening>

      <IceAndGlass />

      <Deep labelledBy="cold-title" className="lg:pt-28 lg:pb-28">
        <ColdScale
          before={cold.before}
          after={cold.after}
          beyond={{
            years: cold.beyond.years,
            text: (
              <>
                {cold.beyond.text}
                <Marks ids={cold.beyond.sourceIds} />
              </>
            ),
          }}
          control={cold.control}
          note={
            <>
              {cold.note}
              <Marks ids={cold.noteSourceIds} />
            </>
          }
          marks={cold.marks.map(({ sourceIds, text, ...mark }) => ({
            ...mark,
            text: (
              <>
                {text}
                <Marks ids={sourceIds} />
              </>
            ),
          }))}
        >
          <h2 id="cold-title" className="type-h1">
            {cold.title}
          </h2>
          <p className="type-lede mt-6 max-w-[36rem] text-haze">{cold.text}</p>
        </ColdScale>

        <div id="stages" className="mt-24 lg:mt-32">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
            <h2 className="type-h2">{protects.title}</h2>
            <TextLink href={protects.link.href} className="font-medium">
              {protects.link.label}
            </TextLink>
          </div>
          <ol className="mt-12 grid grid-cols-2 gap-x-6 gap-y-14 lg:mt-14 lg:grid-cols-4 lg:gap-x-10">
            {protects.lines.map((line) => (
              <li key={line.celsius}>
                <Glass
                  name={figures[line.celsius]}
                  sizes="(min-width: 64rem) 14rem, 8rem"
                  className="h-[19rem]! w-auto! lg:h-[min(57svh,33rem)]!"
                />
                <p className="type-figure mt-6 text-[2rem] leading-none text-sky lg:text-[2.5rem]">
                  {formatTemperature(line.celsius)} °C
                </p>
                <p className="mt-3 max-w-[16rem] font-serif text-[1.25rem] leading-[1.35] text-balance lg:text-[1.375rem]">
                  {line.text}
                  <Marks ids={line.sourceIds} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Deep>

      <EvidenceLedger evidence={evidence} sources={sources} />

      <section
        id="memory"
        aria-labelledby="memory-title"
        className="overflow-hidden bg-linear-to-b from-[#d1e6f5] to-transparent to-[14rem] pt-20 sm:pt-24 lg:pt-32"
      >
        <Container className="grid gap-x-10 gap-y-7 lg:grid-cols-12">
          <h2 id="memory-title" className="type-h1 lg:col-span-5">
            {memory.title}
          </h2>
          <p className="type-lede max-w-[36rem] text-fathom lg:col-span-6 lg:col-start-7">
            {memory.text}
            <Marks ids={memory.sourceIds} />
          </p>
        </Container>
        <figure className="mt-12 lg:mt-16">
          <Reveal>
            <BrainLine />
          </Reveal>
          <Container>
            <div className="mt-4 flex justify-between gap-4 text-tide" aria-hidden="true">
              <span className="type-body">{memory.drawing.warm}</span>
              <span className="type-body">{memory.drawing.cold}</span>
              <span className="type-body">{memory.drawing.rewarmed}</span>
            </div>
            <figcaption className="type-small mt-5 max-w-[36rem] text-fathom">
              {memory.drawing.caption}
              <Marks ids={memory.drawing.sourceIds} />
            </figcaption>
            <p className="type-h2 mt-16 max-w-[24ch] lg:mt-20">{memory.close}</p>
            <p className="type-body mt-7">
              <TextLink href={memory.link.href} className="font-medium">
                {memory.link.label}
              </TextLink>
            </p>
          </Container>
        </figure>
      </section>

      <SourcesFold sources={sources} />

      <ClosingCall {...closing} />
    </>
  );
}
