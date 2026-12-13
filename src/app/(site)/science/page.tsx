import { Reveal } from "@/components/art/Reveal";
import { ColdBelow } from "@/components/art/science/ColdBelow";
import { ProblemMark } from "@/components/art/science/ProblemMarks";
import { ScaleLadder } from "@/components/art/science/ScaleLadder";
import { DescentDetail } from "@/components/site/DescentBand";
import { EvidenceLedger } from "@/components/site/EvidenceLedger";
import { IceAndGlass } from "@/components/site/IceAndGlass";
import { ClosingCall, PageIntro, SourceList } from "@/components/site/PageParts";
import { SourceMarks } from "@/components/site/SourceMarks";
import { ButtonLink, Container, Section, SectionHeading, TextLink } from "@/components/ui";
import { science } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "The science of preservation",
  description:
    "How cryopreservation holds time still at −196 °C: vitrification, the four stages, what the published evidence shows and the frontier research is working on, with sources.",
  path: "/science",
});

export default function SciencePage() {
  return (
    <>
      <PageIntro
        title={science.intro.title}
        lede={science.intro.lede}
        art={<ColdBelow play className="lg:w-[26rem]" />}
      />

      <Section id="vitrification" aria-labelledby="vitrification-title">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="vitrification-title" className="type-h2">
              {science.vitrification.title}
            </h2>
            <p className="type-lede mt-6 max-w-[28rem] text-fathom">
              {science.vitrification.lede.text}
              <SourceMarks ids={science.vitrification.lede.sourceIds} sources={science.sources} />
            </p>
            <div className="mt-12 max-w-[28rem]">
              <IceAndGlass />
            </div>
          </div>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7 lg:pt-3">
            {science.vitrification.paragraphs.map((paragraph) => (
              <p key={paragraph.text}>
                {paragraph.text}
                <SourceMarks ids={paragraph.sourceIds} sources={science.sources} />
              </p>
            ))}
          </div>
        </div>
      </Section>

      <DescentDetail
        title={science.stagesHeading.title}
        lede={science.stagesHeading.lede}
        stages={science.stages}
        sources={science.sources}
        action={science.stagesHeading.link}
      />

      <Section id="scale" aria-labelledby="scale-title">
        <SectionHeading id="scale-title" title={science.scale.title}>
          {science.scale.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <ScaleLadder rungs={science.scale.rungs} sources={science.sources} />
        </div>
        <p className="type-lede mt-12 max-w-[44rem] text-abyss/90 lg:mt-16">
          {science.scale.close}
        </p>
      </Section>

      <Section id="evidence" aria-labelledby="evidence-title" rule>
        <SectionHeading id="evidence-title" title={science.evidence.title}>
          {science.evidence.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <EvidenceLedger
            established={science.ledger.established}
            frontier={science.ledger.frontier}
            sources={science.sources}
          />
        </div>
      </Section>

      {/* The id predates the frontier wording; links from other pages use it. */}
      <Section id="open-problems" aria-labelledby="open-problems-title" rule>
        <SectionHeading id="open-problems-title" title={science.frontier.title}>
          {science.frontier.lede}
        </SectionHeading>
        <Reveal as="ul" className="mt-14 border-b border-abyss/14 lg:mt-20">
          {science.frontier.problems.map((problem, index) => (
            <li
              key={problem.id}
              className="grid gap-x-10 gap-y-6 border-t border-abyss/14 py-10 lg:grid-cols-12 lg:py-12"
            >
              <div className="lg:col-span-4">
                <ProblemMark index={index} className="mb-5 block lg:size-14" />
                <h3 className="type-h3">{problem.title}</h3>
              </div>
              <div className="lg:col-span-7 lg:col-start-6">
                <p className="type-body max-w-[40rem] text-abyss/90">{problem.body}</p>
                {/* Solid rule over what has been done, dashed over what would come next. */}
                <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                  <div className="border-t border-abyss/14 pt-4">
                    <dt className="type-label text-tide-deep">Where it stands</dt>
                    <dd className="type-small mt-2 text-fathom">
                      {problem.standing}
                      <SourceMarks ids={problem.sourceIds} sources={science.sources} />
                    </dd>
                  </div>
                  <div className="border-t border-dashed border-abyss/30 pt-4">
                    <dt className="type-label text-tide-deep">What would come next</dt>
                    <dd className="type-small mt-2 text-fathom">{problem.next}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </Reveal>
        <p className="type-body mt-10">
          <TextLink href={science.frontier.link.href} className="font-medium">
            {science.frontier.link.label}
          </TextLink>
        </p>
      </Section>

      <section aria-labelledby="hope-title" className="pb-20 sm:pb-24 lg:pb-32">
        <Container>
          <div className="glass grid gap-8 rounded-[1.25rem] p-7 sm:p-10 lg:grid-cols-12 lg:items-end lg:gap-10 lg:p-12">
            <div className="lg:col-span-8">
              <h2 id="hope-title" className="type-h2">
                {science.hopeLink.title}
              </h2>
              <p className="type-lede mt-5 max-w-[38rem] text-abyss/90">{science.hopeLink.body}</p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <ButtonLink href="/hope" variant="quiet">
                {science.hopeLink.action}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <Section id="glossary" aria-labelledby="glossary-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 id="glossary-title" className="type-h2 lg:col-span-4">
            Terms used on this page
          </h2>
          <dl className="grid gap-x-10 border-b border-abyss/14 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {science.glossary.map((entry) => (
              <div key={entry.term} className="border-t border-abyss/14 py-6">
                <dt className="type-h4">{entry.term}</dt>
                <dd className="type-small mt-2 text-fathom">{entry.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="sources" aria-labelledby="sources-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="sources-title" className="type-h2">
              Sources
            </h2>
            <p className="type-small mt-5 max-w-[20rem] text-fathom">
              Papers, a preprint, press releases and a news report behind the statements above.
              Numbers match the marks in the text.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <SourceList sources={science.sources} />
          </div>
        </div>
      </Section>

      <ClosingCall body={science.closing.body} secondary={science.closing.secondary} />
    </>
  );
}
