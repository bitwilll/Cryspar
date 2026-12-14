import { BodyZoomPanel, BodyZoomWide } from "@/components/art/body/BodyZoom";
import { Reveal } from "@/components/art/Reveal";
import { GuidedEdit } from "@/components/art/research/GuidedEdit";
import { HelixHorizon } from "@/components/art/research/HelixHorizon";
import { PrincipleMark } from "@/components/art/research/PrincipleMarks";
import { ClosingCall, PageIntro, SourceList } from "@/components/site/PageParts";
import { AimList, FrontierList, PaceTimeline } from "@/components/site/ResearchParts";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { research } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Gene-editing research",
  description:
    "What gene editing could do for preservation: four research questions, the pace of the wider field and the frontier ahead, with sources.",
  path: "/research",
});

export default function ResearchPage() {
  const { headings } = research;
  return (
    <>
      <PageIntro
        title={research.intro.title}
        lede={research.intro.lede}
        art={<HelixHorizon play className="lg:w-[30rem]" />}
      />

      <Section id="primer" aria-labelledby="primer-title">
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <h2 id="primer-title" className="type-h2 lg:col-span-5">
            {headings.primer.title}
          </h2>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:pt-3">
            {research.primer.map((paragraph) => (
              <p key={paragraph.text}>
                {paragraph.text}
                <SourceMarks ids={paragraph.sourceIds} sources={research.sources} basePath="/research" />
              </p>
            ))}
          </div>
          <Reveal
            as="figure"
            className="max-w-[26rem] lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:max-w-[28rem] lg:pt-4"
          >
            <GuidedEdit />
            <figcaption className="type-small mt-4 max-w-[22rem] text-fathom">
              A short guide made of RNA steers Cas9 to a chosen DNA sequence.
            </figcaption>
          </Reveal>
        </div>
      </Section>

      {/*
       * Where gene editing comes in, in plain words: the same body as the
       * stages of preservation, a cell, then DNA. One wide drawing on large
       * screens; below that, each step's own panel above its words.
       */}
      <Section id="where-it-comes-in" aria-labelledby="where-it-comes-in-title" rule>
        <SectionHeading id="where-it-comes-in-title" title={research.zoom.title}>
          {research.zoom.plain.text}
          <SourceMarks ids={research.zoom.plain.sourceIds} sources={research.sources} basePath="/research" />
        </SectionHeading>
        <div className="mt-14 max-w-[48rem] lg:mt-20">
          <Reveal className="hidden lg:block">
            <BodyZoomWide label={research.zoom.label} />
          </Reveal>
          <ol className="grid gap-y-12 lg:mt-8 lg:grid-cols-3 lg:gap-x-8">
            {research.zoom.steps.map((zoomStep) => (
              <li key={zoomStep.id} className="border-t border-abyss/14 pt-6 lg:border-t-0 lg:pt-0">
                <Reveal className="mb-6 max-w-[13rem] lg:hidden">
                  <BodyZoomPanel step={zoomStep.id} label={zoomStep.label} />
                </Reveal>
                <h3 className="type-h4 text-abyss">{zoomStep.title}</h3>
                <p className="type-small mt-3 max-w-[30rem] text-abyss/90">
                  {zoomStep.text}
                  <SourceMarks ids={zoomStep.sourceIds} sources={research.sources} basePath="/research" />
                </p>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-14 grid gap-x-10 gap-y-5 border-t border-abyss/14 pt-10 lg:mt-16 lg:grid-cols-12">
          <p className="type-lede max-w-[44rem] text-abyss/90 lg:col-span-8">
            {research.zoom.asks.text}
            <SourceMarks ids={research.zoom.asks.sourceIds} sources={research.sources} basePath="/research" />
          </p>
        </div>
        <p className="type-body mt-8">
          <TextLink href={research.zoom.link.href} className="font-medium">
            {research.zoom.link.label}
          </TextLink>
        </p>
      </Section>

      <Section id="pace" aria-labelledby="pace-title" rule>
        <SectionHeading id="pace-title" title={headings.pace.title}>
          {headings.pace.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <PaceTimeline
            steps={research.pace.steps}
            sources={research.sources}
            span={{ from: "cas9", to: "first-medicine", label: "Eleven years" }}
          />
        </div>
        <p className="type-lede mt-12 max-w-[44rem] text-abyss/90 lg:mt-14">
          {research.pace.close}
        </p>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <SectionHeading id="questions-title" title={headings.questions.title}>
          {headings.questions.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <AimList aims={research.aims} sources={research.sources} />
        </div>
        <p className="type-body mt-10">
          <TextLink href={headings.questions.link.href} className="font-medium">
            {headings.questions.link.label}
          </TextLink>
        </p>
      </Section>

      <Section id="frontier" aria-labelledby="frontier-title" rule>
        <SectionHeading id="frontier-title" title={headings.frontier.title}>
          {headings.frontier.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <FrontierList items={research.frontier} sources={research.sources} />
        </div>
      </Section>

      <Section id="principles" aria-labelledby="principles-title" rule>
        <SectionHeading id="principles-title" title={headings.principles.title}>
          {headings.principles.lede}
        </SectionHeading>
        <Reveal as="ul" className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20">
          {research.principles.map((principle, index) => (
            <li key={principle.title} className="border-t border-abyss/14 py-8 lg:py-10">
              <PrincipleMark index={index} order={index * 1.5} className="mb-5 size-14" />
              <h3 className="type-h3">{principle.title}</h3>
              <p className="type-body mt-3 max-w-[34rem] text-fathom">{principle.body}</p>
            </li>
          ))}
        </Reveal>
      </Section>

      <Section id="sources" aria-labelledby="sources-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="sources-title" className="type-h2">
              Sources
            </h2>
            <p className="type-small mt-5 max-w-[20rem] text-fathom">
              Publications, regulators’ announcements and news reports behind the statements above.
              Numbers match the marks in the text.
            </p>
            <p className="type-small mt-5">
              <TextLink href="/science">Read the science of preservation</TextLink>
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <SourceList sources={research.sources} />
          </div>
        </div>
      </Section>

      <ClosingCall body={research.closing.body} secondary={research.closing.secondary} />
    </>
  );
}
