import { Reveal } from "@/components/art/Reveal";
import { GuidedEdit } from "@/components/art/research/GuidedEdit";
import { HelixHorizon } from "@/components/art/research/HelixHorizon";
import { ClosingCall, PageIntro, SourceList } from "@/components/site/PageParts";
import { AimList, FrontierList, PaceTimeline } from "@/components/site/ResearchParts";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { research } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Gene-editing research",
  description:
    "Why a preservation company studies gene editing: four research questions, the pace of the wider field and the frontier ahead, with sources.",
  path: "/research",
});

export default function ResearchPage() {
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
            What gene editing is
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

      <Section id="pace" aria-labelledby="pace-title" rule>
        <SectionHeading id="pace-title" title="Eleven years from discovery to medicine">
          How far the wider field has come, step by step and drawn to scale. Every step is
          published, with its source.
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
        <SectionHeading id="questions-title" title="Four questions we are pursuing">
          Beside each one is how far the wider field has already come.
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <AimList aims={research.aims} sources={research.sources} />
        </div>
      </Section>

      <Section id="frontier" aria-labelledby="frontier-title" rule>
        <SectionHeading id="frontier-title" title="What gene editing cannot do yet">
          Three frontiers the field has yet to cross, and where the work stands on each.
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <FrontierList items={research.frontier} sources={research.sources} />
        </div>
      </Section>

      <Section id="principles" aria-labelledby="principles-title" rule>
        <SectionHeading id="principles-title" title="How the research is conducted">
          The rules we hold ourselves to, whatever the science turns out to allow.
        </SectionHeading>
        <ul className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20">
          {research.principles.map((principle) => (
            <li key={principle.title} className="border-t border-abyss/14 py-8 lg:py-10">
              <h3 className="type-h3">{principle.title}</h3>
              <p className="type-body mt-3 max-w-[34rem] text-fathom">{principle.body}</p>
            </li>
          ))}
        </ul>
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

      <ClosingCall />
    </>
  );
}
